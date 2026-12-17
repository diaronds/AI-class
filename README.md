# Pharmacy AI Lab — V5

三劑型用藥衛教課堂展示原型，非醫療器材。

- 首頁：`index.html`（眼藥水、定量噴霧吸入劑、胰島素筆）
- 共用教學頁：`lesson.html?mode=eye|inhaler|insulin`
- `style.css`：外觀與響應式設計
- `app.js`：步驟流程、回饋、進度、語音和相機互動
- `courses.js`：劑型資料、來源及進階數據標籤
- `inhaler.js`、`eye.js`、`insulin.js`：各劑型步驟與姿勢指標
- `geometry.js`：共用幾何計算及判定邏輯
- `illustrations.js`：操作圖卡
- `pose.js`：MediaPipe 模型、攝影機和骨架繪圖
- `legacy/v3.html`：舊版展示

## 執行
GitHub Pages，或使用 VS Code Live Server／本機 HTTP 伺服器開啟首頁。攝影機需要 HTTPS 或 localhost 及相機權限；模型由 CDN 載入。

## 判定限制
畫面即時運算；只評估可見的二維骨架，門檻是未臨床驗證的課堂模擬設定。姿勢連續達標 3 秒才列為 AI 姿勢達標；示範骨架不計入。其他步驟由使用者自行確認。實際給藥需依醫囑及藥師指導，練習不要額外給藥或使用針具。各劑型頁提供衛教參考連結。
