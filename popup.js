document.getElementById("saveBtn").addEventListener("click", async () => {
  // 向当前 tab 的 content script 发送消息
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: getSelectedText
  }, async (results) => {
    if (results && results[0].result) {
      let text = results[0].result;
      console.log("选中的文字:", text);

      // 存储到 chrome.storage.local
      let { savedTexts } = await chrome.storage.local.get("savedTexts");
      if (!savedTexts) savedTexts = [];
      savedTexts.push(text);
      await chrome.storage.local.set({ savedTexts });

      renderList();
    }
  });
});

// 渲染保存的列表
async function renderList() {
  let { savedTexts } = await chrome.storage.local.get("savedTexts");
  let listEl = document.getElementById("list");
  listEl.innerHTML = "";
  if (savedTexts) {
    savedTexts.forEach(t => {
      let li = document.createElement("li");
      li.textContent = t;
      listEl.appendChild(li);
    });
  }
}
renderList();

// 在 content script 里执行的函数
function getSelectedText() {
  return window.getSelection().toString();
}

// popup.js
document.getElementById("saveLicense").addEventListener("click", () => {
  const license = document.getElementById("licenseInput").value;
  chrome.storage.local.set({ license }, () => {
    document.getElementById("status").innerText = "授权码已保存";
  });
});
