# Pharmacy AI Lab — V6.2

提供需要使用眼藥水、吸入劑或胰島素筆的民眾，在藥局衛教或居家練習時，透過圖卡與 AI 姿勢觀察了解步驟並記錄進度。課堂展示原型，非醫療器材。

網站：https://diaronds.github.io/AI-class/

- 首頁：`index.html`（眼藥水、定量噴霧吸入劑、胰島素筆）
- 共用教學頁：`lesson.html?mode=eye|inhaler|insulin`
- `style.css`：外觀與響應式設計
- `app.js`：步驟流程、回饋、進度、語音和相機互動
- `courses.js`：劑型資料、來源及進階數據標籤
- `inhaler.js`、`eye.js`、`insulin.js`：各劑型步驟與姿勢指標
- `geometry.js`：共用幾何計算及判定邏輯
- `illustrations.js`：操作圖卡
- `pose.js`：MediaPipe 模型、攝影機和骨架繪圖
- `api-settings.js`：首頁選用的 OpenRouter API Key 輸入及驗證

## 執行
GitHub Pages，或使用 VS Code Live Server／本機 HTTP 伺服器開啟首頁。攝影機需要 HTTPS 或 localhost 及相機權限；模型由 CDN 載入。

## 判定限制
畫面即時運算；只評估可見的二維骨架，門檻是未臨床驗證的課堂模擬設定。姿勢符合模擬目標連續 3 秒才記為 AI 姿勢紀錄；示範骨架不計入。其他步驟由使用者自行確認。實際給藥需依醫囑及藥師指導，練習不要額外給藥或使用針具。各劑型頁提供衛教參考連結。

## OpenRouter API Key（選用）
首頁可貼上原始金鑰或 `export OPENROUTER_API_KEY=…` 格式。只有按下「測試連線」才會向 OpenRouter 的 `GET /api/v1/key` 發出驗證請求；不呼叫生成模型、不傳送攝影機影像或練習紀錄。金鑰不寫入 GitHub、瀏覽器儲存空間或網址，離開頁面會清除。靜態網站前端無法提供伺服器端的金鑰保護，請只使用有額度上限的測試金鑰。原有姿勢辨識不依賴 OpenRouter。
