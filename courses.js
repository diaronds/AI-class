import * as inhaler from "./inhaler.js?v=6.1";
import * as eye from "./eye.js?v=6.1";
import * as insulin from "./insulin.js?v=6.1";

export const COURSES = {
  inhaler: {
    ...inhaler, title:"吸入劑使用練習", subtitle:"定量噴霧吸入器（pMDI）・不搭配吸藥輔助器的教學示範",
    cameraHint:"正面拍攝並讓上半身、雙肩、雙髖與雙手清楚入鏡。",
    metrics:[["tilt","軀幹偏離垂直角","°",1],["distance","最近手腕距鼻尖／肩寬"," 倍",2]],
    limitation:"不能確認吸氣量、按壓時間、藥物劑量或實際給藥成功。",
    sources:[["臺中榮民總醫院－吸入劑","https://www.vghtc.gov.tw/CP/6532"],["NHS pMDI 使用說明","https://www.sfh-tr.nhs.uk/media/vvacxrnq/pil202509-06-mdi-how-to-use-a-metred-dose-inhaler.pdf"]], finish:"finish"
  },
  eye: {
    ...eye, title:"眼藥水使用練習", subtitle:"一般眼藥水點藥方式・空手模擬",
    cameraHint:"側身拍攝，讓鼻子、耳朵、肩膀及手腕清楚入鏡，並保持臉與手在畫面內。",
    metrics:[["headTilt","側面鼻耳仰角","°",1],["faceDistance","手腕距鼻尖／鼻耳距離"," 倍",2]],
    limitation:"不能確認眼別、眼瞼狀態、瓶口接觸、實際滴入或藥量。",
    sources:[["衛生福利部食品藥物管理署－眼藥水","https://www.fda.gov.tw/tc/siteListContent.aspx?id=51201&sid=13694"],["臺中榮民總醫院－眼藥水使用","https://ihealth.vghtc.gov.tw/media/823"]], finish:"eyeDone"
  },
  insulin: {
    ...insulin, title:"胰島素筆使用練習", subtitle:"胰島素筆操作衛教・空手或無針教具模擬",
    cameraHint:"正面拍攝，讓雙肩、手肘、手腕與雙髖都清楚入鏡。",
    metrics:[["elbow","最接近直角的一側手肘角","°",1],["torsoDistance","手腕距軀幹目標點／肩寬"," 倍",2]],
    limitation:"不能確認胰島素種類、劑量、針具、注射部位、注射角度或實際給藥。",
    sources:[["臺北榮民總醫院－胰島素注射衛教","https://ihealth.vghtpe.gov.tw/media/1104?key=0000000000000000000000000"],["臺南市立安南醫院－胰島素注射","https://www.tmanh.org.tw/HealthEdus/Detail?no=4002"]], finish:"penDispose"
  }
};

export const NOTICE = "請使用空手或安全教具模擬，不要因練習而額外用藥或實際注射。真正用藥應依處方、裝置說明及醫師、藥師指導。";
