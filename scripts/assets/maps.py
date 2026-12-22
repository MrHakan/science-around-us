"""Maps of the Sun's family for js/sim/props/nature-sky.js, made small for the web.

  python3 scripts/assets/maps.py [name …]            writes assets/map/<name>.webp

Sources: NASA (Blue Marble, Moon kit, New Horizons; free to use), NOAA ETOPO1 heights (free to use) and
Solar System Scope (CC BY 4.0, https://www.solarsystemscope.com/textures/, itself based on NASA data).
Downloads are kept in $MAP_CACHE (default: the system's temporary folder)."""
import os, struct, sys, tempfile, urllib.request
import numpy as np
from PIL import Image, ImageFilter

Image.MAX_IMAGE_PIXELS = None
CACHE = os.environ.get('MAP_CACHE') or os.path.join(tempfile.gettempdir(), 'map-sources')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'map')
NASA, SSS = 'https://assets.science.nasa.gov/content/dam/science/', 'https://www.solarsystemscope.com/textures/download/'
SOURCES = {
    'blue-marble.jpg': NASA + 'esd/eo/images/bmng/bmng-topography-bathymetry/july/world.topo.bathy.200407.3x5400x2700.jpg',
    'moon.jpg': NASA + 'cds/svs/a000000/a004700/a004720/lroc_color_2k.jpg', 'moon-height.tif': NASA + 'cds/svs/a000000/a004700/a004720/ldem_4_uint.tif',
    'pluto.jpg': 'https://images-assets.nasa.gov/image/PIA11707/PIA11707~orig.jpg',
    'etopo.nc': 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.nc?altitude%5B(-90):10:(90)%5D%5B(-180):10:(180)%5D',
    **{f'{n}.jpg': f'{SSS}2k_{n}.jpg' for n in ('mercury', 'venus_atmosphere', 'venus_surface', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'earth_clouds')}, 'ring.png': SSS + '2k_saturn_ring_alpha.png',
}


def get(name):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, name)
    if not os.path.exists(path):
        req = urllib.request.Request(SOURCES[name], headers={'User-Agent': 'curl/8'})
        with urllib.request.urlopen(req, timeout=120) as r, open(path + '.part', 'wb') as f:
            f.write(r.read())
        os.rename(path + '.part', path)
    return path


def picture(name, size=(1024, 512)):
    return np.asarray(Image.open(get(name)).convert('RGB').resize(size, Image.LANCZOS), dtype=np.float32) / 255


def save(name, a, quality=72, limit=None):
    img = Image.fromarray((np.clip(a, 0, 1) * 255).round().astype(np.uint8))
    path = os.path.join(OUT, f'{name}.webp')
    while True:
        img.save(path, quality=quality, method=6)
        if not limit or os.path.getsize(path) <= limit * 1024 or quality < 30:
            break
        quality -= 4
    print(f'{name:14} {img.size[0]} × {img.size[1]}  {os.path.getsize(path) / 1024:6.1f} kB  (quality {quality})')


def tone(a, saturation=1.0, gamma=1.0, tint=(1, 1, 1)):
    grey = a @ np.array([0.3, 0.59, 0.11], dtype=np.float32)
    return np.clip((grey[..., None] + (a - grey[..., None]) * saturation) * np.array(tint, dtype=np.float32), 0, 1) ** gamma


