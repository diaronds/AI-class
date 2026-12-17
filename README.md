# 吸入劑使用練習 V4

藥學系 AI 課堂展示：以 MediaPipe Pose Landmarker 和 COCO 17 點輔助定量噴霧吸入器（pMDI）姿勢練習。使用空手或教學器材，不要為了練習而額外給藥。

## 使用方式
- 開啟 GitHub Pages 的首頁，逐步閱讀圖卡。
- 手動確認準備、吐氣及吸入後注意事項；直立及手靠近口部可使用 AI 輔助，維持 3 秒會自動打勾。
- 無攝影機時可自行確認，紀錄會區別 AI 達標與自行確認；示範骨架不計入 AI 達標。
- 展開進階數據查看角度、關節名稱與可視度。

## 程式結構
| 檔案 | 功能 |
| --- | --- |
| index.html | HTML 介面 |
| style.css | 色彩、版面、響應式 |
| pose.js | 相機與 MediaPipe、COCO 映射、繪圖 |
| inhaler.js | 衛教步驟、姿勢數值、判定 |
| app.js | 介面、語音、計時及進度 |
| legacy/v3.html | 保留原本三劑型展示 |

VS Code 可使用 Format Document（Mac：Shift+Option+F）自動排版。可安裝 Prettier 並依專案設定格式化；本次採結構化排版與中文註解，未實際操作你的 VS Code。

## 限制
15° 和 0.85 倍肩寬為未經臨床驗證的課堂展示門檻。僅判定二維姿態，不辨識實際吸氣、按壓、藥量或給藥成效。首次需網路下載模型；正式操作以個別裝置說明及藥師指導為準。
參考：[臺中榮民總醫院](https://www.vghtc.gov.tw/CP/6532)、[NHS](https://www.sfh-tr.nhs.uk/media/vvacxrnq/pil202509-06-mdi-how-to-use-a-metred-dose-inhaler.pdf)。
