# Shrink a GLB for the web by resizing its embedded texture images (the
# geometry is left exactly as it is). Used for the illustrated 3D models
# (12/13/2026), whose Higgsfield output carries 2048+ pixel PNG textures.
# usage: python scripts/shrink-glb.py IN.glb OUT.glb [max_px]

import io
import json
import struct
import sys

from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
max_px = int(sys.argv[3]) if len(sys.argv) > 3 else 1024

data = open(src, "rb").read()
json_len = struct.unpack_from("<I", data, 12)[0]
gltf = json.loads(data[20 : 20 + json_len])
bin_start = 20 + json_len + 8
bin_chunk = data[bin_start : bin_start + struct.unpack_from("<I", data, 20 + json_len)[0]]

# New bytes for every image's buffer view.
replace = {}
for im in gltf["images"]:
    bv = gltf["bufferViews"][im["bufferView"]]
    raw = bin_chunk[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
    pic = Image.open(io.BytesIO(raw)).convert("RGB")
    pic.thumbnail((max_px, max_px), Image.LANCZOS)
    out = io.BytesIO()
    pic.save(out, "JPEG", quality=88, optimize=True)
    replace[im["bufferView"]] = out.getvalue()
    im["mimeType"] = "image/jpeg"

# Rebuild the binary chunk with every buffer view 4-byte aligned.
blob = bytearray()
for i, bv in enumerate(gltf["bufferViews"]):
    chunk = replace.get(i) or bin_chunk[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
    while len(blob) % 4:
        blob.append(0)
    bv["byteOffset"] = len(blob)
    bv["byteLength"] = len(chunk)
    blob += chunk
while len(blob) % 4:
    blob.append(0)
gltf["buffers"][0]["byteLength"] = len(blob)

js = json.dumps(gltf, separators=(",", ":")).encode()
js += b" " * ((4 - len(js) % 4) % 4)
total = 12 + 8 + len(js) + 8 + len(blob)
with open(dst, "wb") as f:
    f.write(struct.pack("<III", 0x46546C67, 2, total))
    f.write(struct.pack("<II", len(js), 0x4E4F534A) + js)
    f.write(struct.pack("<II", len(blob), 0x004E4942) + bytes(blob))
print(f"{src}: {len(data) / 1e6:.1f} MB -> {dst}: {total / 1e6:.1f} MB")
