# 安裝、更新教材及部署

> 本次更新：已新增本地真實教材庫，詳見 `README.md` 及 `LOCAL_LIBRARY.md`。請用 `npm run build:local` 顯示已整理的41組／64個檔案；`npm run build` 是排除本地未公開教材的正式建置。以下雲端操作仍未執行。來源資料、預覽及縮圖只留在本地，並非自動批准公開。

本指南核查於 2026-12-03。此專案尚未發布、沒有建立雲端帳戶、沒有開通 R2 訂閱或付費計劃。操作前先在本地審閱。正式運作使用 GitHub Pages + Cloudflare Worker + 私有 R2，不依賴 Philip 的電腦。

## 1. 本地網站

```sh
cd "/Users/cheukkitchung/Documents/Senior-friendly Website/community-learning-hub"
npm ci
npm run dev
```

前往 http://127.0.0.1:4321/ 。四種語言分別在 `/zh-hant/`、`/zh-hans/`、`/en/`、`/fr/`。`src/config.ts` 可修改暫定品牌名稱。`npm run build` 產生可部署的 `dist/`，`npm run preview` 開啟正式產物預覽。

目前不需要任何帳戶即可測試所有公開功能。預先產生的示範教材及圖片已在專案內，不需重新安裝 Python 或下載模型才能啟動網站。

## 2. 免費本地 API

```sh
npm run api:mock
```

在 http://127.0.0.1:8787/api/resources 檢視目錄。取檔示例：`/api/materials/phone-text?lang=zh-hant&kind=preview`。修改 catalogue 後重新啟動 API。

要讓前端實際走 API，先停止已有網站，再執行：

```sh
PUBLIC_API_URL=http://127.0.0.1:8787 npm run dev
```

本地 mock 與正式 Worker 使用同一個 `worker/handler.mjs`。模擬限流在本機記憶體；正式環境必須使用原生限流綁定，缺少時 API 回傳 503，不會靜默失去保護。CORS 為指定來源，不是存取權限或防下載措施；只有明確核准公開的檔案可列入 catalogue。

## 3. 本機 Cloudflare R2 模擬

完全不連接帳戶或啟用訂閱：

```sh
WRANGLER_SEND_METRICS=false node scripts/upload-materials.mjs --local
WRANGLER_SEND_METRICS=false npx wrangler dev --config worker/wrangler.toml --local --persist-to .cache/wrangler --port 8788
```

更改前端 `PUBLIC_API_URL=http://127.0.0.1:8788` 即可使用模擬 R2。本次已實際測試單一中文 PDF 存入本機 R2，並從 Worker 下載後核對 SHA-256。沒有執行 `--remote`。

## 4. 每週教材工作流程

本版沒有公開上載表單或訪客管理員帳戶。教材由擁有者本地整理、核准，再發佈；訪客毋須註冊。建議每週選一個主題，先核對版權及個人資料，再準備四種語言的標題、簡介、文字步驟和練習。

示範內容位於 `src/data/lessons.mjs`；更新後可執行 `npm run materials` 重新產生原創示範文件，真實教材原檔不會由這個指令覆寫。已附免費 OFL 字體及授權；如需重建靜態字體，見 `assets/fonts/README.md`。

正式 PPTX、DOCX 保留原檔，另附 PDF。可使用免費 LibreOffice：

```sh
.venv-images/bin/python scripts/convert_documents.py /absolute/path/approved-lesson.pptx --out /absolute/path/previews
```

程式會保留來源、拒絕覆寫已有 PDF、使用臨時 LibreOffice profile。沒有 LibreOffice 時可從官方免費安裝；此專案不要求付費 Office。示範的 PDF 是由同一份課文直接產生，並非聲稱與 PowerPoint 逐頁排版一致。

匯入 manifest 的格式：

