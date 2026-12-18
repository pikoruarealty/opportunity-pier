"""Registers the seven supplied frames to frame 1 and separates sky from architecture.
usage: python hero_assets.py <dir with embed1..7.webp> <public/hero>"""
import sys, cv2, json, numpy as np
from sklearn.ensemble import ExtraTreesClassifier
src, out = sys.argv[1], sys.argv[2]
W, H = 1672, 941
F = [cv2.imread(f'{src}/embed{i}.webp') for i in range(1, 8)]

def gray(i):
    g = cv2.cvtColor(i, cv2.COLOR_BGR2GRAY)
    g = cv2.createCLAHE(3, (12, 12)).apply(g).astype(np.float32)
    gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)
    return cv2.GaussianBlur(cv2.magnitude(gx, gy), (0, 0), 1.2)

facade = np.zeros((H, W), np.uint8)
cv2.fillPoly(facade, [np.array([[262, 385], [1262, 40], [1440, 135], [1440, 735], [262, 735]])], 255)
ref = gray(F[0])
for k in range(1, 7):
    M = np.eye(3, dtype=np.float32)
    # frame 7 is closest in lighting to 6, so chain through the already registered neighbour
    tgt = ref if k < 5 else gray(F[k - 1])
    cc, M = cv2.findTransformECC(tgt, gray(F[k]), M, cv2.MOTION_HOMOGRAPHY, (3, 200, 1e-6), facade, 5)
    pts = np.float32([[[262, 385]], [[1262, 40]], [[1440, 735]], [[262, 735]]])
    d = cv2.perspectiveTransform(pts, M) - pts
    print('frame', k + 1, 'cc %.3f' % cc, 'corner drift px', np.round(d.reshape(-1, 2), 2).tolist())
    F[k] = cv2.warpPerspective(F[k], M, (W, H), flags=cv2.INTER_LANCZOS4 | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)

# sky classifier on the 21-d colour signature of each pixel through the day
feat = np.concatenate([f.astype(np.float32) / 255 for f in F], 2)
tex = np.stack([cv2.GaussianBlur(np.abs(cv2.Laplacian(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY).astype(np.float32), cv2.CV_32F)), (0, 0), 2) / 40 for f in F], 2)
X = np.concatenate([feat, tex], 2)
lab = np.full((H, W), -1, np.int8)
def poly(p, v):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(p)], 1); lab[m > 0] = v
poly([[400, 60], [1180, 5], [420, 290]], 1); poly([[1340, 8], [1665, 8], [1665, 500], [1470, 480], [1470, 130]], 1)
poly([[130, 410], [235, 395], [235, 690], [150, 690]], 1)
poly([[275, 400], [1255, 60], [1430, 150], [1430, 900], [275, 900]], 0); poly([[0, 880], [1671, 900], [1671, 940], [0, 940]], 0)
poly([[0, 0], [170, 0], [120, 70], [0, 70]], 0); poly([[0, 560], [80, 600], [60, 740], [0, 740]], 0); poly([[1600, 620], [1671, 560], [1671, 800], [1600, 800]], 0)
poly([[1462, 500], [1600, 500], [1575, 630], [1515, 655], [1462, 670]], 1)
rng = np.random.default_rng(1)
idx = np.concatenate([rng.choice(np.flatnonzero(lab == v), 30000) for v in (0, 1)])
rt = ExtraTreesClassifier(80, max_depth=16, n_jobs=-1, random_state=1)
XX = X.reshape(-1, X.shape[2])
rt.fit(XX[idx], lab.reshape(-1)[idx])
P = np.clip((rt.predict_proba(XX)[:, 1].reshape(H, W) - .35) / .3, 0, 1).astype(np.float32)
for cx, cy, cr in [(175, 650, 22), (296, 138, 34), (597, 80, 40), (1576, 532, 24), (1542, 645, 20), (1576, 98, 18), (1565, 112, 24)]:
    cv2.circle(P, (cx, cy), cr, 1.0, -1)
# the tower silhouette is straight, so it overrides the classifier
tower = np.zeros((H, W), np.uint8)
cv2.fillPoly(tower, [np.array([[266, 368], [1235, 34], [1258, 29], [1285, 37], [1446, 133], [1449, 372], [1449, 745], [266, 745]])], 1)
P[tower > 0] = 0; P[760:] = 0
P = cv2.medianBlur((P * 255).astype(np.uint8), 3)
P = cv2.erode(P, np.ones((3, 3), np.uint8))
P = cv2.GaussianBlur(P, (0, 0), 1.0)
cv2.imwrite('mask_dbg.png', P)
if len(sys.argv) > 3: sys.exit()
hard = (P > 250)

marks = [(175, 650, 'sun'), (296, 138, 'sun'), (597, 80, 'sun'), (1576, 532, 'sun'), (1542, 645, 'sun'), (1576, 98, 'moon'), (1565, 112, 'moon')]
R = [150, 150, 190, 150, 150, 30, 40]; S = 256

