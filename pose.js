// MediaPipe 相機與 COCO 17 點繪製；不儲存或傳送影像。
export const NAMES = ["鼻子", "左眼", "右眼", "左耳", "右耳", "左肩", "右肩",
  "左肘", "右肘", "左腕", "右腕", "左髖", "右髖", "左膝", "右膝", "左腳踝", "右腳踝"];
const MAP = [0, 2, 5, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
const EDGES = [[0,1],[0,2],[1,3],[2,4],[5,6],[5,7],[7,9],[6,8],[8,10],[5,11],[6,12],[11,12],[11,13],[13,15],[12,14],[14,16],[3,5],[4,6]];

export class PoseCamera {
  constructor(video, canvas, onFrame, onStatus) {
    Object.assign(this, {video, canvas, onFrame, onStatus});
    this.ctx = canvas.getContext("2d");
    this.mode = "idle";
    this.points = [];
    this.generation = 0;
    this.showLabels = false;
    this.draw();
  }

  async load() {
    if (this.model) return this.model;
    if (!this.loading) {
      this.loading = (async () => {
        const { FilesetResolver, PoseLandmarker } = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/+esm");
        const files = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm");
        this.model = await PoseLandmarker.createFromOptions(files, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            delegate: "CPU"
          },
          runningMode: "VIDEO",
          numPoses: 1
        });
        return this.model;
      })().finally(() => { this.loading = null; });
    }
    return this.loading;
  }

  async start() {
    this.stop();
    const token = this.generation;
    this.mode = "loading";
    this.onStatus("loading", "正在載入攝影機與模型…");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("請使用 HTTPS 或 localhost");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 640 } },
        audio: false
      });
      if (token !== this.generation) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }
      this.stream = stream;
      this.video.srcObject = stream;
      await this.video.play();
      if (token !== this.generation) return;
      await this.load();
      if (token !== this.generation) return;
      this.canvas.width = this.video.videoWidth || 960;
      this.canvas.height = this.video.videoHeight || 640;
      this.mode = "live";
      this.last = -1;
      this.onStatus("live", "即時辨識中");
      this.tick();
    } catch (error) {
      if (token !== this.generation) return;
      this.stop();
      this.onStatus("idle", "無法開啟：" + error.message);
    }
  }

  tick() {
    if (this.mode !== "live") return;
    try {
      if (this.video.readyState >= 2 && this.video.currentTime !== this.last) {
        this.last = this.video.currentTime;
        const result = this.model.detectForVideo(this.video, performance.now());
        this.points = result.landmarks[0] ? MAP.map(i => ({
          ...result.landmarks[0][i], visibility: result.landmarks[0][i].visibility ?? 0
        })) : [];
        this.draw();
        this.onFrame(this.points, this.mode);
      }
      this.raf = requestAnimationFrame(() => this.tick());
    } catch (error) {
      this.stop();
      this.onStatus("idle", "辨識中斷：" + error.message);
    }
  }

  stop() {
    this.generation++;
    cancelAnimationFrame(this.raf);
    this.stream?.getTracks().forEach(t => t.stop());
    this.stream = null;
    this.video.srcObject = null;
    this.mode = "idle";
    this.points = [];
    this.canvas.width = 960;
    this.canvas.height = 640;
    this.draw();
    this.onStatus("idle", "攝影機未開啟");
    this.onFrame([], "idle");
  }

  sample() {
    this.stop();
    this.mode = "sample";
    const coords = [[.5,.19],[.48,.17],[.52,.17],[.45,.19],[.55,.19],[.39,.31],[.61,.31],[.32,.45],[.68,.45],[.27,.57],[.54,.23],[.44,.57],[.56,.57],[.43,.74],[.57,.74],[.42,.91],[.58,.91]];
    this.points = coords.map(([x,y],i) => ({x,y,visibility:i===16 ? .34 : .96}));
    this.draw();
    this.onStatus("sample", "模擬骨架（不計入 AI 練習）");
    this.onFrame(this.points, "sample");
  }

  draw() {
    const {ctx, canvas, points, video} = this;
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = "#112e31";
    ctx.fillRect(0, 0, w, h);
    if (this.mode === "live" && video.readyState >= 2) {
      ctx.save();
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, w, h);
      ctx.restore();
    }
    if (!points.length) {
      ctx.fillStyle = "#c1dfdc";
      ctx.font = "22px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(this.mode === "live" ? "請面向鏡頭" : "開啟攝影機開始辨識", w/2, h/2);
      ctx.textAlign = "left";
    }
    const xy = q => [(1-q.x)*w, q.y*h];
    for (const [a,b] of EDGES) {
      if (!points[a] || !points[b]) continue;
      ctx.lineWidth = 3;
      ctx.strokeStyle = points[a].visibility >= .5 && points[b].visibility >= .5 ? "#67e8d0" : "#9ca3af";
      ctx.beginPath();
      ctx.moveTo(...xy(points[a]));
      ctx.lineTo(...xy(points[b]));
      ctx.stroke();
    }
    points.forEach((q,i) => {
      const [x,y] = xy(q);
      ctx.fillStyle = q.visibility >= .5 ? "#4ade80" : "#9ca3af";
      ctx.beginPath();
      ctx.arc(x,y,5,0,2*Math.PI);
      ctx.fill();
      if (this.showLabels) {
        ctx.font = "15px system-ui";
        const label = i + " " + NAMES[i] + " " + q.visibility.toFixed(2);
        const tx = Math.max(4,Math.min(w-ctx.measureText(label).width-8,x+9));
        const ty = Math.max(18,Math.min(h-4,y+(i<5&&i%2===0?18:-9)));
        ctx.strokeStyle = "#102425";
        ctx.lineWidth = 4;
        ctx.strokeText(label,tx,ty);
        ctx.fillText(label,tx,ty);
      }
    });
  }
}
