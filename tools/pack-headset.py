"""Package Blender RGBA renders as static WebP posters and four-angle atlases.

python tools/pack-headset.py /tmp/atsoc-frames /tmp/atsoc-poster/00.png public/immersive
"""
from pathlib import Path
import argparse
from PIL import Image, ImageOps

parser = argparse.ArgumentParser()
parser.add_argument("frames", type=Path)
parser.add_argument("poster", type=Path)
parser.add_argument("out", type=Path)
parser.add_argument("--near", type=Path, help="The 48 matching renders from --depth-mask.")
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)
angles = sorted(args.frames.glob("*.png"))
if len(angles) != 48:
    raise ValueError("Render all 48 poses before packaging the atlases.")

def prepared(path, size):
    with Image.open(path) as source:
        source = source.convert("RGBA")
        alpha = source.getchannel("A")
        bounds = alpha.point(lambda a: 255 if a > 4 else 0).getbbox()
        if bounds is None or min(bounds[0],bounds[1],source.width-bounds[2],source.height-bounds[3]) < 2:
            raise ValueError(f"Product touches the safe margin: {path}")
        # Keep a uniform transparent gutter even at the most oblique microphone angle.
        padded = ImageOps.expand(source, border=round(source.width*.035), fill=(0,0,0,0))
        return padded.resize((size, size), Image.Resampling.LANCZOS)

for label, size in [("headset",1200),("headset-mobile",600)]:
    prepared(args.poster,size).save(args.out/f"{label}.webp",quality=88,method=5)

# A single small texture supplies every angle while the detailed sheets arrive.
tile = 224
overview = Image.new("RGBA", (8*tile, 6*tile))
for i, pose in enumerate(angles):
    overview.paste(prepared(pose, tile), ((i % 8)*tile, (i // 8)*tile))
overview.save(args.out/"rotation.webp", quality=76, method=6)

for variant, size, quality in [("wide",704,82),("compact",448,78)]:
    folder=args.out/variant
    folder.mkdir(exist_ok=True)
    for group in range(0,len(angles),4):
        atlas=Image.new("RGBA",(2*size,2*size))
        for tile,path in enumerate(angles[group:group+4]):
            pose=prepared(path,size)
            atlas.paste(pose,((tile%2)*size,(tile//2)*size))
        atlas.save(folder/f"{group//4:02}.webp",quality=quality,method=5)

if args.near:
    tiles = 256
    matte = Image.new("RGBA", (8*tiles, 6*tiles), (255,255,255,0))
    for i, pose in enumerate(angles):
        alpha = prepared(args.near / pose.name, tiles).getchannel("A")
        matte.paste((255,255,255,255), ((i%8)*tiles, (i//8)*tiles, (i%8+1)*tiles, (i//8+1)*tiles), alpha)
    matte.save(args.out/"near-depth.webp", lossless=True, method=6)
