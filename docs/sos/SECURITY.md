# EverLearn SOS 安全審查

## 現有主站

基準為 `philipUBC/everlearn` 的 `b05bee0` 和 2026 年 12 月 10 日讀取的繁體首頁。主站由 Astro 產生靜態檔案，Actions 部署 `dist`。檢查範圍包括 repository、部署設定、公開首頁 HTML 及本機建置。其他同源專案與使用者瀏覽器過往安裝的 worker 仍需在上線驗收時核查。

| 項目 | 發現與處理 |
|---|---|
| Service Worker | 原始碼及公開首頁未見 Service Worker 註冊。現有 `worker/` 是教材 API，PDF.js 另有閱讀器 worker。兩者都沒有接入 SOS。 |
| 主站程式 | 共用版面讀寫 localStorage 語言與字級，包含行內腳本和本機套件。SOS 直接提供獨立 HTML，避開共用版面、教材、搜尋參數及後端。 |
| 外部依賴 | 公開首頁未見第三方腳本或分析追蹤。SOS 無第三方執行時 JavaScript、遠端字體、地圖 SDK、反向地理編碼、表單或外部音訊。 |
| 私密資料 | 定位只在點選後以 `getCurrentPosition` 取得。換次請求、清除、逾時或關閉均使舊回傳失效。座標用文字節點顯示，不注入 HTML、超連結、主站 URL 或日誌。 |
| 教學頁 | 離線與線上均以獨立 HTML 及模組進入。無撥號連結、短訊、剪貼簿、真實位置、分享或音訊操作。離開練習須另行選擇正式頁。 |
| 快取 | 作用範圍為 SOS 目錄。安裝時按靜態清單下載，開啟指南時可補回清單內缺少的檔案。兩者均拒絕重新導向，略去憑證及來源網址。讀取時比對完整網址，忽略片段，保留查詢字串以排除未知請求。只清理本範圍舊版本。 |

離線檢查只傳送固定指令和連線狀態，由目前控制頁面的 SOS worker 比對該版本的快取鍵。下載網址完全由 worker 的靜態清單決定。回應只有就緒與否，沒有訊息、情境、座標或可由頁面指定的下載網址。狀態反映檢查當刻的檔案可用性，系統之後仍可能回收儲存空間。

## 同源風險及建議部署

`philipubc.github.io/everlearn/sos/` 與該主機其他路徑共用 origin。目錄範圍可限制 worker 控制的頁面，無法隔離 Cache Storage、瀏覽器權限或同源視窗存取。其他同源程式遭入侵、根範圍 worker、被篡改的靜態檔案或瀏覽器擴充功能都可能破壞私隱。部署前在乾淨及曾用的瀏覽器檢查 Service Workers、Cache Storage、站點權限和 Network，核對控制器來源，勿自動移除其他專案的 worker。

**建議公開推廣前使用專屬 HTTPS origin。** 可用獨立 GitHub 組織的 Pages 主機，或經驗證、專供 SOS 的自訂子網域。在同一帳戶下另開 repository 但沿用同一主機，仍然共用 origin。獨立建置只發布 `public/sos` 下的靜態檔。修改兩邊的入口、QR Code 和預覽文字，再執行完整離線與網絡測試。現有 PR 沿用指定 Pages 路徑，沒有建立新網域或部署。

兩個 HTML 在載入資源前宣告 CSP 及 `no-referrer`。預設拒絕，僅容許同源腳本、樣式、圖像、manifest 及 worker。禁止連線、外掛、表單、base 重設、行內腳本與 eval。裝置 API 及由使用者選擇的導覽另受瀏覽器控制。頁面載入模組時會拒絕在框架內初始化。HTML meta 無法強制 `frame-ancestors`，腳本檢查對載入前和停用腳本的情況有局限。[MDN 的 frame-ancestors 說明](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors)

如改用支援自訂回應標頭的靜態主機，為 HTML 設定下列標頭。練習頁進一步設定 `geolocation=(), web-share=()`。worker 腳本須有自己的策略，允許向同源下載指定快取檔案。

```http
Content-Security-Policy: default-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; worker-src 'self'; manifest-src 'self'; frame-ancestors 'none'
Referrer-Policy: no-referrer
Permissions-Policy: geolocation=(self), web-share=(self), camera=(), microphone=()
X-Content-Type-Options: nosniff
```

## 發現問題

以知學主站的聯絡方式私下提供版本、裝置、瀏覽器及使用虛構資料的重現步驟。請勿公開真實求救訊息、位置、電話或含個人資料的截圖。修正時審查所有同源變更、更新快取版本並重跑 [測試](TESTING.md)。
