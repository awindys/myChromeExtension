// 这里可以扩展，比如自动监听选中事件
console.log("content script 已注入");
function verifyLicense(license) {
  if (!license) return { valid: false, msg: "未输入授权码" };

  const parts = license.split("-");
  if (parts.length < 3) return { valid: false, msg: "授权码格式错误" };

  const [id, expStr, sign] = parts;
  const exp = parseInt(expStr, 10);

  // 1. 校验时间
  const now = Math.floor(Date.now() / 1000);
  if (now > exp) return { valid: false, msg: "授权码已过期" };

  // 2. 校验签名 (简单示例，用你定义的secretKey)
  const secretKey = "my-secret"; 
  const data = id + "-" + expStr;
  const expectedSign = sha256(data + secretKey).substring(0, 8); // 截取前8位
  if (sign !== expectedSign) return { valid: false, msg: "签名无效" };

  return { valid: true, msg: "授权有效" };
}

// 使用
chrome.storage.local.get(["license"], ({ license }) => {
  const result = verifyLicense(license);
  if (!result.valid) {
    alert(result.msg);
    // 可以禁用插件功能
  }
});

// 简单sha256实现 (可用第三方库或 Web Crypto API)
function sha256(str) {
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(buf => {
    return Array.from(new Uint8Array(buf))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");
  });
}
