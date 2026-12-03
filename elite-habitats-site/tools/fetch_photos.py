"""Download and compress every Unsplash photo a built site uses, if not cached."""
import hashlib, html, pathlib, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

web = pathlib.Path(sys.argv[1])
here = pathlib.Path(__file__).parent
(here / "img").mkdir(exist_ok=True)
(here / "imgs").mkdir(exist_ok=True)

urls = set()
for f in web.rglob("index.html"):
    for u in re.findall(r'https://images\.unsplash\.com/photo-[^"\'\s)]*', f.read_text()):
        urls.add(html.unescape(u))


def get(u):
    name = hashlib.md5(u.encode()).hexdigest() + ".jpg"
    out = here / "imgs" / name
    if out.exists():
        return None
    w = int(re.search(r"w=(\d+)", u).group(1))
    small = re.sub(r"w=\d+", "w=%d" % (1600 if w >= 2000 else min(w, 1100)), u).replace("q=72", "q=50") + "&fm=jpg"
    raw = here / "img" / name
    subprocess.run(["curl", "-sSfL", "--retry", "3", "-o", str(raw), small], check=True)
    im = Image.open(raw).convert("RGB")
    lim = 1400 if im.size[0] >= 1600 else 960
    im.thumbnail((lim, lim))
    im.save(out, "JPEG", quality=60, optimize=True, progressive=True)
    return u


new = [u for u in ThreadPoolExecutor(8).map(get, sorted(urls)) if u]
print(len(urls), "photos used,", len(new), "downloaded now")
