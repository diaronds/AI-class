// OpenRouter 金鑰只在本頁輸入欄位與單次驗證請求的記憶體中使用。
// 不寫入 localStorage、sessionStorage、Cookie、網址或 console。
const field = document.getElementById("apiKey");
const toggle = document.getElementById("toggleKey");
const check = document.getElementById("checkKey");
const clear = document.getElementById("clearKey");
const status = document.getElementById("apiStatus");

export function normalizeKey(value) {
  let key = value.trim().replace(/^(?:export\s+)?OPENROUTER_API_KEY\s*=\s*/i, "").trim();
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key = key.slice(1, -1).trim();
  }
  return key;
}

export function looksLikeKey(value) {
  return /^sk-or-v1-[a-zA-Z0-9_-]{16,}$/.test(value);
}

let active = null;
function message(text, state = "idle") {
  status.textContent = text;
  status.dataset.state = state;
}
function hideKey() {
  field.type = "password";
  toggle.textContent = "顯示";
  toggle.setAttribute("aria-pressed", "false");
}
function cancelCheck() {
  if (active) active.abort();
  active = null;
  check.disabled = false;
}
function clearKey() {
  cancelCheck();
  field.value = "";
  hideKey();
  message("金鑰已清除。");
}
toggle.addEventListener("click", () => {
  if (field.type === "password") {
    field.type = "text";
    toggle.textContent = "隱藏";
    toggle.setAttribute("aria-pressed", "true");
  } else {
    hideKey();
  }
});
clear.addEventListener("click", clearKey);
field.addEventListener("input", () => {
  cancelCheck();
  message("尚未測試。按下測試連線後才會傳送至 OpenRouter。");
});
check.addEventListener("click", async () => {
  cancelCheck();
  const key = normalizeKey(field.value);
  hideKey();
  if (!looksLikeKey(key)) {
    message("請貼上完整的 OpenRouter API Key（不是省略號或範例值）。", "error");
    field.focus();
    return;
  }
  field.value = key;
  const controller = new AbortController();
  active = controller;
  check.disabled = true;
  message("正在驗證金鑰…");
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch("https://openrouter.ai/api/v1/key", {
      method: "GET",
      headers: { Authorization: "Bearer " + key },
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: controller.signal
    });
    if (active !== controller) return;
    if (response.ok) {
      message("連線成功：OpenRouter 已接受這組金鑰。此測試不會呼叫生成模型。", "success");
    } else if (response.status === 401 || response.status === 403) {
      message("驗證失敗：請確認金鑰是否完整、有效且未被撤銷。", "error");
    } else if (response.status === 429) {
      message("請求太頻繁，請稍後再試。", "error");
    } else {
      message("OpenRouter 暫時無法驗證，請稍後再試。", "error");
    }
  } catch {
    if (active === controller) message("無法連線或請求逾時，請確認網路及瀏覽器連線限制後再試。", "error");
  } finally {
    clearTimeout(timer);
    if (active === controller) {
      active = null;
      check.disabled = false;
    }
  }
});
window.addEventListener("pagehide", clearKey);
