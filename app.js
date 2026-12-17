// 頁面互動、狀態燈號、進度與語音。辨識與衛教規則各自獨立。
import { PoseCamera, NAMES } from "./pose.js?v=6.1";
import { COURSES, NOTICE } from "./courses.js?v=6.1";
import { evaluateStep } from "./geometry.js?v=6.1";
import { drawCard } from "./illustrations.js?v=6.1";

const mode = new URLSearchParams(window.location.search).get("mode");
const course = Object.hasOwn(COURSES,mode) ? COURSES[mode] : COURSES.inhaler;
const { STEPS, poseMetrics } = course;

const $ = id => document.getElementById(id);
let index = 0;
let completed = Array(STEPS.length).fill(null);
let heldSince = null, lastFrame = 0, lastState = "";
let audio = null;

// 初始化各劑型共用的教學頁面與進階數據欄。
document.title = course.title + "｜Pharmacy AI Lab";
$("courseTitle").textContent = course.title;
$("courseSubtitle").textContent = course.subtitle;
$("notice").textContent = NOTICE;
$("cameraHint").textContent = course.cameraHint + " 影像只在瀏覽器內運算。";
$("limitation").textContent = "系統僅輔助觀察與紀錄姿勢，" + course.limitation;
$("overall").max = STEPS.length;
$("sources").append("衛教參考：");
course.sources.forEach(([title,url],i) => {
  if (i) $("sources").append(" ・ ");
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = title;
  $("sources").append(link);
});
const metricFields = course.metrics.map(([key,label,unit,precision]) => {
  const item = document.createElement("div");
  const value = document.createElement("strong");
  value.textContent = "—";
  item.append(label,value);
  $("metrics").append(item);
  return {key,unit,precision,value};
});

function speak(text, success = false) {
  if (!$("voice").checked) return;
  try {
    if (success && audio?.state === "running") {
      const osc = audio.createOscillator(), gain = audio.createGain();
      osc.frequency.value = 660;
      gain.gain.setValueAtTime(.08, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .18);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime + .2);
    }
    if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "zh-TW";
      speechSynthesis.speak(utterance);
    }
  } catch { /* 語音若不支援，仍可使用文字提示。 */ }
}

function feedback(state, title, hint, seconds = 0) {
  const changed = lastState !== state || $("feedbackTitle").textContent !== title;
  $("feedback").dataset.state = state;
  $("stage").dataset.state = state;
  if ($("feedbackTitle").textContent !== title) $("feedbackTitle").textContent = title;
  if ($("feedbackHint").textContent !== hint) $("feedbackHint").textContent = hint;
  $("hold").hidden = state !== "hold";
  $("hold").value = seconds;
  if (changed && (state === "hold" || state === "adjust")) speak(title + "。" + hint, state === "hold");
  lastState = state;
}

function renderProgress() {
  $("overall").value = completed.filter(Boolean).length;
  $("steps").replaceChildren(...STEPS.map((step,i) => {
    const li = document.createElement("li");
    li.dataset.complete = String(!!completed[i]);
    if (i === index) li.setAttribute("aria-current","step");
    const mark = document.createElement("span");
    mark.className = "mark";
    mark.textContent = completed[i] ? "✓" : i+1;
    const name = document.createElement("span");
    name.textContent = step.title;
    const type = document.createElement("small");
    type.textContent = completed[i] || (step.type === "ai" ? "AI 姿勢" : "自行確認");
    li.append(mark,name,type);
    return li;
  }));
}

function renderStep(announce = true) {
  heldSince = null;
  lastFrame = 0;
  lastState = "";
  renderProgress();
  const finished = index >= STEPS.length;
  $("result").hidden = !finished;
  $("back").disabled = index === 0;
  $("confirm").hidden = finished;
  $("replay").disabled = finished;
  if (finished) {
    $("stepNumber").textContent = STEPS.length + " / " + STEPS.length + " 已完成";
    $("stepType").textContent = "練習總結";
    $("stepTitle").textContent = "本次練習完成";
    $("instruction").textContent = "請查看下方練習紀錄，並由藥師確認實際操作。";
    drawCard(course.finish);
    const ai = completed.filter(s => s === "AI 姿勢紀錄").length;
    $("resultText").textContent = "AI 姿勢紀錄 " + ai + " 項，自行確認 " + (STEPS.length-ai) + " 項。";
    camera.stop();
    $("start").disabled = true;
    $("sample").disabled = true;
    feedback("done","練習完成！","完成紀錄不是實際用藥合格證明。");
    if (announce) speak("練習完成",true);
    return;
  }
  $("start").disabled = camera.mode === "live" || camera.mode === "loading";
  $("sample").disabled = camera.mode === "loading";
  const step = STEPS[index];
  $("stepNumber").textContent = "步驟 " + (index+1) + " / " + STEPS.length;
  $("stepType").textContent = step.type === "ai" ? "AI 姿勢練習" : "自行確認";
  $("stepTitle").textContent = step.title;
  $("instruction").textContent = step.text;
  drawCard(step.art);
  $("confirm").textContent = step.type === "ai" ? "自行確認（非 AI 判定）" : "我已確認";
  feedback("wait",step.type === "ai" ? "等待姿勢辨識" : "閱讀並確認",step.type === "ai" ? "開啟攝影機，或選擇自行確認。" : step.note);
  if (announce) speak(step.text);
}

