"""Generate the original text badges used by the Discord app.

Run from the repository root with Python, Pillow, and DejaVu Sans Bold installed.
Pass the font path as the first argument if it is installed elsewhere.
"""

import base64
from io import BytesIO
import json
from pathlib import Path
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont, ImageColor


COLORS = {
    "🟥": "#C42D38", "🟦": "#2E60B6", "🟨": "#FFD336",
    "🟩": "#208644", "🟪": "#863BA8", "🟧": "#E77819",
    "🟫": "#B7793A", "⬜": "#ECEEF2", "⬛": "#242934",
}
EDITION_COLORS = {
    "red": "#DA3914", "blue": "#2E50D8", "ruby": "#BC2034",
    "sapphire": "#3554A0", "emerald": "#008B49", "gold": "#DAA520",
    "silver": "#C0C0C0", "crystal": "#4FD9FF", "firered": "#F15C01",
    "leafgreen": "#9FDC00", "diamond": "#93C5EF", "pearl": "#DF8CB7",
    "platinum": "#A3A392", "heartgold": "#E8B502", "soulsilver": "#AAB9CF",
    "x": "#00578D", "y": "#DF164D", "omega-ruby": "#A5291D",
    "alpha-sapphire": "#1D628E", "sun": "#F38C2F", "moon": "#4E91B5",
    "ultra-sun": "#C44920", "ultra-moon": "#2765A4",
    "sword": "#0294C8", "shield": "#C40060", "brilliant-diamond": "#47BDDF",
    "shining-pearl": "#DD819E", "legends-arceus": "#345574", "scarlet": "#DA342C",
    "violet": "#8433B4", "legends-za": "#29B34B", "mega-dimension": "#B876D2",
    "stadium": "#000000", "stadium-2": "#000000",
    "pokopia-cover": "#C2E564", "masters-ex-cover": "#FFB5AF", "anime-cover": "#FFD644",
}


def contrast_color(color):
    channels = (channel / 255 for channel in ImageColor.getrgb(color))
    linear = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in channels]
    luminance = sum(value * weight for value, weight in zip(linear, (0.2126, 0.7152, 0.0722)))
    return "#141A21" if luminance >= 0.21 else "#FFFFFF"


def png_bytes(image):
    buffer = BytesIO()
    image.save(buffer, format="PNG", optimize=True)
    return base64.b64encode(buffer.getvalue()).decode("ascii")


def draw_cover_background(image, game, color):
    size = image.width
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, size - 1, size - 1), fill=color)
    if game == "pokopia-cover":
        tile = size // 4
        for row in range(4):
            for column in range(row % 2, 4, 2):
                left, top = column * tile, row * tile
                draw.rectangle((left, top, left + tile - 1, top + tile - 1), fill="#E3F386")
    elif game == "masters-ex-cover":
        colors = [ImageColor.getrgb(stop) for stop in
                  (color, "#F9D998", "#D7EEA1", "#9CF0E9", "#C0C8FC", "#F3AED3")]
        diagonal = 2 * (size - 1)
        for distance in range(diagonal + 1):
            position = distance * (len(colors) - 1) / diagonal
            index = min(int(position), len(colors) - 2)
            start, end = colors[index:index + 2]
            fill = tuple(round(a + (b - a) * (position - index)) for a, b in zip(start, end))
            draw.line((0, distance, distance, 0), fill=fill)
    else:
        draw.rectangle((0, 0, size - 1, 20), fill="#11B4E5")
        draw.rectangle((0, size - 23, size - 1, size - 1), fill="#E72D87")
    mask = Image.new("L", (size, size))
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=14, fill=255)
    image.putalpha(mask)


def render(game, label, color, font_path):
    size = 128
    image = Image.new("RGBA", (size, size))
    draw = ImageDraw.Draw(image)
    if game in ("pokopia-cover", "masters-ex-cover", "anime-cover"):
        draw_cover_background(image, game, color)
    else:
        draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=14, fill=color)
    text = label.replace(" ", "\n").replace("-JP", "\nJP")
    font_size = 88 if "\n" not in text else 53
    while True:
        font = ImageFont.truetype(font_path, font_size)
        left, top, right, bottom = draw.multiline_textbbox((0, 0), text, font=font, spacing=1)
        if right - left <= 114 and bottom - top <= 111:
            break
        font_size -= 1
    origin = ((size - right - left) / 2, (size - bottom - top) / 2)
    draw.multiline_text(origin, text, font=font, fill=contrast_color(color), spacing=1, align="center")
    return png_bytes(image)


def render_bundle(editions, badges, font_path):
    size = 128
    image = Image.new("RGBA", (size, size))
    mask = Image.new("L", (size, size))
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=14, fill=255)
    draw = ImageDraw.Draw(image)
    count = len(editions)
    for index, edition in enumerate(editions):
        label, square = badges[edition]
        label = label.removesuffix("-JP")
        color = EDITION_COLORS.get(edition, COLORS[square])
        start, end = index * size // count, (index + 1) * size // count
        left, top, right, bottom = (0, start, size, end) if count == 2 else (start, 0, end, size)
        draw.rectangle((left, top, right - 1, bottom - 1), fill=color)
        font_size = 64
        while True:
            font = ImageFont.truetype(font_path, font_size)
            x1, y1, x2, y2 = draw.textbbox((0, 0), label, font=font)
            if x2 - x1 <= right - left - 6 and y2 - y1 <= bottom - top - 10:
                break
            font_size -= 1
        origin = ((left + right - x1 - x2) / 2, (top + bottom - y1 - y2) / 2)
        draw.text(origin, label, font=font, fill=contrast_color(color))
    image.putalpha(mask)
    return png_bytes(image)


if __name__ == "__main__":
    font = sys.argv[1] if len(sys.argv) > 1 else "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    badges, bundles = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        "import {editionBadges} from './src/discord-game-tags.js'; "
        "import {mapGameBundles} from './src/map-game-bundles.js'; "
        "console.log(JSON.stringify([editionBadges, mapGameBundles]));",
    ]))
    images = {game: render(game, label, EDITION_COLORS.get(game, COLORS[square]), font)
              for game, (label, square) in badges.items()}
    images.update({bundle["id"]: render_bundle(bundle["editions"], badges, font)
                   for bundle in bundles if len(bundle["editions"]) > 1})
    Path("public/discord-game-badge-images.json").write_text(json.dumps(images, indent=1) + "\n")