def heights():
    """ETOPO1 on a grid of ten arc minutes: metres, north on top, from 180° W."""
    b = open(get('etopo.nc'), 'rb').read()  # classic NetCDF: a short list of variables, big-endian
    at, n = 8, lambda p: struct.unpack('>i', b[p:p + 4])[0]
    name = lambda p: (b[p + 4:p + 4 + n(p)].decode(), p + 4 + (n(p) + 3) // 4 * 4)
    width = {1: 1, 2: 1, 3: 2, 4: 4, 5: 4, 6: 8}

    def skip_attributes(p):
        count = n(p + 4); p += 8
        for _ in range(count):
            _, p = name(p); kind, k = n(p), n(p + 4); p += 8 + (k * width[kind] + 3) // 4 * 4
        return p
    dims, count = [], n(at + 4); at += 8
    for _ in range(count):
        d, at = name(at); dims.append(n(at)); at += 4
    at = skip_attributes(at); count = n(at + 4); at += 8
    for _ in range(count):
        v, at = name(at); ids = [n(at + 4 + 4 * i) for i in range(n(at))]; at = skip_attributes(at + 4 + 4 * len(ids)); kind = n(at); wide = b[4 - 1] == 2; start = struct.unpack('>q', b[at + 8:at + 16])[0] if wide else n(at + 8); at += 16 if wide else 12
        if v == 'altitude':
            shape = [dims[i] for i in ids]
            grid = np.frombuffer(b, {3: '>i2', 4: '>i4', 5: '>f4', 6: '>f8'}[kind], shape[0] * shape[1], start).reshape(shape).astype(np.float32)
            return grid[::-1]
    raise ValueError('no altitude')


def relief():
    """Heights and depths in one grey picture: 146 … 255 is land, 110 … 0 sea, square root of the height."""
    h = np.asarray(Image.fromarray(heights()).resize((2048, 1024), Image.LANCZOS))
    land = 146 + 109 * np.sqrt(np.clip(h, 0, 6500) / 6500); sea = 110 - 110 * np.sqrt(np.clip(-h, 0, 7000) / 7000)
    save('earth-relief', np.where(h > 0, land, sea) / 255, 62)


def moon_relief():
    h = np.asarray(Image.open(get('moon-height.tif')), dtype=np.float32)
    h = np.asarray(Image.fromarray(h).resize((1024, 512), Image.LANCZOS)); lo, hi = np.percentile(h, [0.2, 99.8])
    save('moon-relief', (h - lo) / (hi - lo), 66)


def pluto():
    a = picture('pluto.jpg', (1024, 512)); seen = a.sum(-1) > 0.12
    edge = np.array([np.nonzero(seen[:, x])[0].max(initial=300) for x in range(1024)]) - 4  # last row that New Horizons saw
    wrap = np.concatenate([edge, edge, edge]); edge = np.convolve(wrap, np.ones(9) / 9, 'same')[1024:2048].astype(int)
    plain = a[300:340][seen[300:340]].mean(0) * 0.9
    for x in range(1024):
        y = np.arange(512); k = np.clip((y - edge[x] + 26) / 26, 0, 1)[:, None]
        a[:, x] = np.where((y >= edge[x])[:, None], plain, a[:, x] * (1 - k) + plain * k)
    soft = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)), dtype=np.float32) / 255
    deep = np.clip((np.arange(512)[:, None] - edge[None, :] + 20) / 30, 0, 1)[..., None]
    save('pluto', tone(a * (1 - deep) + soft * deep, 0.9, 0.85))


def ring():
    """Saturn's rings from the inside to the outside: colour and, in the alpha channel, how dense they are."""
    a = np.asarray(Image.open(get('ring.png')).convert('RGBA'), dtype=np.float32)[60:66].mean(0)
    a[:, :3] = np.minimum(a[:, :3], 235) * (0.42 + 0.58 * a[:, 3:] / 255)  # the thin inner ring is dark, not white
    a = np.asarray(Image.fromarray(a.round().astype(np.uint8)[None]).resize((1024, 1), Image.BOX))
    a = np.repeat(a, 4, 0); path = os.path.join(OUT, 'saturn-ring.webp')
    Image.fromarray(a, 'RGBA').save(path, lossless=True, method=6, exact=True)
    print(f'saturn-ring    1024 × 4  {os.path.getsize(path) / 1024:6.1f} kB')


MAPS = {
    'earth': lambda: save('earth', tone(picture('blue-marble.jpg', (2048, 1024)), 1.05, 0.82), 74, 250),
    'earth-relief': relief, 'earth-clouds': lambda: save('earth-clouds', picture('earth_clouds.jpg')[..., 0], 55),
    'moon': lambda: save('moon', tone(picture('moon.jpg', (2048, 1024)), 0.8, 1.3), 74, 250), 'moon-relief': moon_relief,
    'mercury': lambda: save('mercury', tone(picture('mercury.jpg'), 1, 0.95, (1.03, 1, 0.95))),
    'venus': lambda: save('venus', tone(picture('venus_atmosphere.jpg'), 0.75, 0.85)), 'venus-surface': lambda: save('venus-surface', tone(picture('venus_surface.jpg'), 0.85)),
    'mars': lambda: save('mars', tone(picture('mars.jpg'), 0.62, 0.82, (0.97, 0.94, 0.9))),  # the source is redder than the eye would see
    'jupiter': lambda: save('jupiter', tone(picture('jupiter.jpg'), 1.05, 0.95, (1.03, 1, 0.95))), 'saturn': lambda: save('saturn', tone(picture('saturn.jpg'), 0.95, 0.95)), 'saturn-ring': ring,
    'uranus': lambda: save('uranus', tone(picture('uranus.jpg'), 0.95, 1.25)),
    # The deep blue of old Voyager pictures was turned up; the real Neptune is only a little bluer than Uranus (Irwin et al. 2024).
    'neptune': lambda: save('neptune', tone(picture('neptune.jpg'), 0.62, 0.62, (0.72, 1, 1))),
    'pluto': pluto,
}
os.makedirs(OUT, exist_ok=True)
for one in sys.argv[1:] or MAPS:
    MAPS[one]()