```json
{
  "lesson": {
    "id": "your-new-lesson",
    "subject": "smartphone",
    "date": "2026-12-03",
    "minutes": 10,
    "format": "PDF",
    "image": "smartphone",
    "content": {
      "zh-hant": {"title":"標題","intro":"簡介","steps":["步驟一"],"practice":"練習"},
      "zh-hans": {"title":"标题","intro":"简介","steps":["步骤一"],"practice":"练习"},
      "en": {"title":"Title","intro":"Introduction","steps":["First step"],"practice":"Practice"},
      "fr": {"title":"Titre","intro":"Introduction","steps":["Première étape"],"practice":"Exercice"}
    }
  },
  "files": {
    "zh-hant": {"original":"/absolute/path/traditional.pdf","preview":"/absolute/path/traditional.pdf"},
    "zh-hans": {"original":"/absolute/path/simplified.pdf","preview":"/absolute/path/simplified.pdf"},
    "en": {"original":"/absolute/path/english.pdf","preview":"/absolute/path/english.pdf"},
    "fr": {"original":"/absolute/path/french.pdf","preview":"/absolute/path/french.pdf"}
  }
}
```

支援七個 subject：`smartphone/computer/ai/esl/papercut/health/daily`；format 為 `PDF/PPTX/DOCX/PNG`。每份檔案最多 25 MB。所有語言皆需完整文字內容與 PDF 預覽。圖片可選已核准的 `smartphone/computer/english/life/plant`。

```sh
# 只驗證，預設不複製、不上載、不修改目錄。
node scripts/import-material.mjs --manifest=/absolute/path/lesson.json
# 只有擁有者已批准公開內容後，才執行以下本地 staging。
node scripts/import-material.mjs --manifest=/absolute/path/lesson.json --apply --owner-approved
```

原始教材複本留在被 Git 忽略的 `storage/staged/`，不會進 `public/` 或 `dist/`；來源檔案不動。匯入工具拒絕重複 ID，修訂時用新的版本 ID，以保留舊原檔。正式教材須先設定 Worker API 才能建置網站。沒有任何 VSMS 原檔獲准或被匯入。

準備完成後，核對 `server/catalogue.json` 的 `published` 及內容權利，先上載核准檔案，再更新網站。撤回時移除 custom lesson、將各語言 catalogue 的 `published` 設為 false 並重建／部署兩端；已下載或被瀏覽器快取的公開檔案不能收回，Worker 快取最多一小時。

## 5. 真實照片及本地退底

現有照片無需重跑。來源、逐張核實資料與 SHA-256 位於 `IMAGE_CREDITS.md` 及 `assets/metadata/images.csv`，Contact Sheet 在 `assets/reports/contact-sheet.jpg`。QA 圖包含拒用圖片，只保留本地。

```sh
uv venv --python 3.12 .venv-images
uv pip install --python .venv-images/bin/python -r scripts/requirements-images.txt
.venv-images/bin/python scripts/search_images.py phone laptop notebook
.venv-images/bin/python scripts/download_images.py
.venv-images/bin/python scripts/remove_background.py --model u2net --alpha-matting
.venv-images/bin/python scripts/remove_background.py --model birefnet-general --only english,plant,phone-hands --force
.venv-images/bin/python scripts/sync_image_aliases.py
.venv-images/bin/python scripts/color_grade.py --force
.venv-images/bin/python scripts/optimize_images.py --force
.venv-images/bin/python scripts/contact_sheet.py
.venv-images/bin/python scripts/build_image_credits.py
.venv-images/bin/python scripts/validate_images.py
```

請先閱讀 `MODEL_LICENSES.md`。模型與 `.venv-images`、`.cache` 不應上載。原圖、cutout、graded 與輸出各自保存；調色使用 `assets/metadata/grading.json` 個別覆寫。失敗與重試紀錄在 `assets/reports/`。下載器保留既有 QA，原圖預設不覆寫；每次新增／重處理照片後都需檢視邊緣，更新 `quality-review.json`，拒用不合格照片。`--force` 是明確重做選項。

## 6. GitHub Pages（獲准公開後）

