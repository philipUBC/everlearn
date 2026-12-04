#!/usr/bin/env python3
"""Maintain a documented duplicate path for the clean phone-hands photo."""
from pathlib import Path
import shutil
ROOT=Path(__file__).resolve().parents[1]
for stage in ['originals','cutouts','graded']:
 source=next((ROOT/'assets'/stage).glob('phone-hands.*'))
 target=source.with_name('smartphone'+source.suffix)
 shutil.copy2(source,target)
 print('alias',target.relative_to(ROOT),'from',source.relative_to(ROOT))
