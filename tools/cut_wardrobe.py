"""art_raw/wardrobe/* -> public/art/w_*.png. Boxes are on a 1344x756 sheet."""
import pathlib, numpy as np
from PIL import Image
from scipy import ndimage
R = pathlib.Path(__file__).resolve().parent.parent
def cut(src, name, box=None):
    im = Image.open(R/'art_raw/wardrobe'/src).convert('RGBA')
    if box:
        k = im.width/1344; im = im.crop([round(v*k) for v in box])
    a = np.array(im).astype(float); r,g,b = a[...,0],a[...,1],a[...,2]
    key = np.minimum(r,b)-g
    a[...,3] *= np.clip((110-key)/60,0,1)
    s = np.clip(key,0,None); a[...,0]-=s; a[...,2]-=s
    a = np.clip(a,0,255).astype(np.uint8)
    lab,n = ndimage.label(a[...,3]>40); size = np.bincount(lab.ravel()); size[0]=0
    a[...,3] *= ndimage.binary_dilation(np.isin(lab, np.nonzero(size>size.max()*.3)[0]), iterations=2)
    p = Image.fromarray(a)
    if box: p = p.crop(p.getbbox())   # dolls keep the full frame so poses line up
    p.save(R/'public/art'/f'w_{name}.png', optimize=True)
for f,n in [('doll_her','her'),('him','him'),('smiling_him','him2')]: cut(f+'.png', n)
for n,b in dict(coatk=(52,68,348,476),coatr=(360,68,657,486),scarf=(678,54,844,272),cap=(912,54,1046,204),skirt=(1088,56,1308,500),sweater=(858,234,1104,474),jeans=(668,288,872,708),top=(868,486,1102,712),boot1=(138,504,274,712),boot2=(428,554,580,712),gold=(1194,536,1292,606),silver=(1138,616,1242,690)).items(): cut('her_sheet.png','h_'+n,b)
M = dict(coat=(30,180,245,500),jacket=(252,180,458,422),scarf=(464,184,594,364),cap=(618,166,720,264),jeansk=(596,286,748,590),jeansb=(750,286,900,590),red=(903,190,1108,420),blue=(1110,190,1318,420),boots=(928,472,1084,590),sneak=(1136,500,1288,592))
for n,b in M.items(): cut('him_clothes.png','m_'+n,b)
for n,b in dict(coat=(10,158,245,500),jacket=(228,163,458,422),red=(878,160,1099,420),blue=(1086,160,1312,420)).items(): cut('him_smiling_clothes.png','m2_'+n,b)
for n,b in dict(sit=(40,190,410,610),up=(425,145,870,560),down=(845,255,1300,600)).items(): cut('robin.png','robin_'+n,b)