1. 擁有者確認文案、示範內容及公開範圍後，建立自己的 GitHub repository。免費 GitHub Pages 常見選擇為公開 repository；不要把任何私人教材或憑證加入 repo。
2. 上載專案來源，保留 package-lock；排除 node_modules、`.venv*`、`.cache`、staging、環境憑證。
3. Repository Settings → Pages → Source 選 GitHub Actions。
4. 已獲擁有者授權公開發布。推送至 `main` 時 workflow 自動建置及部署；也保留 Actions 手動執行。首次須在 Pages 選定 GitHub Actions。
5. Workflow 自動設定 `SITE_URL=https://OWNER.github.io`、`BASE_PATH=/REPOSITORY/`。若用 `OWNER.github.io` 根網站 repo 或自訂網域，把 BASE_PATH 改為 `/`，並使用正確 SITE_URL。
6. 正式教材使用 Worker 時，在 repository Variables 設 `PUBLIC_API_URL`。這是公開 API 位址，不是私人 token。GitHub 部署只用平台提供的短期 `GITHUB_TOKEN`。

已實測子路徑 `/everlearn/` 建置與所有內部連結。可自行驗證：

```sh
BASE_PATH=/everlearn/ SITE_URL=https://example.github.io npm run build
BASE_PATH=/everlearn/ SITE_URL=https://example.github.io node scripts/verify-dist.mjs
```

## 7. 正式 Cloudflare（需要帳戶及費用風險批准）

**尚未執行本節操作。** R2 訂閱有免費額度，超額仍可能計費；先由擁有者核准，才登入、開通、建立 bucket 或遠端上載。

1. 擁有者在 Cloudflare 帳戶核准 R2 訂閱；建立 `everlearn-materials-private`，保持 `r2.dev` public URL 關閉、不要綁定公開 bucket domain。
2. 用 `npx wrangler login` 由擁有者授權；憑證留在平台或本機憑證管理，不放 Git。只需 Worker 的 R2 binding，不需在前端放 S3 access key。
3. 將 `worker/wrangler.toml` 的 `ALLOWED_ORIGINS` 改成正式 GitHub Pages 的 **origin**（例如 `https://OWNER.github.io`，不含 repo 子路徑）。`namespace_id` 選帳戶內未共用的識別值。保持限流綁定。
4. 決定 Worker 專用 domain 或經擁有者批准將 `workers_dev` 設為 true；現值 false 避免意外產生公共 URL。
5. 只有經批准的檔案才上載：`node scripts/upload-materials.mjs --remote --owner-approved`。工具只處理 published catalogue，沒有訪客任意路徑、上載或刪除端點。
6. 可先執行 `npx wrangler deploy --config worker/wrangler.toml --dry-run --outdir output/worker`。正式 `deploy` 只在獲准後執行。
7. 核對 API、中文 PDF、原檔下載、CORS，再將 API 位址設定到前端並重新部署 GitHub Pages。

Metadata 採可替換 JSON catalogue；不必啟用 D1。需要時可替換 catalogue loader，保留相同 API 契約。Rate Limiting 是按 Cloudflare 位置近似限流；匿名 IP 可能由長者中心共同使用，故設定為 120 次／分鐘。它不是嚴格全球費用上限，也不代表 bucket 可公開。

## 8. 成本

本地執行：$0 軟件／API 費。GitHub Pages、免費 Workers、R2 在免費額度內，先導規模的雲端服務可以是 US$0／月；未啟用任何訂閱。自訂域名另計，非必要。

官方目前額度：R2 Standard 每月 10 GB-month、100 萬 Class A、1,000 萬 Class B；Workers Free 每日 100,000 requests。R2 Standard 超額儲存 US$0.015/GB-month、Class A US$4.50/百萬、Class B US$0.36/百萬，外傳流量免費。額度、區域與帳戶條款以官方為準，不能保證永遠零費用。

來源：[R2 定價](https://developers.cloudflare.com/r2/pricing/)、[Workers 定價](https://developers.cloudflare.com/workers/platform/pricing/)、[R2 訂閱流程](https://developers.cloudflare.com/r2/get-started/)、[Astro GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)。

## 9. 影片及後續

影片目前只有計劃提示，沒有假播放按鈕、假影片或收費 API。真實教材上載、影片製作、每週內容編輯、公開發布及帳戶連接由擁有者確認後進行。網站沒有虛構 Philip 的照片；如日後提供獲授權的人像，可用現有退底流程處理。
