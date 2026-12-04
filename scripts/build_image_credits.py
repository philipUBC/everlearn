#!/usr/bin/env python3
"""Build per-asset attribution without assuming all sources share one licence."""
import csv,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
rows=list(csv.DictReader((ROOT/'assets/metadata/images.csv').open()))
qa=json.loads((ROOT/'assets/metadata/quality-review.json').read_text())
credits=json.loads((ROOT/'public/images/credits.json').read_text())
unique=len({row['sha256'] for row in rows})
accepted=len({row['sha256'] for row in rows if qa.get(row['asset_id'],{}).get('status')!='rejected'})
text=['# 圖片來源及授權','','本頁逐張記錄圖片作者、原始來源及授權。素材來自 WordPress Photo Directory、Wikimedia Commons 及美國 NCI；不同圖片的授權各自列明，不能將 CC BY-SA 或公有領域混稱 CC0。原始來源及核實證據保留在 assets/metadata。','','| Asset ID | 原始照片及攝影者 | 授權 |','|---|---|---|']
for row in rows:
 title=row['title'].replace('|','／');creator=row['creator'].replace('|','／')
 text.append(f"| {row['asset_id']} | [{title}]({row['original_source_url']}) — {creator} | [{row['license']}]({row['license_url']}) |")
text+=['',f'共 {unique} 張獨立原圖，{accepted} 張通過用途相稱的品質檢查，{len(credits)} 個公開圖片路徑（含 smartphone 同源別名）。拒用圖片只留於本地 QA，不用於網站。','','## 這次替換的相關圖片','','- `phone-reading`：Ka Kit Pang 的正面手機照片，CC BY-SA 4.0；裁切、退底與調色版本維持同授權。沒有更換原螢幕。','- `papercut`：Lanneixi 的紅色春字剪紙照片，CC BY-SA 4.0；退底與調色版本維持同授權，保留剪紙鏤空。','- `health-information`：Daniel Sone／National Cancer Institute 的電腦與聽診器照片，公有領域；使用原始像素保留電腦、雙手及聽診器，手工修正模型漏掉的前景。','','CC BY-SA 的修改圖片依相同授權提供；這項義務針對該圖片衍生作品，不表示其他獨立網站程式或教材被重新授權。沒有把圖庫人物當作 Philip，沒有宣稱機構、品牌或照片人物推薦本平台。','','## 處理與證據','','原圖、透明前景、非破壞調色、PNG／WebP 各自保存。完整 URL、SHA-256、修改及權利限制見 `assets/metadata/images.csv`。替換圖 QA：`assets/reports/relevant-replacements-contact-sheet.jpg`；原始核實及過程：`assets/reports/relevant-replacements.json`。模型及權重授權見 `MODEL_LICENSES.md`。','','## 實際教材縮圖','','網站本地教材庫的縮圖直接取自擁有者資料夾中的原始教材或轉換 PDF，並非通用裝飾照片，也不適用上述圖庫授權。教材中的圖片、商標、第三方內容及人物權利沒有因本地匯入而重新授權；本次只作本地整理，沒有公開發布。']
(ROOT/'IMAGE_CREDITS.md').write_text('\n'.join(text)+'\n')
print(f'Wrote {len(rows)} per-asset licence records.')
