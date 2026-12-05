# Turn the supplied product photo into a web asset for the 2am cover:
#   1. flood-fill the white studio background away from the borders (the light keypad keys are
#      enclosed by the dark shell, so they survive - a plain brightness threshold would eat them),
#   2. feather the resulting edge so it does not alias against the dark cover,
#   3. crop to the device, resize for the web,
#   4. measure the LCD rectangle (the green region) so the message overlay can be positioned on it
#      exactly, and sample its colour so the overlay matches the glass.
from PIL import Image, ImageFilter
from collections import deque
import json, os

SRC = r'C:\Users\samir\Downloads\Nokia.jpg'
OUT_DIR = r'd:\Automation\IntelliOps\files\intelliops-phase1\public\2am'
os.makedirs(OUT_DIR, exist_ok=True)

im = Image.open(SRC).convert('RGB')
w, h = im.size
px = im.load()
print(f'source {w}x{h}')

# ---- 1. flood fill the background from every border pixel -----------------------------------
BG_MIN = 232            # a background pixel is near-white...
BG_SPREAD = 14          # ...and close to neutral
bg = bytearray(w * h)   # 1 = background
q = deque()

def is_bgish(x, y):
    r, g, b = px[x, y]
    return min(r, g, b) >= BG_MIN and (max(r, g, b) - min(r, g, b)) <= BG_SPREAD

for x in range(w):
    for y in (0, h - 1):
        if not bg[y * w + x] and is_bgish(x, y):
            bg[y * w + x] = 1; q.append((x, y))
for y in range(h):
    for x in (0, w - 1):
        if not bg[y * w + x] and is_bgish(x, y):
            bg[y * w + x] = 1; q.append((x, y))

while q:
    x, y = q.popleft()
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nx, ny = x + dx, y + dy
        if 0 <= nx < w and 0 <= ny < h and not bg[ny * w + nx] and is_bgish(nx, ny):
            bg[ny * w + nx] = 1
            q.append((nx, ny))

removed = sum(bg)
print(f'background pixels removed: {removed} ({100.0*removed/(w*h):.1f}%)')

# ---- 2. alpha mask, feathered so the cut edge is smooth --------------------------------------
alpha = Image.frombytes('L', (w, h), bytes(255 if not b else 0 for b in bg))
alpha = alpha.filter(ImageFilter.GaussianBlur(0.8))
rgba = im.convert('RGBA')
rgba.putalpha(alpha)

# ---- 3. crop to the device, then resize ------------------------------------------------------
box = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
rgba = rgba.crop(box)
cw, ch = rgba.size
print(f'cropped to {cw}x{ch} (box {box})')

TARGET_W = 460                      # ~2x the on-page width, for retina
scale = TARGET_W / cw
out = rgba.resize((TARGET_W, round(ch * scale)), Image.LANCZOS)
ow, oh = out.size

# ---- 4. find the LCD (green) region inside the cropped device, and sample its colour ----------
small = rgba.convert('RGB')
sp = small.load()
xs, ys, samples = [], [], []
for y in range(0, ch, 3):
    for x in range(0, cw, 3):
        r, g, b = sp[x, y]
        if g > r + 12 and g > b + 12 and 90 < g < 215:      # LCD green, not the navy shell
            xs.append(x); ys.append(y); samples.append((r, g, b))
if xs:
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    avg = tuple(round(sum(s[i] for s in samples) / len(samples)) for i in range(3))
    screen = {
        'leftPct': round(100 * x0 / cw, 2), 'topPct': round(100 * y0 / ch, 2),
        'widthPct': round(100 * (x1 - x0) / cw, 2), 'heightPct': round(100 * (y1 - y0) / ch, 2),
        'lcdRgb': '#%02x%02x%02x' % avg,
    }
else:
    screen = None
print('screen rect (% of device box):', json.dumps(screen))

out.save(os.path.join(OUT_DIR, 'handset.png'), optimize=True)
out.save(os.path.join(OUT_DIR, 'handset.webp'), quality=88, method=6)
print('png  bytes:', os.path.getsize(os.path.join(OUT_DIR, 'handset.png')))
print('webp bytes:', os.path.getsize(os.path.join(OUT_DIR, 'handset.webp')))
print('output size:', ow, 'x', oh, ' aspect', round(oh / ow, 4))
json.dump({'w': ow, 'h': oh, 'screen': screen}, open(os.path.join(OUT_DIR, 'handset.json'), 'w'), indent=2)
