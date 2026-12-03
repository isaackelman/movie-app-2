"""Bundle the built Elite Habitats site into one self-contained HTML file."""
import base64, json, pathlib, re, sys

web = pathlib.Path(sys.argv[1])
out = pathlib.Path(sys.argv[2])
A = web / "_astro"

def b64(data, mime):
    return f"data:{mime};base64," + base64.b64encode(data).decode()

css = next(A.glob("Base.*.css")).read_text()
# Self-hosted fonts referenced from the CSS go inside the file.
css = re.sub(r"url\((['\"]?)(/fonts/[^'\")]+)\1\)",
             lambda m: "url(" + b64((web / m.group(2).lstrip("/")).read_bytes(), "font/woff2") + ")", css)
assert "/fonts/" not in css
base_name = next(A.glob("Base.astro_*.js")).name
gl_name = next((f.name for f in A.glob("gl.*.js")), None)
forms_name = next(A.glob("forms.*.js")).name

base_js = (A / base_name).read_text()
if gl_name: base_js = base_js.replace(f"import(`./{gl_name}`)", "import(`eh-gl`)")
base_js = base_js.replace(f"import(`./{forms_name}`)", "import(`eh-forms`)")
gl_js = (A / gl_name).read_text().replace(f'"./{base_name}"', '"eh-base"') if gl_name else "export {};"
forms_js = (A / forms_name).read_text().replace(f'"./{base_name}"', '"eh-base"')
# Pages run inside a frame whose own address can't carry "#guide"; the
# scripts read the requested anchor from __ehAnchor until a real one exists.
H = "(location.hash||(self.__ehAnchor?'#'+self.__ehAnchor:''))"
assert base_js.count("location.hash") == 2 and forms_js.count("location.hash") == 2
base_js = base_js.replace("location.hash", H)
forms_js = forms_js.replace("location.hash", H)
for js in (base_js, gl_js, forms_js):
    assert "./" + base_name not in js and "./gl." not in js and "./forms." not in js

importmap = json.dumps({"imports": {
    "eh-base": b64(base_js.encode(), "text/javascript"),
    "eh-gl": b64(gl_js.encode(), "text/javascript"),
    "eh-forms": b64(forms_js.encode(), "text/javascript"),
}})
logo = b64((web / "brand/elite-habitats-logo.png").read_bytes(), "image/png")
favicon = b64((web / "favicon.svg").read_bytes(), "image/svg+xml")

# Runs inside every page (each page is shown in a frame, never by reloading,
# because phones often refuse to reload a downloaded file).
# Internal "#/route" links ask the outer file to swap the page in.
page_router = """<script>
(function(){
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('a[href]');
    if (!l) return;
    var h = l.getAttribute('href');
    if (h.indexOf('#/') === 0) {
      e.preventDefault(); e.stopImmediatePropagation();
      parent.ehGo(h.slice(1), true);
    } else if (/^(https?:|mailto:|tel:)/.test(h)) {
      l.target = '_blank'; l.rel = 'noopener';
    }
  }, true);
})();
</script>"""

import hashlib
here = pathlib.Path(__file__).parent
# Google-hosted fonts, only for builds that still link them.
fonts_css = (here / "fonts/inline.css").read_text() if "fonts.googleapis" in (web / "index.html").read_text() else ""
images = []          # data URIs, referenced from pages as @@IMG<n>@@
img_index = {}

def img_token(m):
    url = m.group(0).replace("&amp;", "&")
    if url not in img_index:
        if url.startswith("/photos/"):   # our own photo, shipped with the build
            f = web / url.lstrip("/")
        else:
            f = here / "imgs_hd" / (hashlib.md5(url.encode()).hexdigest() + ".jpg")
        img_index[url] = len(images)
        images.append(b64(f.read_bytes(), "image/jpeg"))
    return f"@@IMG{img_index[url]}@@"

