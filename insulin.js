import { geometry } from "./geometry.js?v=6.1";

// 胰島素筆：以空手練習上肢動作，實際注射完全由人工衛教。
export const STEPS = [
  { title:"準備胰島素筆", text:"洗手，確認胰島素品項、外觀、期限與醫囑；依該筆型操作說明了解裝針及排氣。", type:"manual", note:"請使用空手或無針教具，不實際裝針、排氣或注射。", art:"penPrep" },
  { title:"了解注射部位輪替", text:"與藥師確認適合的注射部位及輪替方式，避免重複在同一點或異常皮膚處注射。", type:"manual", note:"影像不能判斷皮膚狀況或合適注射點。", art:"penSite" },
  { title:"練習手臂拿筆姿勢", text:"正面入鏡，空手模擬握筆，自然彎曲一側手肘，另一隻手放鬆。", type:"ai", metric:"elbow", min:60, limit:120, note:"請自然彎曲手肘，讓手臂呈接近直角。", noteLow:"手肘稍微伸開一點。", noteHigh:"手肘再彎曲一點。", art:"penHold" },
  { title:"模擬手移向腹部前方", text:"保持正面入鏡，空手移向腹部前方，不需要碰觸皮膚。這只練習手的位置。", type:"ai", metric:"torsoDistance", limit:.65, note:"請將空手移向腹部前方。", art:"penNear" },
  { title:"了解實際操作", text:"實際注射前需核對醫囑劑量，並由藥師指導該筆型的注射角度、按壓及停留時間。", type:"manual", note:"系統不能確認劑量、針頭角度、深度、注射點或藥液是否進入。", art:"penUse" },
  { title:"安全收納與針具處理", text:"依指導移除針具並放入適當的尖銳物容器，妥善保存胰島素筆，不與他人共用。", type:"manual", note:"本次為無針模擬，不需實際操作針具。", art:"penDispose" }
];

export function poseMetrics(points,width,height) {
  const {valid,xy,dist,mid,angle} = geometry(points,width,height);
  let elbow = null, torsoDistance = null;
  const angles = [[5,7,9],[6,8,10]].filter(ids=>valid(...ids))
    .map(ids=>angle(...ids.map(xy))).filter(Number.isFinite);
  if (angles.length) elbow = angles.sort((a,b)=>Math.abs(a-90)-Math.abs(b-90))[0];
  if (valid(5,6,11,12)) {
    const shoulders = mid(xy(5),xy(6)), hips = mid(xy(11),xy(12));
    const target = {x:hips.x*.7+shoulders.x*.3,y:hips.y*.7+shoulders.y*.3};
    const scale = dist(xy(5),xy(6)), torso = dist(shoulders,hips);
    const wrists = [9,10].filter(i=>valid(i)).map(xy);
    if (scale > 0 && torso > 0 && scale / torso >= .2 && wrists.length) {
      torsoDistance = Math.min(...wrists.map(w=>dist(w,target)))/scale;
    }
  }
  return {elbow,torsoDistance};
}
