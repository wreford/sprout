"""Build the separate map sprite pack from the reviewed transparent card atlas."""
import json
from pathlib import Path
from PIL import Image, ImageFilter

root = Path(__file__).parent
art = root / "art"
size, source_size, columns, rows = 192, 320, 4, 3
source = Image.open(art / "arms-expansion-v133.webp").convert("RGBA")
assert source.size == (columns * source_size, rows * source_size)
sheet = Image.new("RGBA", (columns * size, rows * size))
bounds = {}
for i in range(columns * rows):
    x, y = i % columns, i // columns
    cell = source.crop((x * source_size, y * source_size,
                        (x + 1) * source_size, (y + 1) * source_size))
    cell = cell.resize((size, size), Image.Resampling.LANCZOS)
    alpha = cell.getchannel("A")
    box = alpha.point(lambda value: 255 if value >= 100 else 0).getbbox()
    assert box and box[2] > box[0] and box[3] > box[1]
    assert box[0] > 2 and box[1] > 2 and box[2] < size - 2 and box[3] < size - 2
    outline = Image.new("RGBA", cell.size, (7, 20, 28, 0))
    outline.putalpha(alpha.filter(ImageFilter.MaxFilter(5)))
    outline.alpha_composite(cell)
    sheet.alpha_composite(outline, (x * size, y * size))
    bounds[40 + i] = dict(i=i, x=box[0], y=box[1],
                          w=box[2]-box[0], h=box[3]-box[1])
sheet.save(art / "map-arms-expansion-v133.webp", quality=90, method=6)
(root / "map-expansion-art.js").write_text(
    "// Twelve reviewed sprites packed in a separate lazy-loaded sheet.\n"
    "export const MAP_EXPANSION_ART=" + json.dumps(bounds, separators=(",", ":")) + ";\n")
