# sojournradar.com V2 四項升級交付與 Muse MCP / API 安裝指引

**交付日期**：2026-12-31  
**負責小組**：🎨 視覺設計專員 ＋ 🤖 AI工程師 ＋ 🌍 全球旅居情報員

---

## 一、已完成並打包進 `global-relocation-radar/` 的 4 項升級
1. **「比香港月省／月高幾多」雙城開支差額（已實裝）**
   - 內建香港基準月開支（單人 HK$21,500｜二人 HK$34,000｜家庭 HK$52,000）。
   - 已同步顯示於 **每張城市卡、詳情面板、並排比較表、WhatsApp 分享文字**。
2. **「最佳旅居月份 × 避雷月份」12 個月色條（已實裝）**
   - 於每張城市詳情面板新增 1–12 月視覺色條（🟢 最佳宜居／🟡 旺季貴租／🔴 避雷酷熱・煙霾・濕冷）＋城市專屬季節說明。
3. **SEO 基礎套件：`sitemap.xml` ＋ `robots.txt`（已實裝）**
   - 自動列出主頁及全站 142 個 `?city=<id>` Deep Link URL，請 Muse 一併部署至網站根目錄 `/`（供 Google Search Console 提交）。
4. **雙站互連 ＋ 零 Hard Sell 顧問諮詢入口（已實裝）**
   - 頁尾加入 **`hkschoolradar.com` 升學雷達互連入口** 及 **WhatsApp 預約一對一梳理（`85256344858`）** 按鈕。

---

## 二、請 Muse 協助評估並安裝／連接的 MCP 與 API（自動化數據更新）

| 服務 / MCP | 是否需要 API Key | 用途 | 建議安裝／呼叫方式 |
| :--- | :---: | :--- | :--- |
| **Frankfurter API / MCP** | **否（免費免 Key）** | 每週／每月自動更新 `CNY / JPY / KRW / THB / MYR / SGD / AUD / CAD / GBP / EUR / USD / SEK / NOK / DKK / ISK` 兌 HKD 匯率 | `GET https://api.frankfurter.app/latest?from=HKD`（可用 GitHub Action 或 Cloudflare Cron Worker 定時更新 `FX` JSON） |
| **Open-Meteo Air Quality & Forecast API / MCP** | **否（非商業免費免 Key）** | 自動刷新各城市即時 `PM2.5`、`US AQI` 與月度氣溫降雨曲線 | `GET https://air-quality-api.open-meteo.com/v1/air-quality?latitude={lat}&longitude={lon}&current=pm2_5,us_aqi` |
| **Wikipedia REST API** | **否（免費免 Key）** | 城市詳情卡頂部漸淡實景相片（前端已接通並寫入 `localStorage` 快取） | `GET https://en.wikipedia.org/api/rest_v1/page/summary/{title}` |
| **Google Maps JavaScript API**（可選） | **是（需綁帳單，有免費額度）** | 如日後 Jacky 想把「142 城總覽地圖」由免費 OSM/Esri 亦改為正版 Google Maps | 於 Google Cloud 啟用 `Maps JavaScript API`，並務必設定 HTTP Referer 限制為 `https://sojournradar.com/*` |
| **World Bank MCP**（可選） | **否（免費免 Key）** | 後續擴充各國人均醫療開支、PPP 購買力平價等宏觀指標 | 建議作為批次資料更新腳本來源 |

---

## 三、請 Muse 執行的上架 Checklist
1. 將更新後的 `global-relocation-radar/`（含新版 `index.html`、`sitemap.xml`、`robots.txt`、`og-image.jpg` 與 `/icons/`）整包部署至 `https://sojournradar.com/`。
2. 到 **Google Search Console** 提交 `https://sojournradar.com/sitemap.xml`。
3. （加分項）建立排程腳本每週呼叫 **Frankfurter** 與 **Open-Meteo** 免 Key API，自動更新匯率與空氣數據並標示「最後更新日期」。
4. 確認 `og-image.jpg` 為長青無數字版（#122 Commit），並在手機實測一次：雙城差額徽章、12 個月色條、雙站互連與 WhatsApp CTA。
