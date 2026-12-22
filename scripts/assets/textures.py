"""Material textures for the 3D models, made from Poly Haven scans (CC0, https://polyhaven.com).

  python3 scripts/assets/textures.py            writes assets/tex/<name>.webp

Each file is one grey picture of four 512 × 512 tiles, stacked: brightness relative to the average
colour (the model's palette gives the colour), slope to the right, slope upwards, roughness. Grey
pictures avoid the colour smearing of WebP, which would spoil the slopes. js/sim/surfaces.js puts
them together again."""
import io, os, sys, urllib.request
import numpy as np
from PIL import Image, ImageFilter

SIZE = 512
SOURCES = {  # our name: (Poly Haven asset, contrast of the brightness, quarter turns so that any grain runs upwards)
    'wood': ('oak_veneer_01', 1.3, 0), 'planks': ('wood_floor', 1.2, 0), 'darkwood': ('dark_wood', 0.9, 1), 'bark': ('bark_brown_02', 0.9, 0),
    'plaster': ('white_plaster_02', 1.2, 0), 'concrete': ('concrete_floor_01', 0.7, 0), 'stone': ('sandstone_cracks', 1.3, 0), 'rock': ('rock_face_03', 0.9, 0),
    'sand': ('sand_01', 1.1, 0), 'soil': ('brown_mud_dry', 0.8, 0), 'grass': ('leafy_grass', 0.9, 0), 'fabric': ('poly_wool_herringbone', 1.0, 0),
    'bricks': ('red_brick', 1.1, 0), 'tiles': ('roof_09', 0.8, 0), 'snow': ('snow_02', 0.8, 0), 'skin': ('leather_white', 0.8, 0),
}
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, '..', '..', 'assets', 'tex')


def get(asset, kind):
    url = f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{asset}/{asset}_{kind}_1k.jpg'
    req = urllib.request.Request(url, headers={'User-Agent': 'curl/8'})
    return Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=60).read()))


def main(names):
    os.makedirs(out, exist_ok=True)
    for name in names or SOURCES:
        asset, contrast, turn = SOURCES[name]
        diff = np.asarray(get(asset, 'diff').convert('L').resize((SIZE, SIZE), Image.LANCZOS), dtype=np.float32) + 4
        # Divide by a wide blur (wrapped round): only the detail stays, no light and dark areas that would show the repeat.
        tiled = np.tile(diff, (3, 3))
        blur = np.asarray(Image.fromarray(np.clip(tiled, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(90)), dtype=np.float32)[SIZE:2 * SIZE, SIZE:2 * SIZE] + 1
        light = np.clip(0.5 * (diff / blur) ** contrast, 0, 1)
        nor = np.asarray(get(asset, 'nor_gl').convert('RGB').resize((SIZE, SIZE), Image.LANCZOS), dtype=np.float32) / 255
        nx, ny = nor[..., 0], nor[..., 1]
        if turn:  # the slopes turn with the picture
            light, nx, ny = (np.rot90(light), 1 - np.rot90(ny), np.rot90(nx))
        rough = np.asarray(get(asset, 'rough').convert('L').resize((SIZE, SIZE), Image.LANCZOS), dtype=np.float32) / 255
        rough = np.rot90(rough, turn)
        stack = (np.concatenate([light, nx, ny, rough]) * 255).round().astype(np.uint8)
        path = os.path.join(out, f'{name}.webp')
        Image.fromarray(stack).save(path, quality=55, method=6)
        print(f'{name:9} {asset:24} {os.path.getsize(path) // 1024} kB')


main(sys.argv[1:])
