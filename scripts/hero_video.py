"""Bakes the 5 second hero films from the time-lapse frames.
usage: python hero_video.py <dir with d001..d150.webp> <public/video> [wide phone tablet]
The frames are in git history: public/seq before 30 December 2026.
wide: the frame itself. phone and tablet: the tower at the bottom, its own sky continued upwards."""
import subprocess, sys
import numpy as np
from PIL import Image
src, out = sys.argv[1:3]
N, FPS = 150, 30

def encode(name, w, h, frames, crf):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-',
        '-an', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'veryslow', '-crf', str(crf), '-pix_fmt', 'yuv420p',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv',
        '-movflags', '+faststart', f'{out}/hero-{name}.mp4'], stdin=subprocess.PIPE)
    for i, im in enumerate(frames):
        p.stdin.write(im.tobytes())
        if i == 0: im.save(f'{out}/hero-{name}-first.webp', quality=80, method=6)
        if i == N - 1: im.save(f'{out}/hero-{name}-last.webp', quality=82, method=6)
    p.stdin.close()
    if p.wait(): sys.exit(1)

def tall(w, h, share):
    for i in range(1, N + 1):
        im = Image.open(f'{src}/d{i:03}.webp').convert('RGB')
        s = max(w / im.width, share * h / im.height)
        iw, ih = round(im.width * s), round(im.height * s)
        x = int(min(max(iw * .54 - w / 2, 0), iw - w)); y = h - ih
        big = im.resize((iw, ih), Image.LANCZOS).crop((x, 0, x + w, ih))
        fade = round(ih * .24)
        # Two samples only: more of them turn single clouds into vertical stripes. Slightly deeper towards the zenith.
        l, r = np.asarray(im.crop((0, 0, im.width, round(im.height * .06))).resize((2, 1), Image.BOX), np.float32)[0]
        t = np.linspace(0, 1, w)[None, :, None]; t = t * t * (3 - 2 * t)
        page = np.repeat(l * (1 - t) + r * t, h, 0) * np.linspace(.82, 1, h)[:, None, None].clip(0, 1)
        page[y:] = page[y:y + 1] if y < h else page[y:]
        page = page.astype(np.float32)
        a = np.ones((ih, 1, 1), np.float32); t = np.linspace(0, 1, fade); a[:fade, 0, 0] = t * t * (3 - 2 * t)
        page[y:] = page[y:] * (1 - a) + np.asarray(big, np.float32) * a
        yield Image.fromarray(np.clip(page + .5, 0, 255).astype(np.uint8))

only = sys.argv[3:] or ['wide', 'phone', 'tablet']
if 'wide' in only: encode('wide', 1280, 720, (Image.open(f'{src}/d{i:03}.webp').convert('RGB') for i in range(1, N + 1)), 21)
if 'phone' in only: encode('phone', 720, 1560, tall(720, 1560, .56), 23)
if 'tablet' in only: encode('tablet', 960, 1280, tall(960, 1280, .56), 23)
