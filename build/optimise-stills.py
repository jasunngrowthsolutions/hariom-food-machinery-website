# Resizes the rendered PNG stills to WebP and softens the outer edge so no shadow ends in a hard line.
import glob, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image

def one(job):
    f, out = job
    r = np.clip(np.minimum(np.arange(1200), 1199 - np.arange(1200)) / 90, 0, 1); r = r * r * (3 - 2 * r)
    a = np.array(Image.open(f).convert('RGBA')).astype('float32'); a[..., 3] *= np.minimum.outer(r, r)
    im = Image.fromarray(a.astype('uint8'), 'RGBA'); n = os.path.basename(f)[:-4]
    for w in (1200, 880, 640): im.resize((w, w), Image.LANCZOS).save(f'{out}/{n}-{w}.webp', quality=80, method=4)

if __name__ == '__main__':
    with Pool(4) as p: p.map(one, [(f, sys.argv[2]) for f in glob.glob(sys.argv[1] + '/*.png')])
