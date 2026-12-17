import { geometry } from "./geometry.js?v=6.1";

// 眼藥水：只用空手模擬，不辨識藥滴、眼球或接觸。
export const STEPS = [
  { title:"準備眼藥水", text:"先洗手，核對眼藥水名稱、使用眼別及期限，確認瓶口乾淨。", type:"manual", note:"請閱讀及自行核對；不需真的滴藥。", art:"eyePrep" },
  { title:"頭稍微向後仰", text:"側身面向攝影機，頭輕輕向後仰，保持舒適，不必勉強。", type:"ai", metric:"headTilt", min:15, limit:65, note:"請輕輕調整頭部角度，保持舒適。", noteLow:"頭可以再輕輕向後仰一點。", noteHigh:"頭稍微往前回一點，不要勉強。", art:"eyeTilt" },
  { title:"輕拉下眼瞼", text:"觀看圖示，了解如何輕拉下眼瞼形成小空間。練習時只需空手比划，不碰眼睛。", type:"manual", note:"系統不能辨識眼瞼，請自行確認。", art:"eyeLid" },
  { title:"模擬將眼藥水移近眼部", text:"空手模擬手移向眼部旁邊，與眼睛保持距離；實際滴藥時瓶口不要碰到眼睛、睫毛或皮膚。", type:"ai", metric:"faceDistance", min:.5, limit:3.5, note:"請將手移到臉旁，並與眼睛保持距離。", noteLow:"手離臉遠一點，保持安全距離。", noteHigh:"手再移近臉旁一點，但不要接觸眼睛。", art:"eyeDrop" },
  { title:"滴完後輕閉眼睛", text:"實際用藥後輕閉眼睛，依藥師指示輕按靠鼻側的內眼角；練習不需實際按壓。", type:"manual", note:"閉眼、按壓位置及時間需人工確認。", art:"eyeClose" },
  { title:"收好眼藥水", text:"蓋回瓶蓋。若有多種眼藥水，依藥師指示間隔使用及保存。", type:"manual", note:"請自行確認收納與注意事項。", art:"eyeDone" }
];

export function poseMetrics(points,width,height) {
  const {valid,xy,dist} = geometry(points,width,height);
  let headTilt = null, faceDistance = null;
  if (!valid(0)) return {headTilt,faceDistance};
  const nose = xy(0), ears = [3,4].filter(i=>valid(i)).map(xy);
  // 使用較清楚的側面鼻耳向量；過短表示角度或可見度不足。
  if (ears.length === 2 && nose.x >= Math.min(...ears.map(e=>e.x)) && nose.x <= Math.max(...ears.map(e=>e.x))) {
    return {headTilt,faceDistance};
  }
  const ear = ears.sort((a,b)=>Math.abs(b.x-nose.x)-Math.abs(a.x-nose.x))[0];
  if (ear && dist(ear,nose) > 0 && Math.abs(ear.x-nose.x) / dist(ear,nose) >= .2) {
    const scale = dist(ear,nose);
    headTilt = Math.atan2(ear.y-nose.y,Math.abs(nose.x-ear.x))*180/Math.PI;
    const wrists = [9,10].filter(i=>valid(i)).map(xy);
    if (wrists.length) faceDistance = Math.min(...wrists.map(w=>dist(w,nose)))/scale;
  }
  return {headTilt,faceDistance};
}
