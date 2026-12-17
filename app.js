// 頁面互動、狀態燈號、進度與語音。辨識與衛教規則各自獨立。
import { PoseCamera, NAMES } from "./pose.js";
import { STEPS, poseMetrics, evaluateStep } from "./inhaler.js";

const $ = id => document.getElementById(id);
let index = 0;
let completed = Array(STEPS.length).fill(null);
let heldSince = null, lastFrame = 0, lastState = "";
let audio = null;

// 五張原創操作示意圖，不代表特定品牌裝置。
const human = '<circle cx="105" cy="45" r="24"/><path d="M105 69V123M75 90L105 76L135 90M105 123L83 157M105 123L127 157"/>';
const device = '<path d="M162 42h31v65h26v22h-57z" fill="#c6e9e0"/><rect x="165" y="23" width="25" height="34" rx="5" fill="#fff"/>';
const drawings = {
  device: '<g transform="translate(-30 0)">' + device + '</g><path d="M80 40v90m-10-78 10-12 10 12m-20 66 10 12 10-12"/>',
  upright: human + '<path d="M160 24v137" stroke-dasharray="5 7"/><path d="m175 85 12 12 25-30" stroke="#16834c"/>',
  exhale: '<circle cx="92" cy="65" r="34"/><path d="M118 60l12 8-12 4M88 99v51M135 70h56m-12-10 12 10-12 10M144 91h34"/>',
  mouth: '<circle cx="94" cy="58" r="32"/><path d="m120 57 12 8-12 4M94 90v58M94 107l50 25 18-55"/><g transform="translate(-18 -37) scale(.9)">' + device + '</g>',
  finish: '<path d="M62 58h55l-7 75H69z" fill="#c6e9e0"/><path d="M76 82h27M160 46v69h48v20h-48z" fill="#fff"/><path d="m163 146 13 12 29-31" stroke="#16834c"/>'
};
function drawCard(name) {
  $("illustration").innerHTML = '<svg viewBox="0 0 240 180" role="img" aria-label="操作示意圖" fill="none" stroke="#17796f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' + drawings[name] + '</svg>';
}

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
    $("stepNumber").textContent = "5 / 5 已完成";
    $("stepType").textContent = "練習總結";
    $("stepTitle").textContent = "本次練習完成";
    $("instruction").textContent = "請查看下方練習紀錄，並由藥師確認實際操作。";
    drawCard("finish");
    const ai = completed.filter(s => s === "AI 姿勢達標").length;
    $("resultText").textContent = "AI 姿勢達標 " + ai + " 項，自行確認 " + (5-ai) + " 項。";
    feedback("done","練習完成！","完成紀錄不是實際用藥合格證明。");
    if (announce) speak("練習完成",true);
    return;
  }
  const step = STEPS[index];
  $("stepNumber").textContent = "步驟 " + (index+1) + " / 5";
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
  $("tilt").textContent = metrics.tilt == null ? "—" : metrics.tilt.toFixed(1) + "°";
  $("distance").textContent = metrics.distance == null ? "—" : metrics.distance.toFixed(2) + " 倍";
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
    feedback(pass === null ? "wait" : "adjust", pass === null ? "暫時看不清楚" : step.note,
      pass === null ? "請讓相關部位清楚入鏡。" : "調整後會自動重新辨識。");
    return;
  }
  if (heldSince === null) heldSince = now;
  const seconds = Math.min(3,(now-heldSince)/1000);
  feedback("hold","姿勢符合練習目標！","保持目前姿勢 3 秒。",seconds);
  if (seconds >= 3) advance("AI 姿勢達標");
}

const camera = new PoseCamera($("video"),$("canvas"),onFrame,(mode,status) => {
  $("cameraStatus").textContent = status;
  $("start").disabled = mode === "live" || mode === "loading";
  $("stop").disabled = mode === "idle";
  $("sample").disabled = mode === "loading";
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
  renderStep();
};
$("restart").onclick = () => {index=0; completed.fill(null); renderStep();};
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
window.addEventListener("pagehide",() => {
  camera.stop();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
});
renderStep(false);
