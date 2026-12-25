# Resizes the rendered PNG stills to WebP and softens the outer edge so no shadow ends in a hard line.
import glob, os, sys
import numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
r = np.clip(np.minimum(np.arange(1200), 1199 - np.arange(1200)) / 90, 0, 1); r = r * r * (3 - 2 * r); mask = np.minimum.outer(r, r)
for f in glob.glob(src + '/*.png'):
    a = np.array(Image.open(f).convert('RGBA')).astype(float); a[..., 3] *= mask
    im = Image.fromarray(a.astype('uint8'), 'RGBA'); n = os.path.basename(f)[:-4]
    for w in (1200, 880, 640): im.resize((w, w), Image.LANCZOS).save(f'{out}/{n}-{w}.webp', quality=80, method=6)
