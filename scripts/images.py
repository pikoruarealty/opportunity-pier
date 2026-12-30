"""usage: python images.py <supplied renders dir> <deck media dir> <hero dir> <public/img>
cabin and cafe are AI concept images, saved by hand (1672x941 and 800x450)."""
import sys
from PIL import Image
sup, deck, hero, out = sys.argv[1:]
jobs = {'office': f'{sup}/1.webp', 'corporate': f'{sup}/2.webp', 'retail': f'{sup}/4.webp',
        'perspective': f'{sup}/6.webp', 'elevation': f'{sup}/7.webp',
        'sunset': f'{hero}/embed5.webp', 'night': f'{hero}/embed7.webp', 'side': f'{deck}/image9.jpg', 'facade': f'{deck}/image4.jpg'}
for n, p in jobs.items():
    im = Image.open(p).convert('RGB')
    for w in (800, 1672 if n != 'facade' else 2600):
        w = min(w, im.width); r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) if w < im.width else im
        r.save(f'{out}/{n}-{"s" if w <= 800 else "l"}.webp', quality=82, method=6)
    print(n, im.size)
for n, f in {'plan-office': 'image7.png', 'plan-corporate': 'image8.png'}.items():
    im = Image.open(f'{deck}/{f}').convert('RGBA'); bg = Image.new('RGBA', im.size, 'white'); bg.alpha_composite(im)
    bg.convert('RGB').save(f'{out}/{n}.webp', lossless=True, method=6); print(n, im.size)
Image.open(f'{hero}/embed4.webp').convert('RGB').resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652)).save(f'{out}/og.jpg', quality=86)
