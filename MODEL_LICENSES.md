# 本地退底模型授權評估

核查日期：2026-12-03。`rembg` 的 MIT 授權不會自動延伸至各模型權重。本站程式只准指定以下四個免費本地模型，不採用預設可能涉及付費商用授權的 BRIA RMBG，也不使用雲端退底 API。

| 模型 | 原始來源與授權 | 判斷及選用原因 |
|---|---|---|
| BiRefNet General | [官方權重 model card](https://huggingface.co/ZhengPeng7/BiRefNet)、[官方 MIT License](https://github.com/ZhengPeng7/BiRefNet/blob/main/LICENSE) | 官方權重頁標示 MIT；高解析度邊緣有優勢，約 885 MB 權重及較高計算開銷；本次實際對 U2Net 邊緣不合格的圖片重新執行推論，顯著改善植物背景及耳機內圈。 |
| BiRefNet Portrait | [官方權重 model card](https://huggingface.co/ZhengPeng7/BiRefNet-portrait) 明示 MIT；[授權補全文本的官方提交](https://huggingface.co/ZhengPeng7/BiRefNet-portrait/commit/b6561965a70070d9143fd9e558f6ca3c481510db) | 適合頭髮和人像，本次沒有取得適合且權利明確的人像，不下載大型權重。 |
| ISNet General Use | [官方 DIS repo 與模型下載連結](https://github.com/xuebinqin/DIS)、[Apache 2.0](https://github.com/xuebinqin/DIS/blob/main/LICENSE.md) | 官方 repo 發布通用模型，Apache 2.0；資料集另有使用條款，沒有下載或重新散發資料集。可透過旗標選用，本次未執行。 |
| U2Net | [官方模型與 repo](https://github.com/xuebinqin/U-2-Net)、[Apache 2.0](https://github.com/xuebinqin/U-2-Net/blob/master/LICENSE) | 官方 repo 發布模型並標示 Apache 2.0；本次實際選用，透過 rembg 官方 ONNX 轉換下載；本地 CPU 推論，不需要付費或帳戶。 |

U2Net ONNX 下載：[rembg 官方 release](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2net.onnx)。原始模型保存在 `.cache/models/u2net.onnx`，不須上載至 GitHub Pages。原始 Apache 授權文字保存在 `assets/metadata/licenses/`。沒有把資料集授權誤作模型權重授權。開源程式、模型、照片三者分別記錄。

處理採用最多 1600px 工作影像以限制 matting 記憶體；保留完整原圖、EXIF 方向校正、局部柔化 alpha 邊緣、可選 alpha matting，不改變面部或身份。透明圖片不保證在所有背景完美；應檢視 contact sheet 和完整 PNG 後再選用新照片。
