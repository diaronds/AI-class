// pMDI 課堂練習流程。AI 僅判定可見的身體姿態。
export const STEPS = [
  {
    title: "準備吸入器",
    text: "確認藥品與裝置，取下吸嘴蓋，檢查吸嘴。依該裝置說明搖勻或預噴。",
    type: "manual",
    note: "這些操作無法以骨架辨識確認，請自行核對後打勾。",
    art: "device"
  },
  {
    title: "坐直或站直",
    text: "自然坐直或站直，放鬆肩膀，面向鏡頭。",
    type: "ai",
    metric: "tilt",
    limit: 15,
    note: "請將身體坐直或站直一點。",
    art: "upright"
  },
  {
    title: "先慢慢吐氣",
    text: "使用吸入器前，先慢慢吐氣，避免對著吸嘴吐氣。練習時不需刻意用力。",
    type: "manual",
    note: "攝影機無法量測呼吸氣流，請自行確認。",
    art: "exhale"
  },
  {
    title: "將吸入器移至口部",
    text: "空手或使用教學器材模擬移至口部。實際用藥時，依裝置指示緩慢吸氣並配合按壓。",
    type: "ai",
    metric: "distance",
    limit: 0.85,
    note: "請將手再靠近口部一點。",
    art: "mouth"
  },
  {
    title: "吸入後的注意事項",
    text: "實際吸入後，依裝置指示移開吸入器並在舒適範圍內短暫屏息，再恢復呼吸；蓋回吸嘴蓋。若含吸入性類固醇，使用後漱口並吐掉。",
    type: "manual",
    note: "本步驟只需閱讀與確認，不需在課堂練習中實際閉氣或給藥。",
    art: "finish"
  }
];

// 使用等比例像素座標計算幾何數值，信心不足時傳回 null。
export function poseMetrics(points, width, height) {
  const valid = (...ids) => ids.every(i => {
    const p = points[i];
    return p && p.visibility >= 0.5 && Number.isFinite(p.x) && Number.isFinite(p.y)
      && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1;
  });
  const mid = (a, b) => ({ x: (points[a].x + points[b].x) / 2, y: (points[a].y + points[b].y) / 2 });
  const vec = (a, b) => [(b.x - a.x) * width, (b.y - a.y) * height];
  let tilt = null, distance = null;
  if (valid(5, 6, 11, 12)) {
    const [x, y] = vec(mid(11, 12), mid(5, 6));
    if (Math.hypot(x, y) > 5) tilt = Math.atan2(Math.abs(x), -y) * 180 / Math.PI;
  }
  if (valid(0, 5, 6)) {
    const shoulderWidth = Math.hypot(...vec(points[5], points[6]));
    const wrists = [9, 10].filter(i => valid(i));
    if (shoulderWidth > 5 && wrists.length) {
      distance = Math.min(...wrists.map(i => Math.hypot(...vec(points[i], points[0])))) / shoulderWidth;
    }
  }
  return { tilt, distance };
}

export function evaluateStep(step, metrics) {
  if (step.type !== "ai") return null;
  const measurement = metrics[step.metric];
  return Number.isFinite(measurement) ? measurement <= step.limit : null;
}
