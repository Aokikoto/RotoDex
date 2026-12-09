"""Build the trainer card's Pokémon Masters EX portrait index from Bulbagarden Archives."""
import json
import os
import re
import subprocess
import sys
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Lock
from time import monotonic, sleep
from urllib.error import HTTPError
from urllib.parse import unquote, urljoin, urlsplit
from urllib.request import Request, urlopen

from lxml.html import parse

ROOT = Path(__file__).resolve().parents[1]
ARCHIVES = 'https://archives.bulbagarden.net'
CATEGORY = ARCHIVES + '/wiki/Category:Pok%C3%A9mon_Masters_Trainer_sprites'
download_lock = Lock()
next_download = 0.0


def fetch_portrait(source):
    global next_download
    with download_lock:
        sleep(max(0, next_download - monotonic()))
        request = Request(ARCHIVES + source, headers={'User-Agent': 'RotoDex trainer portrait index'})
        try:
            with urlopen(request, timeout=12) as response:
                return response.read()
        except HTTPError as error:
            if error.code == 429:
                delay = error.headers.get('Retry-After', '10')
                next_download = monotonic() + (int(delay) if delay.isdecimal() else 10)
            raise
        finally:
            next_download = max(next_download, monotonic() + .15)


def download_portrait(cache, output, row):
    slug, _, source = row
    thumb = output / (slug + '.webp')
    if thumb.exists():
        return row
    original = cache / (slug + '.png')
    temporary = cache / (slug + '.webp')
    for attempt in range(3):
        try:
            if not original.exists():
                data = fetch_portrait(source)
                if not data.startswith(b'\x89PNG\r\n\x1a\n'):
                    raise ValueError('Portrait did not return PNG data')
                original.write_bytes(data)
            subprocess.run(['magick', '-quiet', str(original), '-strip', '-resize', '400x500>', '-quality', '85', str(temporary)],
                           env={**os.environ, 'MAGICK_THREAD_LIMIT': '1'}, capture_output=True, check=True)
            temporary.replace(thumb)
            return row
        except (OSError, ValueError, subprocess.CalledProcessError) as error:
            if attempt == 2:
                print(f'Unavailable portrait {slug}: {error}', file=sys.stderr, flush=True)
            else:
                sleep(attempt + 1)
    return None


def main(cache):
    cache.mkdir(parents=True, exist_ok=True)
    page, checked, portraits = CATEGORY, set(), {}
    while page and page not in checked:
        path = cache / ('masters-portraits-' + str(len(checked) + 1) + '.html')
        checked.add(page)
        if not path.exists():
            request = Request(page, headers={'User-Agent': 'RotoDex trainer portrait index'})
            with urlopen(request, timeout=20) as response:
                path.write_bytes(response.read())
        doc = parse(str(path))
        for picture in doc.xpath('//li[contains(@class,"gallerybox")]//img/@src'):
            files = urlsplit(urljoin(ARCHIVES, picture)).path.split('/')
            if 'thumb' not in files or len(files) < 7:
                continue
            filename = unquote(files[-2])
            match = re.fullmatch(r'Spr_Masters_(.+)\.png', filename)
            if not match:
                continue
            costume = match[1]
            # The main portrait for each outfit is listed once. Leave out bonus poses and recolors.
            if re.search(r'(?:_\d|_EX|_back|_icon)$', costume, re.I):
                continue
            display = costume.replace('_', ' ')
            display = re.sub(r'(.+) Sygna(.*)', r'\1 (Sygna Suit\2)', display)
            display = re.sub(r'(.+) Arc Suit(.*)', r'\1 (Arc Suit\2)', display)
            slug = re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', costume).encode('ascii', 'ignore').decode().lower()).strip('-')
            original = '/media/upload/' + '/'.join(files[-4:-1])
            portraits[slug] = [slug, display, original]
        links = doc.xpath('//a[normalize-space(.)="next page"]/@href')
        page = urljoin(ARCHIVES, links[0]).split('#')[0] if links else None
    if len(portraits) < 200 or 'red-sygna' not in portraits:
        raise ValueError(f'Expected a populated portrait index, found {len(portraits)}')
    output = ROOT / 'public/masters-portraits'
    output.mkdir(exist_ok=True)
    images = cache / 'original-portraits'
    images.mkdir(exist_ok=True)
    priority = {'red-sygna', 'cynthia', 'blue', 'rosa', 'leon', 'n', 'serena'}
    rows = sorted(portraits.values(), key=lambda row: (row[0] not in priority, row[1].casefold()))
    print(f'Preparing {len(rows)} portrait thumbnails from {len(checked)} archive pages', flush=True)
    with ThreadPoolExecutor(max_workers=8) as pool:
        available = [row for row in pool.map(lambda row: download_portrait(images, output, row), rows) if row]
    if len(available) < 200 or not any(row[0] == 'red-sygna' for row in available):
        raise ValueError(f'Expected at least 200 usable portraits including Red, found {len(available)}')
    available.sort(key=lambda row: row[1].casefold())
    (ROOT / 'public/masters-portraits.json').write_text(json.dumps(available, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(f'{len(available)} verified, locally served Pokémon Masters EX portraits')


if __name__ == '__main__':
    main(Path(sys.argv[1]))
