# hkschoolradar.com 四階段輕盈響應式橫幅套件 v2（交給 Muse 直接套用）

全部 4 個階段（幼稚園／小學／中學／大學）皆採**完全無縫的 Apple × MUJI 淺薄荷晨曦漸層底**（中學已重製移除牆角直線，左右平滑過渡）。
每張皆提供 **3 種裝置尺寸**：
- `*-desktop.jpg`（`1200px` 寬，電腦寬屏）
- `*-tablet.jpg`（`960px` 寬，iPad／平板）
- `*-mobile.jpg`（`680px` 寬，iPhone／Android 手機）

將本資料夾內的 JPG 放至網站 `/banners/`，並使用以下響應式 `<picture>` 與 CSS：

## 1. CSS（自動切合手機 / iPad / 桌面比例，左側文字清晰高對比）
```css
.stage-hero {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 16px;
  min-height: 156px;
  display: flex;
  align-items: center;
  background: #eef5f0;
  border: 1px solid var(--line);
}
@media (min-width: 700px) {
  .stage-hero { min-height: 196px; border-radius: 18px; }
}
@media (min-width: 1024px) {
  .stage-hero { min-height: 224px; }
}
.stage-hero picture,
.stage-hero img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: right center;
  pointer-events: none;
}
.stage-hero-copy {
  position: relative;
  z-index: 2;
  max-width: 58%;
  padding: 18px 20px;
}
@media (max-width: 699px) {
  .stage-hero::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 1;
    background: linear-gradient(90deg, rgba(238,245,240,0.92) 0%, rgba(238,245,240,0.72) 52%, rgba(238,245,240,0) 82%);
  }
  .stage-hero-copy { max-width: 66%; padding: 14px 16px; }
}
```

## 2. HTML 範例（4 階段只需換 `kindergarten` / `primary` / `secondary` / `university`）
```html
<div class="stage-hero">
  <picture>
    <source media="(min-width: 1024px)" srcset="/banners/banner-secondary-desktop.jpg">
    <source media="(min-width: 700px)" srcset="/banners/banner-secondary-tablet.jpg">
    <img src="/banners/banner-secondary-mobile.jpg" alt="" loading="lazy" decoding="async">
  </picture>
  <div class="stage-hero-copy">
    <h2>🎒 中學 DSE 與升大表現</h2>
    <p>全港 428 間中學、收生特色與海外升學去向一站比較</p>
  </div>
</div>
```