pages = {}
for f in sorted(web.rglob("index.html")):
    rel = f.parent.relative_to(web).as_posix()
    route = "/" if rel == "." else f"/{rel}/"
    h = f.read_text()
    h = re.sub(r'<link[^>]*(fonts\.googleapis|fonts\.gstatic|images\.unsplash|href="/fonts/)[^>]*>', "", h)
    h = re.sub(r'https://images\.unsplash\.com/photo-[^"\'\s)]*|(?<=")/photos/[^"]+', img_token, h)
    assert "unsplash" not in h and "googleapis" not in h, route
    h = re.sub(r'<link[^>]*href="/_astro/[^"]+\.css"[^>]*>', "<style>@@FONTS@@@@CSS@@</style>", h)
    h = re.sub(r'<script type="module" src="/_astro/[^"]+"></script>',
               '<script type="module">import "eh-base";</script>', h)
    h = h.replace('href="/favicon.svg"', 'href="@@FAV@@"')
    h = h.replace("/brand/elite-habitats-logo.png", "@@LOGO@@")
    h = re.sub(r'href="/(?!/)', 'href="#/', h)
    h = h.replace("<head>", "<head>" + page_router + '<script type="importmap">@@MAP@@</script>', 1)
    assert 'src="/' not in h, route
    pages[route] = h

payload = json.dumps({"pages": pages, "css": css, "map": importmap, "logo": logo, "fav": favicon,
                      "fonts": fonts_css, "img": images})
print(len(images), "photos embedded")
payload = payload.replace("</", "<\\/")

boot = r"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Elite Habitats</title>
<style>html,body{margin:0;height:100%;overflow:hidden;background:#f4f2ee}
#eh-frame{position:fixed;inset:0;width:100%;height:100%;border:0;display:block}</style></head>
<body>
<iframe id="eh-frame" title="Elite Habitats"></iframe>
<script type="application/json" id="eh-site">@@PAYLOAD@@</script>
<script>
(function(){
  var d = JSON.parse(document.getElementById('eh-site').textContent);
  var frame = document.getElementById('eh-frame');
  // Turn each embedded photo into a blob URL once, so pages carry short links
  // instead of megabytes of image text (much faster to open every page).
  d.img = d.img.map(function (u) {
    try {
      var i = u.indexOf(','), bin = atob(u.slice(i + 1)), a = new Uint8Array(bin.length);
      for (var k = 0; k < bin.length; k++) a[k] = bin.charCodeAt(k);
      return URL.createObjectURL(new Blob([a], { type: u.slice(5, u.indexOf(';')) }));
    } catch (e) { return u; }
  });
  function build(route, anchor) {
    var html = d.pages[route] || d.pages['/'];
    html = html.split('@@CSS@@').join(d.css).split('@@MAP@@').join(d.map)
               .split('@@LOGO@@').join(d.logo).split('@@FAV@@').join(d.fav)
               .split('@@FONTS@@').join(d.fonts)
               .replace(/@@IMG(\d+)@@/g, function(_, n){ return d.img[+n]; });
    var pre = '<script>window.__ehAnchor=' + JSON.stringify(anchor) + ';<\/script>';
    html = html.replace('<head>', '<head>' + pre);
    if (anchor) {
      html = html.replace('</body>', '<script>setTimeout(function(){var e=document.getElementById(' +
        JSON.stringify(anchor) + ');if(e)e.scrollIntoView();},700);<\/script></body>');
    }
    return html;
  }
  function parse(raw) {
    var parts = (raw || '/').split('#'), route = parts[0] || '/';
    if (route.slice(-1) !== '/') route += '/';
    return { route: route, anchor: decodeURIComponent(parts[1] || '') };
  }
  function show(raw) {
    var r = parse(raw);
    frame.onload = function () {
      try { document.title = frame.contentDocument.title || 'Elite Habitats'; frame.contentWindow.focus(); } catch (e) {}
    };
    frame.srcdoc = build(r.route, r.anchor);
  }
  window.ehGo = function (raw, push) {
    if (push) { try { history.pushState({ eh: raw }, '', '#' + raw); } catch (e) {} }
    show(raw);
  };
  window.addEventListener('popstate', function () {
    show(location.hash.indexOf('#/') === 0 ? location.hash.slice(1) : '/');
  });
  show(location.hash.indexOf('#/') === 0 ? location.hash.slice(1) : '/');
})();
</script></body></html>"""
out.write_text(boot.replace("@@PAYLOAD@@", payload))
print(out, out.stat().st_size, "bytes,", len(pages), "pages")
