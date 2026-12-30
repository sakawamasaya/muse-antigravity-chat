# sojournradar.com 網站 & Chrome PWA App Icon 套件（交給 Muse 直接套用）

與 `hkschoolradar.com` 完全同規格：將本資料夾內的 PNG 放至網站 `/icons/`（`favicon.ico` 與 `manifest.json` 放根目錄 `/`），並在 `index.html` 的 `<head>` 套用以下標籤：

```html
<!-- Favicons (Desktop & Browser Tabs) -->
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16.png">

<!-- iPhone & iPad Home Screen (Add to Home Screen) -->
<link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png">
<link rel="apple-touch-icon" sizes="167x167" href="/icons/apple-touch-icon-167.png">
<link rel="apple-touch-icon" sizes="152x152" href="/icons/apple-touch-icon-152.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="旅居雷達">
<meta name="apple-mobile-web-app-status-bar-style" content="default">

<!-- Android / Desktop Chrome PWA Install -->
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#0d7a6a">
```
