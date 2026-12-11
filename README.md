# 知學 Everlearn

Cheuk Kit（Philip）Chung 的社區教材庫。四語介面，教材保留原文。訪客毋須註冊。

這一版把網站改成以作者介紹和實際課堂資料為主的索引：沒有浮動標語、巨型手部主視覺、裝飾色塊或通用照片卡片。教材縮圖取自原文件封面及剪紙圖樣；網站示範教材另外分頁，不會充當真實課程。

## EverLearn SOS

溫哥華長者使用的三語求助工具，含獨立手機班練習頁。遇到即時危險請致電 911。本站沒有專人監察訊息，不能取代 911 或手機內置的緊急 SOS。

[原始碼](public/sos/) · [運行及部署](docs/sos/README.md) · [長者指南與課堂練習](docs/sos/GUIDE.md) · [私隱](docs/sos/PRIVACY.md) · [安全審查](docs/sos/SECURITY.md) · [測試報告](docs/sos/TESTING.md)

## 本地使用

```sh
cd "/Users/cheukkitchung/Documents/Senior-friendly Website/community-learning-hub"
npm ci
npm run build:local
npm run preview
```

開啟 http://127.0.0.1:4321/zh-hant/resources/ 。日常修改可使用 `npm run dev`，會啟用本地教材庫及熱更新。

`storage/library/` 已保存原檔複本、PDF 預覽、縮圖及索引。首次匯入後，即使拔除來源磁碟，本地教材仍能閱讀。沒有改名、移動或改寫來源檔案。

## 已整理的教材

來源：`/Volumes/NO NAME/VSMS` 的六個教學資料夾。66 個檔案中，64 個教學檔案整理成 41 組教材，同一課的投影片、講義、繁簡版本及圖樣版本放在同一頁。

| 主題 | 教材組數 |
| --- | ---: |
| 智能手機 | 4 |
| 電腦入門 | 1 |
| 人工智能 | 13 |
| 生活英文 | 3 |
| 中國剪紙 | 14 |
| 公共健康 | 2 |
| 公共服務與生活資訊 | 4 |

檔案格式：23 PPTX、13 DOCX、4 PDF、13 PNG、11 JPG。40 份原生／轉換 PDF 共 831 頁，另有24份圖片。住宅租約及舊婚照暫不列入一般教材，記錄於本地盤點報告，原檔保留。

本地完整索引與處理紀錄：`output/library/resource-index.csv`、`output/library/intake-report.json`。這些檔案與私人教材儲存均不進 Git。

## 本地與公開部署的區分

- `npm run build:local`：顯示本地教材，透過只綁定 loopback 的預覽伺服器閱讀／下載。原檔及預覽不複製進 `dist/`。
- `npm run build`：正式靜態建置，預設排除所有 `localOnly` 教材。GitHub Actions 不啟用本地預覽旗標。
- 本次未連接雲端、未公開發布 VSMS 教材、未開通收費服務。正式公開前仍需核對教材內第三方內容及個人資料，並獲擁有者批准。
- `server/local-materials.mjs` 只從本地白名單提供原檔、PDF 及縮圖；支援 HEAD、HTTP Range、正確 MIME 與中文下載檔名。沒有上載或修改端點。

## 更新來源資料夾

需要本地 Python 圖片環境、PyMuPDF 和免費 LibreOffice：

```sh
npm run library:index
npm run build:local
```

來源不會改寫。索引產生原始檔 SHA-256，核對本地複本，保留各檔案版本。已有轉換會重用。來源檔若同名但內容已更改，工具會拒絕覆寫舊複本並報錯，需先以新版本名稱整理後再匯入。

## 網站及教材測試

```sh
npm test
npm run test:browser
node scripts/verify-dist.mjs --local
```

瀏覽器測試使用 Google Chrome；若在其他機器運行，可調整 `playwright.config.ts`。本地素材測試在沒有私人教材的 CI 環境會跳過。

## 文件

- `LOCAL_LIBRARY.md`：本地教材的分類、版本及檔案處理方式。
- `SETUP_GUIDE.md`：既有 GitHub Pages／Cloudflare 部署與圖片處理指南；公開操作仍需批准。
- `DESIGN_SYSTEM.md`：這次重整後的版面與閱讀規則。
- `IMAGE_CREDITS.md`：所有網站裝飾照片逐張來源與授權，包含新的 CC BY-SA／公有領域照片。
- `TEST_REPORT.md`：本次驗證結果。

聯絡：ookkchung8@gmail.com。
