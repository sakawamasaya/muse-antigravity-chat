# 移交給 Muse｜《全球旅居資訊與移居雷達》正式上架交接書

**移交日期**：2026-12-30  
**狀態**：開發與驗證完成，可立即上架至新購網域  
**移交團隊**：🎨 視覺設計專員 ＋ 🤖 AI工程師 ＋ 🌍 全球旅居情報員

---

## 一、交付檔案位置
- **靜態部署包（直接上傳根目錄即可上線）**：`/Users/jacky/agy-workspace/exports/global-relocation-radar/`
  - `index.html`（主站，純靜態單檔、零後端依賴）
  - `manifest.json`（PWA 設定）
  - `favicon.svg`（羅盤品牌圖示）
  - `DEPLOY_README.md`（部署指引）
- **結構化資料庫（供日後維護／擴充）**：`/Users/jacky/agy-workspace/data/relocation/global_relocation_142_cities.csv`
- **原始工作檔**：`/Users/jacky/agy-workspace/exports/jp_relocation_cards.html`

---

## 二、目前已完成的規格與特色
- **資料規模**：**23 國／地區 · 142 城**（東亞 46｜東南亞 10｜英歐與北歐 54｜澳加美與中東 32），含 **德意法荷各 6 城** 及 **北歐五國 14 城**。
- **預設情境**：**二人同行（1LDK–2LDK）**，可一鍵切換單人／二人／家庭 × 1／3／6／12 個月即時換算。
- **匯率與空氣數據**：Frankfurter 央行匯率基準（含最新 `SEK / NOK / DKK / ISK / EUR` 2026-12-29）；空氣質素三色顯示（**🟢 最優**／🟡 普通／🔴 偏高）。
- **視覺設計**：沿用 Jacky 最滿意的清爽極簡風（`#f1f5f3` 底色 ＋ 純白卡片 ＋ `#0d7a6a` 翠綠主色）；城市卡配 **奧運規格 3:2 國旗／區旗**；打開詳情卡頂部自動載入 **Wikipedia 漸淡實景相片底圖**。
- **完整看齊 `hkschoolradar.com` 功能**：
  - 四大區域頁籤、吸頂篩選列、手機橫滑國家藥丸、跨區防抖搜尋、雙開關快篩
  - **「🧰 旅居工具」下拉選單**：183 天稅務停留計算器、7 大長簽資格快測計分器、16 項出發前準備清單（可打勾／複製）、8 大重要日期 `.ics` 手機日曆匯出
  - **「💬 90 秒旅居規劃快測」** 步驟彈窗 ＋ 右下角雙浮動按鈕
  - **獨立並排比較彈窗 Overlay**（最多 3 城）＋ 一鍵生成可複製預算摘要
  - **單張城市卡 Deep Link（`?city=<id>`）＋ WhatsApp 分享掣（卡片開首與詳情底部均設）**
  - **免 API 互動世界地圖**（OSM / Esri 街道・地形・衛星切換）＋ **原地彈出 Google Maps 視窗**（可切城市中心／國際學校／大型醫院／共享辦公）
  - **FAQ 摺疊區**（7 條高頻旅居 Q&A）

---

## 三、請 Muse 協助上架的 Checklist
1. 將 `exports/global-relocation-radar/` 整包部署到新購網域（建議 Cloudflare Pages / Vercel，免伺服器、全球 CDN 加速）。
2. 設定 DNS 與 HTTPS 強制轉跳。
3. 補上新網域的 `<link rel="canonical">`, `og:url` 及 1200×630 `og:image`（方便 WhatsApp / IG 分享出漂亮預覽圖）。
4. （可選）加上 `apple-touch-icon.png`（180×180）及聯絡顧問 WhatsApp CTA 連結。
5. 上線後於手機實測：`?city=fukuoka` Deep Link 直開、`.ics` 日曆下載、Wikipedia 城市相片底圖及 WhatsApp 分享預覽。
