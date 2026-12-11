# EverLearn SOS · Privacy First Edition

溫哥華長者可用繁體、簡體或英文開啟這個輔助求助工具。遇到即時危險請致電 911。網站沒有值班人員，不能代替 911 或手機的 Emergency SOS。

- [長者指南與手機班教案](GUIDE.md)
- [私隱說明](PRIVACY.md)
- [安全審查與獨立網域方案](SECURITY.md)
- [測試報告與實機清單](TESTING.md)
- [原始碼](../../public/sos/) · [瀏覽器測試](../../tests/browser/sos.spec.ts)

## 本機運行

SOS 是獨立的靜態 HTML、CSS 和 JavaScript。毋須帳戶、API 金鑰或執行時套件。從 repository 根目錄啟動靜態伺服器。

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory public
```

開啟 [正式介面本機預覽](http://127.0.0.1:8080/sos/) 或 [課堂練習本機預覽](http://127.0.0.1:8080/sos/practice.html)。正式介面的電話連結可開啟真實電話功能。練習請直接使用第二個網址。主站連結需要下方的完整建置。手機遠端測試需要可信任的 HTTPS，直接開啟檔案或使用一般區域網 HTTP 會限制部分 API。

## 架構與維護

- Astro 原樣複製 `public/sos/` 到 `dist/sos/`。首頁元件利用現有的 `asset()` 處理專案路徑。法語首頁標示英語入口。語言片段只接受 `#zh-Hant`、`#zh-Hans`、`#en`，預設繁體。
- `index.html` 載入 `live.js`。定位、分享、語音、音訊及服務號碼都在此模組。無 JavaScript 時仍顯示電話連結及基本英文求救文字。
- `practice.html` 載入 `practice.js`，模擬撥號、虛構地點及訊息。兩頁共用 `ui.js`、`words.js` 和 `sos.css`。練習頁沒有安裝正式版的 manifest。
- `sw.js` 預先快取 13 個指定靜態檔案。每次更新 SOS 或聯絡資料，同一提交須更新快取版本。關閉舊分頁再重開可啟用新版本。新版本安裝失敗時舊版仍可運作。
- 圖示源自專案既有 Lucide，授權在 `icons.svg`。主畫面圖示延用知學書本標記。海港插畫由內置 ImageGen 生成，壓縮為 [harbour.webp](../../public/sos/harbour.webp)，隨站提供。

<details>
<summary>海港插畫生成提示詞</summary>

Wide transparent website masthead vignette of Vancouver harbour. Extra-wide horizontal composition about 4:1, all artwork contained in a narrow strip. Restrained editorial watercolor and ink on transparent paper, softly layered muted jade, sage, smoky blue mountains, a small apricot sun, Lions Gate Bridge on left, Canada Place white sails and downtown Vancouver skyline on right, Douglas fir trees, a few horizontal water strokes. Crisp recognisable silhouettes. Airy fade at both ends. No text, border, background fill, people or lettering.

</details>

## GitHub Pages 部署

本 PR 供審核。現有 [Actions 工作流程](../../.github/workflows/deploy.yml) 由推送到 `main` 或手動觸發。**合併就會觸發正式部署**，請於審核及實機驗收後才合併。公開 repository 可使用 GitHub Pages 免費方案。SOS 無伺服器、資料庫或收費 API。

1. 沿用 Pages 的 GitHub Actions 來源和 HTTPS。用 Node 22 及鎖定檔重現 CI，於 repository 根目錄執行下列命令。
2. 預覽並執行 [測試清單](TESTING.md)。確認兩張 QR Code 的網址。
3. 獲批准後合併。工作流程執行測試，建置整個主站並上載 `dist`。確認 Actions 完成，再檢查主站入口、練習頁、離線卡與電話文字。
4. 回退時以新 PR 還原受影響的檔案，保留可更新的同路徑 worker 並提高版本。已離線的裝置須再次連線才會收到修正。若要完全撤站，先發佈只清除此範圍快取並解除註冊的過渡 worker。

```sh
npm ci
npm test
SITE_URL=https://philipubc.github.io BASE_PATH=/everlearn/ npm run build
SITE_URL=https://philipubc.github.io BASE_PATH=/everlearn/ node scripts/verify-dist.mjs
BASE_PATH=/everlearn/ npm run preview -- --port 4379
```

[完整預覽](http://127.0.0.1:4379/everlearn/zh-hant/) · [本機 SOS](http://127.0.0.1:4379/everlearn/sos/)

預定正式網址為 `https://philipubc.github.io/everlearn/sos/`，課堂網址以 `practice.html` 結尾。兩張 QR Code 均為離線生成的靜態 PNG，部署後才可派發。若更改網域或路徑，須更新首頁、返回主站的網址、畫面上的 QR 文字、兩張 QR 圖及文件，重新解碼核對。

## 聯絡資料核實

2026 年 12 月 10 日按各機構官網核對。服務名稱在正式頁連往原始資料，使用者按下才開啟。發佈前及每次教材更新時重新核對。

| 服務 | 適用情況與聯絡方法 | 官方來源 |
|---|---|---|
| 緊急服務 | 有即時危險、罪案正在發生，或需警察、消防、救護車即時到場，致電 911 | [Vancouver Police](https://vpd.ca/report-a-crime/) |
| 溫哥華警方 | 市內非緊急報案 604-717-3321 | [Report Crime](https://vpd.ca/report-a-crime/) |
| 溫哥華仇恨事件 | 即時危險致電 911。無即時危險，且看見疑犯或有實物證據，可致電 604-717-3321 | [Hate Crime](https://vpd.ca/report-a-crime/report-a-hate-crime/) |
| 大溫運輸警察 | 公共交通非緊急事件 604-515-8300，或短訊 877777 | [Metro Vancouver Transit Police](https://transitpolice.ca/contact-us/) |
| VictimLinkBC | 全日多語支援，電話或短訊 1-800-563-0808 | [卑詩省政府](https://www2.gov.bc.ca/gov/content/justice/criminal-justice/victims-of-crime/victimlinkbc) |