function advance(method) {
  if (index >= STEPS.length) return;
  completed[index] = method;
  $("lastCompletion").hidden = false;
  $("lastCompletion").textContent = "✓ " + STEPS[index].title + "：" + method;
  if (method === "AI 姿勢紀錄") speak("姿勢已紀錄，完成本步驟", true);
  index++;
  renderStep();
}

const rows = NAMES.map((name,i) => {
  const row = document.createElement("div");
  row.className = "joint";
  [i,name,"—"].forEach(v => { const s = document.createElement("span"); s.textContent = v; row.append(s); });
  $("rows").append(row);
  return row.lastChild;
});

function onFrame(points, mode) {
  const metrics = poseMetrics(points,$("canvas").width,$("canvas").height);
  metricFields.forEach(({key,unit,precision,value}) => {
    value.textContent = Number.isFinite(metrics[key]) ? metrics[key].toFixed(precision) + unit : "—";
  });
  $("count").textContent = (mode === "sample" ? "模擬資料 · " : "") + points.filter(p=>p.visibility>=.5).length + " / 17";
  rows.forEach((row,i) => {
    row.textContent = points[i] ? points[i].visibility.toFixed(2) : "—";
    row.style.color = points[i]?.visibility >= .5 ? "#087c74" : "#747c82";
  });
  const step = STEPS[index];
  if (!step || step.type !== "ai") return;
  if (mode !== "live") {
    heldSince = null;
    feedback("wait","等待姿勢辨識","開啟攝影機，或選擇自行確認。");
    return;
  }
  const now = performance.now();
  if (lastFrame && now-lastFrame > 700) heldSince = null;
  lastFrame = now;
  const pass = evaluateStep(step,metrics);
  if (pass !== true) {
    heldSince = null;
    const measurement = metrics[step.metric];
    const adjustment = measurement < (step.min ?? -Infinity) ? (step.noteLow ?? step.note) : (step.noteHigh ?? step.note);
    feedback(pass === null ? "wait" : "adjust", pass === null ? "暫時看不清楚" : adjustment,
      pass === null ? course.cameraHint : "調整後會自動重新辨識。");
    return;
  }
  if (heldSince === null) heldSince = now;
  const seconds = Math.min(3,(now-heldSince)/1000);
  feedback("hold","觀察到目標姿勢！","保持目前姿勢 3 秒。",seconds);
  if (seconds >= 3) advance("AI 姿勢紀錄");
}

const camera = new PoseCamera($("video"),$("canvas"),onFrame,(mode,status,help = "") => {
  $("cameraStatus").textContent = status;
  $("cameraHelp").dataset.error = String(mode === "error");
  $("cameraHelp").textContent = help || (mode === "live" ? "攝影機正在運作；按停止攝影機可立即關閉。" : mode === "sample" ? "目前是模擬資料，不會列入 AI 姿勢紀錄。" : "若不方便開啟攝影機，可使用示範骨架或自行確認。");
  if (mode !== "live") { heldSince = null; lastFrame = 0; }
  $("start").disabled = index >= STEPS.length || mode === "live" || mode === "loading";
  $("stop").disabled = mode === "idle" || mode === "error";
  $("sample").disabled = index >= STEPS.length || mode === "loading";
});
$("start").onclick = () => camera.start();
$("stop").onclick = () => camera.stop();
$("sample").onclick = () => camera.sample();
$("advanced").ontoggle = () => { camera.showLabels = $("advanced").open && $("labels").checked; camera.draw(); };
$("labels").onchange = () => { camera.showLabels = $("advanced").open && $("labels").checked; camera.draw(); };
$("confirm").onclick = () => advance("自行確認");
$("back").onclick = () => {
  if (index === 0) return;
  index--;
  completed.fill(null,index);
  $("lastCompletion").hidden = true;
  renderStep();
};
$("restart").onclick = () => {index=0; completed.fill(null); $("lastCompletion").hidden=true; renderStep();};
$("voice").onchange = () => {
  if (!$("voice").checked) { if ("speechSynthesis" in window) speechSynthesis.cancel(); return; }
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (Audio) { audio ||= new Audio(); audio.resume(); }
  } catch {}
  if (STEPS[index]) speak(STEPS[index].text);
};
$("replay").onclick = () => {
  if (!STEPS[index]) return;
  $("voice").checked = true;
  speak(STEPS[index].text);
};
function updateNetwork() {
  const offline = !navigator.onLine;
  $("networkHelp").hidden = !offline;
  $("networkHelp").textContent = offline ? "網路已中斷。若模型尚未載入，請恢復連線再開啟相機；也可先自行確認。已載入的模型可在本機繼續運作。" : "";
  if (offline && camera.mode === "loading" && !camera.model) {
    camera.stop();
    $("cameraHelp").textContent = "網路中斷，已停止相機。請恢復網路後重新開啟。";
  }
}
window.addEventListener("online",updateNetwork);
window.addEventListener("offline",updateNetwork);
document.addEventListener("visibilitychange",() => {
  if (document.hidden && (camera.mode === "live" || camera.mode === "loading")) camera.stop();
});
window.addEventListener("pagehide",() => {
  camera.stop();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
});
updateNetwork();
renderStep(false);