def fill(img, valid):
    """smooth (membrane) continuation of the sky behind whatever covers it"""
    w, h = W // 4, H // 4
    v = cv2.erode(valid.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32)
    num = cv2.GaussianBlur(img * v[..., None], (0, 0), 9); den = cv2.GaussianBlur(v, (0, 0), 9)
    soft = cv2.resize(num / np.maximum(den, 1e-5)[..., None], (w, h), interpolation=cv2.INTER_AREA)
    known = cv2.resize(den, (w, h), interpolation=cv2.INTER_AREA) > .12
    cur = None
    for lv in (16, 8, 4, 2, 1):
        sz = (max(w // lv, 4), max(h // lv, 4)); k = cv2.resize(known.astype(np.float32), sz, interpolation=cv2.INTER_AREA)
        sv = cv2.resize(soft * known[..., None], sz, interpolation=cv2.INTER_AREA) / np.maximum(k, 1e-4)[..., None]
        k = (k > .5)[..., None]
        cur = np.full_like(sv, sv[k[..., 0]].mean(0)) if cur is None else cv2.resize(cur, sz, interpolation=cv2.INTER_LINEAR)
        for _ in range(600): cur = np.where(k, sv, cv2.blur(cur, (3, 3), borderType=cv2.BORDER_REPLICATE))
    big = cv2.resize(cur, (W, H), interpolation=cv2.INTER_CUBIC)
    a = cv2.GaussianBlur(v, (0, 0), 3); a = np.clip(a * 2 - 1, 0, 1)[..., None]
    return img * a + big * (1 - a)

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); meta = []
for i, f in enumerate(F):
    img = f.astype(np.float32); x0, y0, kind = marks[i]; r = R[i]
    # centre on the real brightness peak
    d = np.hypot(xx - x0, yy - y0); lum = cv2.GaussianBlur(img.mean(2), (0, 0), 3 if kind == 'sun' else 2)
    near = (d < 30) & hard; sel = near & (lum > lum[near].max() - 6)
    x0, y0 = float(xx[sel].mean()), float(yy[sel].mean()); d = np.hypot(xx - x0, yy - y0)
    # sky without its sun: fill the disc from the surrounding sky, then keep the difference as light
    bg = fill(img, hard & (d > r))
    spr = np.zeros((S, S, 3), np.float32); half = r
    gx = (np.arange(S) + .5) / S * 2 * half - half; sx, sy = np.meshgrid(gx, gx); sd = np.hypot(sx, sy)
    if kind == 'sun':
        prof = []
        for q in range(r + 1):
            m = hard & (np.abs(d - q) < 1.0)
            prof.append(np.median((img - bg)[m], 0) if m.sum() > 6 else (prof[-1] if prof else np.zeros(3)))
        prof = cv2.GaussianBlur(np.array(prof, np.float32), (1, 9), 0)
        prof *= (1 - np.clip((np.arange(r + 1) / r - .5) / .5, 0, 1) ** 2)[:, None]
        for c in range(3): spr[..., c] = np.interp(sd, np.arange(r + 1), prof[:, c], right=0)
        light = np.stack([np.interp(d, np.arange(r + 1), prof[:, c], right=0) for c in range(3)], 2)
        core = np.clip(1 - (d - 50) / 60, 0, 1)[..., None]
        clean = (img - light) * (1 - core) + bg * core
    else:
        dif = cv2.remap(img - bg, (sx + x0).astype(np.float32), (sy + y0).astype(np.float32), cv2.INTER_CUBIC)
        spr = dif * np.clip((1 - sd / r) / .35, 0, 1)[..., None]
        k = np.clip((1 - d / r) / .35, 0, 1)[..., None]; clean = img * (1 - k) + bg * k
    plate = fill(clean, hard)
    meta.append(dict(x=round(x0, 1), y=round(y0, 1), r=r, kind=kind))
    cv2.imwrite(f'{out}/sky{i+1}.webp', cv2.resize(np.clip(plate, 0, 255).astype(np.uint8), (1254, 706), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 84])
    cv2.imwrite(f'{out}/sky{i+1}-m.webp', cv2.resize(np.clip(plate, 0, 255).astype(np.uint8), (768, 432), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80])
    cv2.imwrite(f'{out}/orb{i+1}.webp', np.clip(128 + spr / 2, 0, 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 101])
    cv2.imwrite(f'{out}/f{i+1}.webp', f, [cv2.IMWRITE_WEBP_QUALITY, 84])
    cv2.imwrite(f'{out}/f{i+1}-m.webp', cv2.resize(f, (1180, 664), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80])
cv2.imwrite(f'{out}/mask.webp', P, [cv2.IMWRITE_WEBP_QUALITY, 90])
print(json.dumps(meta))
