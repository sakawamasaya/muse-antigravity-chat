# 全球旅居資訊與移居雷達｜靜態上線部署包

## 檔案清單
- `index.html`：主程式（純靜態單檔，零後端依賴，已內嵌 23 國 142 城完整資料、匯率與互動工具）
- `manifest.json`：PWA 桌面圖示設定檔
- `favicon.svg`：指南針羅盤品牌 Icon

## 部署步驟（Cloudflare Pages / Vercel / Netlify 通用）
1. 直接將本資料夾作為網站根目錄上傳（無需 Build Command，Output Directory 設為 `/`）。
2. 綁定新購買的網域並啟用 HTTPS。
3. 可選增強：
   - 補上 `og:url` 與 `og:image`（建議 1200×630 PNG 分享預覽圖）。
   - 如需「整張 104/142 城總覽地圖」亦改用正版 Google Maps，於 Google Cloud 啟用 `Maps JavaScript API` 並設定網域 Referer 限制。
   - 若之後需要獨立更新資料，可直接維護 `data/relocation/global_relocation_142_cities.csv`。
