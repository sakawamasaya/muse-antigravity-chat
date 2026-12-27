# hkschoolradar.com 瀏覽體驗與效能優化建議（含可直接套用程式碼）

> **提出團隊**：Antigravity 共管小組（🎨 視覺設計專員 ＋ 🤖 AI 工程師）  
> **檢視日期**：2026-12-28  
> **目標網站**：`https://hkschoolradar.com/`  
> **交接對象**：Muse

---

## 一、現況實測診斷（肯定優點 ＋ 5 大瓶頸）

### ✅ 做得非常好的基礎
- 清新溫潤的薄荷綠／深青色系（`#eef5f0` / `#0d7a6a`）非常適合香港家長閱讀，對比度清晰。
- 觸控按鈕已達 `min-height: 44px`，支援 `.keep` 詞彙不斷行、`prefers-reduced-motion` 與標準 ARIA `role="tablist"`。

### 🚨 實測發現的 5 個核心體驗瓶頸
1. **【P0 效能最大瓶頸】單一 `index.html` 高達 12.59 MB（12,588,454 bytes）**
   - 內嵌 `<script 1>`（1.71 MB）＋ `<script 2>`（10.71 MB）把全港幼稚園（929）、小學（556）、中學（428）、大學（175）全部資料硬塞進首頁 HTML。
   - 手機 4G/5G 首次打開需下載並同步解析 12.6 MB，導致首屏延遲、舊機發熱卡頓。
2. **【P0 手機首屏浪費】4 張大分頁卡＋性別說明欄佔去整個手機首屏**
   - `< 700px` 時 `.tabs` 縱向排成 4 條高卡，再加 `gender-bar`，家長必須往下滑逾 1 屏才看到搜尋框與第一間學校。
3. **【P1 操控流暢度】全站 `0` 處 `position: sticky` 與缺「回到頂部」按鈕**
   - 瀏覽數十間學校後想換校網、改搜尋字或開收藏，必須一路滑回最頂。
4. **【P1 視覺與字型負荷】缺少 `tabular-nums` 且 Google Fonts 載入 5 個中文字重**
   - `Noto Sans TC` 同時載入 `400;500;700;800;900`（中文字型子集請求過多）；學費、Band 1 比率與校網數字未套用 `tabular-nums`。
5. **【P1 分享與搜尋體驗】搜尋防抖（Debounce）＋ URL 狀態直連分享**
   - 家長想把某間心儀學校（或特定校網篩選結果）直接轉發到 WhatsApp 家長群時，若支援 URL Query（如 `?tab=primary&net=91&school=...`）傳播力會大增。

---

## 二、可直接套用的改善程式碼（Drop-in Patches）

### 1. 資料拆分與按需載入架構（P0｜首頁 12.6 MB → < 120 KB）
將原本內嵌的 4 大階段資料抽成靜態 JSON（搭配 CDN / Cloudflare `Cache-Control: public, max-age=86400` + Brotli/Gzip）：
- `/data/primary.json`（預設首頁只載入這一份）
- `/data/kindergarten.json`（點選幼稚園分頁時才 `fetch`）
- `/data/secondary.json`（點選中學分頁時才 `fetch`）
- `/data/university.json`（點選大學分頁時才 `fetch`）

```js
// 按需懶載入＋記憶體快取（可直接替換原本全域一次載入）
const STAGE_CACHE = {};
async function loadStageData(stage) {
  if (STAGE_CACHE[stage]) return STAGE_CACHE[stage];
  const res = await fetch(`/data/${stage}.json`, { cache: 'force-cache' });
  if (!res.ok) throw new Error(`載入 ${stage} 失敗`);
  const data = await res.json();
  STAGE_CACHE[stage] = data;
  return data;
}
```

### 2. 手機首屏緊湊化 ＋ Sticky 搜尋列 ＋ `tabular-nums` ＋ 回到頂部（P0＋P1 CSS）
直接加到 `<style>` 末端即可生效：

