#!/usr/bin/env python3
"""Refine an optional checked-in silhouette hint using local OpenCV GrabCut.
This adjusts transparency only and preserves original RGB pixels.
Example: python scripts/refine_mask.py smartphone --hint assets/metadata/masks/smartphone-hints.png
"""
import argparse
from pathlib import Path
import cv2,numpy as np
from PIL import Image,ImageOps,ImageFilter
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser(description=__doc__);p.add_argument('asset');p.add_argument('--hint',type=Path,required=True);p.add_argument('--iterations',type=int,default=8);a=p.parse_args()
source=next((ROOT/'assets/originals').glob(a.asset+'.*'));im=ImageOps.exif_transpose(Image.open(source)).convert('RGB');im.thumbnail((1600,1600),Image.Resampling.LANCZOS);hint=np.array(Image.open(a.hint).convert('L').resize(im.size,Image.Resampling.NEAREST));region=cv2.dilate(hint,np.ones((21,21),np.uint8));inner=cv2.erode(hint,np.ones((19,19),np.uint8));mask=np.full(hint.shape,cv2.GC_BGD,np.uint8);mask[region>0]=cv2.GC_PR_BGD;mask[hint>0]=cv2.GC_PR_FGD;mask[inner>0]=cv2.GC_FGD
bg=np.zeros((1,65),np.float64);fg=bg.copy();cv2.grabCut(np.array(im),mask,None,bg,fg,a.iterations,cv2.GC_INIT_WITH_MASK);alpha=Image.fromarray(np.where((mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD),255,0).astype('uint8')).filter(ImageFilter.GaussianBlur(.45));out=im.convert('RGBA');out.putalpha(alpha);out=ImageOps.expand(out.crop(alpha.getbbox()),border=24,fill=(0,0,0,0));out.save(ROOT/f'assets/cutouts/{a.asset}.png');print(a.asset,out.size)
