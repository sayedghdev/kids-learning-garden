from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).parent
source = root / 'pictures' / 'movement-3d'
output = root / 'pictures' / 'movement-3d-zoom'
review = root / 'pictures' / 'movement-review'
output.mkdir(exist_ok=True)
review.mkdir(exist_ok=True)

def content_crop(image):
    rgb = image.convert('RGB')
    pixels = rgb.load()
    width, height = rgb.size
    mask = [[max(255 - pixels[x, y][c] for c in range(3)) > 24 for x in range(width)] for y in range(height)]

    # Ignore thin sheet separators that run almost all the way across a cell.
    broad_rows = {y for y in range(height) if sum(max(255-pixels[x, y][c] for c in range(3)) > 4 for x in range(width)) > width * 0.85}
    active_cols = [x for x in range(width) if sum(mask[y][x] for y in range(height)) > height * 0.68]
    broad_cols = set()
    if active_cols:
        run = [active_cols[0]]
        for x in active_cols[1:]:
            if x == run[-1] + 1:
                run.append(x)
            else:
                if len(run) <= 3:
                    broad_cols.update(run)
                run = [x]
        if len(run) <= 3:
            broad_cols.update(run)
    points = [(x, y) for y, row in enumerate(mask) if y not in broad_rows for x, on in enumerate(row) if on and x not in broad_cols]
    if not points:
        raise ValueError('No character pixels found')
    left = min(x for x, _ in points)
    right = max(x for x, _ in points) + 1
    top = min(y for _, y in points)
    bottom = max(y for _, y in points) + 1
    pad_x = max(5, round((right - left) * 0.045))
    pad_y = max(5, round((bottom - top) * 0.035))
    return rgb.crop((max(0, left-pad_x), max(0, top-pad_y), min(width, right+pad_x), min(height, bottom+pad_y)))

for gender in ('girl', 'boy'):
    thumbs = []
    for index in range(1, 23):
        filename = f'{gender}-{index:02}.png'
        image = Image.open(source / filename)
        cropped = content_crop(image)
        cropped.save(output / filename, optimize=True)
        thumb = Image.new('RGB', (240, 220), 'white')
        view = cropped.copy()
        view.thumbnail((220, 185), Image.Resampling.LANCZOS)
        thumb.paste(view, ((240-view.width)//2, (185-view.height)//2))
        ImageDraw.Draw(thumb).text((112, 194), str(index), fill='black')
        thumbs.append(thumb)
    sheet = Image.new('RGB', (480, 220 * 11), '#e2e7ec')
    for i, thumb in enumerate(thumbs):
        sheet.paste(thumb, ((i % 2) * 240, (i // 2) * 220))
    sheet.save(review / f'{gender}-3d-zoom-cropped.png', optimize=True)
print('Cropped 22 3D movement frames per character to the visible character bounds.')
