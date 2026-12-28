# hkschoolradar.com 四階段輕盈響應式橫幅套件（交給 Muse 直接套用）

每張均採 Apple × MUJI 淺薄荷綠留白構圖（左 45% 純淨留白放標題、右 55% 精緻立體微景），**完全不影響網站極速載入**（手機單張僅約 10–18 KB，桌面／iPad 僅約 25–42 KB）。

將本資料夾內的 JPG 放至網站 `/banners/`，並在各階段 `.panel-head` 上方加入以下響應式 `<picture>` 與 CSS：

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
  /* 手機窄屏在左側補一層極淡薄荷羽化漸層，確保深青標題 100% 清晰 */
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
    <source media="(min-width: 700px)" srcset="/banners/banner-primary-desktop.jpg">
    <img src="/banners/banner-primary-mobile.jpg" alt="" loading="lazy" decoding="async">
  </picture>
  <div class="stage-hero-copy">
    <h2>🏫 小學升中派位與開放日焦點</h2>
    <p>全港 556 間小學、36 個校網與升中去向一站比較</p>
  </div>
</div>
```
