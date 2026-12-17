// COCO 17 點幾何工具：可見、有效且在畫面內才計算。
export function geometry(points, width, height) {
  const valid = (...ids) => ids.every(i => {
    const p = points[i];
    return p && p.visibility >= .5 && Number.isFinite(p.x) && Number.isFinite(p.y)
      && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1;
  });
  const xy = i => ({ x: points[i].x * width, y: points[i].y * height });
  const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const mid = (a,b) => ({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  const angle = (a,b,c) => {
    const u = {x:a.x-b.x,y:a.y-b.y}, v = {x:c.x-b.x,y:c.y-b.y};
    const length = Math.hypot(u.x,u.y)*Math.hypot(v.x,v.y);
    if (Math.hypot(u.x,u.y)<8 || Math.hypot(v.x,v.y)<8 || !length) return null;
    return Math.acos(Math.max(-1,Math.min(1,(u.x*v.x+u.y*v.y)/length)))*180/Math.PI;
  };
  return {valid,xy,dist,mid,angle};
}
export function evaluateStep(step, metrics) {
  if (step.type !== "ai") return null;
  const value = metrics[step.metric];
  if (!Number.isFinite(value)) return null;
  return value >= (step.min ?? -Infinity) && value <= (step.limit ?? Infinity);
}