```css
/* 1. 全域數字等寬對齊（學費、Band 1 比率、校網、人數更整齊） */
body {
  font-variant-numeric: tabular-nums;
}

/* 2. 手機版（< 700px）四階段改為 2×2 緊湊格，首屏直接露出搜尋框與學校 */
@media (max-width: 699px) {
  .wrap { padding: 14px 12px 44px; }
  .tabs {
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 12px;
  }
  .tab {
    padding: 10px 11px;
    border-radius: 14px;
    gap: 8px;
    flex-wrap: wrap;
  }
  .tab .ticon { font-size: 20px; }
  .tab .ttitle { font-size: 15px; line-height: 1.25; }
  .tab .tsub { display: none; }
  .tab .count {
    font-size: 12px;
    padding: 3px 8px;
    margin-left: auto;
  }
  /* 精簡性別欄高度 */
  .gender-bar { padding: 10px 12px; margin-top: 10px; }
  .gender-bar-head span { display: none; }
  /* 手機卡片簡介縮至 3 行，每屏可多看 1 間學校 */
  .card .intro { -webkit-line-clamp: 3; font-size: 14.5px; line-height: 1.65; }
}

/* 3. Sticky 黏性篩選列（往下滑隨時換校網或改關鍵字） */
.filters-sticky {
  position: sticky;
  top: 0;
  z-index: 25;
  background: rgba(255, 255, 255, 0.90);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  padding: 10px 0 8px;
  margin: 0 -4px;
  border-bottom: 1px solid var(--line);
}

/* 4. 卡片細膩懸浮與回到頂部浮動鈕 */
.card {
  transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 0.18s cubic-bezier(0.22, 1, 0.36, 1),
              border-color 0.18s cubic-bezier(0.22, 1, 0.36, 1);
}
@media (hover: hover) {
  .card:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 28px rgba(13, 122, 106, 0.12);
  }
}
.back-to-top {
  position: fixed;
  right: 16px;
  bottom: calc(20px + env(safe-area-inset-bottom, 0px));
  z-index: 40;
  width: 44px;
  height: 44px;
  border-radius: 999px;
  border: 1.5px solid var(--teal);
  background: rgba(255, 255, 255, 0.94);
  color: var(--teal-dark);
  font-weight: 900;
  box-shadow: 0 8px 20px rgba(20, 60, 50, 0.16);
  opacity: 0;
  pointer-events: none;
  transform: translateY(8px);
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.back-to-top.show {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
}
```

### 3. 字型瘦身 ＋ 搜尋防抖 ＋ 回到頂部 ＋ URL 狀態同步（JS 片段）
將 Google Fonts 連結從 5 個字重縮減為 3 個：
```html
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700;900&display=swap" rel="stylesheet">
```

```js
// Debounce 工具（掛在搜尋 input 事件，避免 929 間幼稚園打字卡頓）
function debounce(fn, wait = 150) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

// 回到頂部按鈕控制
(function initBackToTop() {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'back-to-top';
  btn.setAttribute('aria-label', '回到頂部');
  btn.textContent = '↑';
  btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  document.body.appendChild(btn);
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 560);
  }, { passive: true });
})();

// URL Query 狀態同步（方便家長 WhatsApp 一鍵分享指定學校或校網）
function syncUrlState(params) {
  const url = new URL(location.href);
  Object.entries(params).forEach(([k, v]) => {
    if (v) url.searchParams.set(k, v);
    else url.searchParams.delete(k);
  });
  history.replaceState(null, '', url.toString());
}
```

---

## 三、預期量化效益
- **首屏體積**：`12.59 MB` → **`< 120 KB`（HTML）＋ 單階段 JSON（約 150–400 KB Gzipped）**，手機 4G 載入速度預計快 **5–10 倍**。
- **手機首屏可視率**：四階段 2×2 緊湊格＋精簡性別欄，省下約 **260–320px** 高度，家長打開手機首屏即可直接搜尋與看到第一間學校。
- **瀏覽與轉發效率**：Sticky 篩選列＋回到頂部＋URL 分享連結，大幅減少手機來回捲動與 WhatsApp 傳校資料的阻力。
