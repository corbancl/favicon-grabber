/**
 * Favicon Grabber - Popup 控制逻辑
 */

// State
let currentFavicon = null;
let currentSiteInfo = {};
let selectedSize = 128;

// DOM Refs
const $ = (id) => document.getElementById(id);

const faviconImg = $("faviconImg");
const siteName = $("siteName");
const siteUrl = $("siteUrl");
const preview16 = $("preview16");
const preview32 = $("preview32");
const preview48 = $("preview48");
const preview128 = $("preview128");
const sizeGrid = $("sizeGrid");
const btnCopyUrl = $("btnCopyUrl");
const btnDownload = $("btnDownload");
const toast = $("toast");

// Init
document.addEventListener("DOMContentLoaded", async () => {
  await loadCurrentTabInfo();
  setupEventListeners();
});

// Load Current Tab Favicon
async function loadCurrentTabInfo() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;

    const url = new URL(tab.url);
    const domain = url.hostname;

    // 更新站点信息
    currentSiteInfo = {
      name: tab.title?.replace(new RegExp(`\\s*[-|_]\\s*${escapeRegex(domain)}`, 'i'), '').trim() || domain,
      url: tab.url,
      domain: domain,
      protocol: url.protocol
    };

    siteName.textContent = currentSiteInfo.name;
    siteUrl.textContent = domain;

    // 获取 favicon
    const faviconUrl = await getFaviconUrl(tab);
    currentFavicon = faviconUrl;

    // 更新预览图
    faviconImg.src = faviconUrl;
    preview16.src = faviconUrl;
    preview32.src = faviconUrl;
    preview48.src = faviconUrl;
    preview128.src = faviconUrl;

    console.log("[Favicon Grabber] Loaded:", domain, faviconUrl);

  } catch (e) {
    console.error("Failed to load favicon:", e);
    showToast("无法获取网站信息");
  }
}

// Get Favicon URL - 使用多种方式
async function getFaviconUrl(tab) {
  const url = new URL(tab.url);
  const domain = url.hostname;
  const protocol = url.protocol;
  
  // 尝试多种favicon服务
  const faviconServices = [
    // 直接获取网站的 favicon.ico (放在最前面，最可靠)
    `${protocol}//${domain}/favicon.ico`,
    // 百度 favicon 服务
    `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
    // DuckDuckGo favicon 服务
    `https://icons.duckduckgo.com/ip3/${domain}.ico`,
    // staticfile CDN
    `https://cdn.staticfile.org/favicon/${domain}`,
    // 又拍云 CDN
    `https://favicon.bearcub.cn/${domain}`,
  ];

  for (const url of faviconServices) {
    try {
      const isValid = await checkFaviconExists(url);
      if (isValid) {
        console.log("[Favicon Grabber] Found:", url);
        return url;
      }
    } catch (e) {
      console.log("[Favicon Grabber] Failed:", url);
    }
  }

  // 如果都失败，返回一个默认图片
  return "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><rect width='16' height='16' fill='%23ddd'/><text x='8' y='12' text-anchor='middle' font-size='10'>?</text></svg>";
}

// 检查 favicon 是否存在
function checkFaviconExists(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
    // 5秒超时
    setTimeout(() => resolve(false), 5000);
  });
}

// Setup Event Listeners
function setupEventListeners() {
  // 尺寸选择
  if (sizeGrid) {
    sizeGrid.querySelectorAll(".size-item").forEach(item => {
      item.addEventListener("click", () => {
        sizeGrid.querySelectorAll(".size-item").forEach(i => i.style.borderColor = "");
        item.style.borderColor = "#f97316";
        selectedSize = parseInt(item.dataset.size);
        console.log("[Favicon Grabber] Selected size:", selectedSize);
      });
    });
  }

  // 默认选中128px
  const item128 = sizeGrid?.querySelector('[data-size="128"]');
  if (item128) item128.style.borderColor = "#f97316";

  // 复制URL
  if (btnCopyUrl) {
    btnCopyUrl.addEventListener("click", () => {
      console.log("[Favicon Grabber] Copy button clicked, currentFavicon:", currentFavicon);
      if (!currentFavicon) {
        showToast("暂无Favicon URL");
        return;
      }
      
      // 使用备选复制方式
      const textarea = document.createElement("textarea");
      textarea.value = currentFavicon;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      
      try {
        document.execCommand("copy");
        showToast("Favicon URL 已复制!");
      } catch (e) {
        // 尝试 Clipboard API
        try {
          navigator.clipboard.writeText(currentFavicon).then(() => {
            showToast("Favicon URL 已复制!");
          }).catch(() => {
            showToast("复制失败");
          });
        } catch (e2) {
          showToast("复制失败");
        }
      }
      
      document.body.removeChild(textarea);
    });
  }

  // 下载PNG
  if (btnDownload) {
    btnDownload.addEventListener("click", () => {
      console.log("[Favicon Grabber] Download button clicked, currentFavicon:", currentFavicon);
      if (!currentFavicon) {
        showToast("暂无Favicon");
        return;
      }
      downloadFavicon();
    });
  }
}

// Download Favicon as PNG
async function downloadFavicon() {
  try {
    console.log("[Favicon Grabber] Starting download, size:", selectedSize);
    
    const img = new Image();
    img.crossOrigin = "anonymous";
    
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = currentFavicon;
      
      // 10秒超时
      setTimeout(() => reject(new Error("加载图片超时")), 10000);
    });

    const canvas = document.createElement("canvas");
    canvas.width = selectedSize;
    canvas.height = selectedSize;
    const ctx = canvas.getContext("2d");
    
    // 白色背景
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, selectedSize, selectedSize);
    
    // 绘制图片（居中）
    const imgSize = Math.min(img.width, img.height);
    const scale = selectedSize / imgSize;
    const drawSize = imgSize * scale;
    const offsetX = (selectedSize - drawSize) / 2;
    const offsetY = (selectedSize - drawSize) / 2;
    ctx.drawImage(img, offsetX, offsetY, drawSize, drawSize);

    // 转换为 blob 并下载
    canvas.toBlob((blob) => {
      if (!blob) {
        showToast("转换失败");
        return;
      }
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${currentSiteInfo.domain}_favicon_${selectedSize}x${selectedSize}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      console.log("[Favicon Grabber] Download complete:", a.download);
      showToast(`已下载 ${selectedSize}×${selectedSize} PNG!`);
    }, "image/png");

  } catch (e) {
    console.error("Download error:", e);
    showToast("下载失败: " + e.message);
  }
}

// Show Toast
function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}

// Escape Regex
function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
