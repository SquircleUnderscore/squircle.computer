#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Erreur : ffmpeg est introuvable."
  echo "Installe ffmpeg avec : brew install ffmpeg"
  exit 1
fi

ARCHIVE_DIR="$ROOT_DIR/archive/original-media"
mkdir -p "$ARCHIVE_DIR/photos-old" "$ROOT_DIR/assets/video" "$ROOT_DIR/assets/photos/thumbs"

JAPAN_4K_DIR="/Users/paul/Downloads/download/Japan 4K"

echo "=== 1. Optimisation de la bannière (banner.gif -> banner.mp4 + poster WebP) ==="
if [ -f "assets/images/ui/banner.gif" ]; then
  BEFORE_BANNER=$(wc -c < "assets/images/ui/banner.gif" | tr -d ' ')
  ffmpeg -y -loglevel error -i "assets/images/ui/banner.gif" \
    -movflags +faststart -pix_fmt yuv420p \
    -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -an -crf 24 \
    "assets/video/banner.mp4"
  ffmpeg -y -loglevel error -i "assets/images/ui/banner.gif" -frames:v 1 -q:v 80 \
    "assets/images/ui/banner-poster.webp"
  mv "assets/images/ui/banner.gif" "$ARCHIVE_DIR/banner.gif"
  AFTER_BANNER=$(wc -c < "assets/video/banner.mp4" | tr -d ' ')
  echo "banner.gif : ${BEFORE_BANNER} octets -> banner.mp4 : ${AFTER_BANNER} octets"
fi

echo "=== 2. Optimisation de l'intro (intro-overlay.gif -> intro-overlay.webp) ==="
if [ -f "assets/images/ui/intro-overlay.gif" ]; then
  BEFORE_INTRO=$(wc -c < "assets/images/ui/intro-overlay.gif" | tr -d ' ')
  ffmpeg -y -loglevel error -i "assets/images/ui/intro-overlay.gif" \
    -vcodec libwebp -filter:v "fps=fps=20" -lossless 0 -compression_level 6 -q:v 70 -loop 0 -an -vsync 0 \
    "assets/images/ui/intro-overlay.webp"
  mv "assets/images/ui/intro-overlay.gif" "$ARCHIVE_DIR/intro-overlay.gif"
  AFTER_INTRO=$(wc -c < "assets/images/ui/intro-overlay.webp" | tr -d ' ')
  echo "intro-overlay.gif : ${BEFORE_INTRO} octets -> intro-overlay.webp : ${AFTER_INTRO} octets"
fi

echo "=== 3. Photos galerie (originaux Japan 4K + miniatures WebP 800px) ==="
python3 - <<'PY'
import os, re, shutil, subprocess

root = os.getcwd()
pics_html = os.path.join(root, "pages/pics.html")
japan_dir = "/Users/paul/Downloads/download/Japan 4K"
photos_dir = os.path.join(root, "assets/photos")
thumbs_dir = os.path.join(photos_dir, "thumbs")
old_dir = os.path.join(root, "archive/original-media/photos-old")

with open(pics_html, "r", encoding="utf-8") as f:
    html = f.read()

japan_map = {}
if os.path.isdir(japan_dir):
    for fn in os.listdir(japan_dir):
        if fn.startswith("."):
            continue
        stem = os.path.splitext(fn)[0].lower()
        japan_map[stem] = os.path.join(japan_dir, fn)
else:
    print(f"Note : dossier {japan_dir} introuvable, utilisation des photos déjà présentes.")

names = sorted(set(re.findall(r"assets/photos/(IMG_[0-9]+\.jpg)", html)))
total_before = 0
total_thumbs = 0

for name in names:
    dest_jpg = os.path.join(photos_dir, name)
    stem = os.path.splitext(name)[0].lower()
    thumb_name = os.path.splitext(name)[0] + ".webp"
    thumb_path = os.path.join(thumbs_dir, thumb_name)

    if stem in japan_map:
        src_orig = japan_map[stem]
        if os.path.exists(dest_jpg) and not os.path.exists(os.path.join(old_dir, name)):
            shutil.move(dest_jpg, os.path.join(old_dir, name))
        ext = os.path.splitext(src_orig)[1].lower()
        if ext in (".jpg", ".jpeg"):
            shutil.copy2(src_orig, dest_jpg)
        else:
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", src_orig, "-q:v", "2", dest_jpg],
                check=True,
            )

    if os.path.exists(dest_jpg):
        total_before += os.path.getsize(dest_jpg)
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error", "-i", dest_jpg,
                "-vf", "scale='min(800,iw)':-1", "-q:v", "80", thumb_path
            ],
            check=True,
        )
        total_thumbs += os.path.getsize(thumb_path)

print(f"Photos traitées : {len(names)} | Total originaux : {total_before} octets | Total miniatures WebP : {total_thumbs} octets")
PY

echo "=== 4. Aperçu desktop-setup (desktop-setup.png -> desktop-setup-preview.webp) ==="
if [ -f "assets/images/decor/desktop-setup.png" ]; then
  BEFORE_SETUP=$(wc -c < "assets/images/decor/desktop-setup.png" | tr -d ' ')
  ffmpeg -y -loglevel error -i "assets/images/decor/desktop-setup.png" \
    -vf "scale=1000:-1" -q:v 82 "assets/images/decor/desktop-setup-preview.webp"
  AFTER_SETUP=$(wc -c < "assets/images/decor/desktop-setup-preview.webp" | tr -d ' ')
  echo "desktop-setup.png : ${BEFORE_SETUP} octets -> preview WebP : ${AFTER_SETUP} octets"
fi

echo "=== 5. Mise à jour des références HTML / CSS / JS ==="
python3 - <<'PY'
import os, re

root = os.getcwd()

# index.html
index_path = os.path.join(root, "index.html")
with open(index_path, "r", encoding="utf-8") as f:
    idx = f.read()

idx = idx.replace("intro-overlay.gif", "intro-overlay.webp")
idx = idx.replace(
    '<div class="banner"></div>',
    '<div class="banner"><video class="banner-video" autoplay loop muted playsinline poster="assets/images/ui/banner-poster.webp"><source src="assets/video/banner.mp4" type="video/mp4"></video></div>'
)
with open(index_path, "w", encoding="utf-8") as f:
    f.write(idx)

# css/layout.css
layout_path = os.path.join(root, "css/layout.css")
with open(layout_path, "r", encoding="utf-8") as f:
    css = f.read()

css = css.replace("intro-overlay.gif", "intro-overlay.webp")
old_banner_css = """.banner {
  border: 1px solid #ff00c5;
  display: inline-block;
  vertical-align: top;
  width: 690px;
  height: 170px;
  background-image: url("../assets/images/ui/banner.gif");
  background-size: cover;
  background-position: 20%;
}"""
new_banner_css = """.banner {
  border: 1px solid #ff00c5;
  display: inline-block;
  vertical-align: top;
  width: 690px;
  height: 170px;
  overflow: hidden;
}

.banner-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 20%;
  display: block;
}"""
if old_banner_css in css:
    css = css.replace(old_banner_css, new_banner_css)

with open(layout_path, "w", encoding="utf-8") as f:
    f.write(css)

# js/effects/intro.js
intro_path = os.path.join(root, "js/effects/intro.js")
with open(intro_path, "r", encoding="utf-8") as f:
    js = f.read()
js = js.replace("intro-overlay.gif", "intro-overlay.webp")
with open(intro_path, "w", encoding="utf-8") as f:
    f.write(js)

# pages/pics.html
pics_path = os.path.join(root, "pages/pics.html")
with open(pics_path, "r", encoding="utf-8") as f:
    pics = f.read()
pics = re.sub(
    r'<img src="../assets/photos/(IMG_[0-9]+)\.jpg"',
    r'<img src="../assets/photos/thumbs/\1.webp"',
    pics,
)
with open(pics_path, "w", encoding="utf-8") as f:
    f.write(pics)

# pages/links.html
links_path = os.path.join(root, "pages/links.html")
with open(links_path, "r", encoding="utf-8") as f:
    links = f.read()
links = links.replace(
    '<img src="../assets/images/decor/desktop-setup.png" width="500"',
    '<img src="../assets/images/decor/desktop-setup-preview.webp" width="500"',
)
with open(links_path, "w", encoding="utf-8") as f:
    f.write(links)

print("Références HTML/CSS/JS mises à jour avec succès.")
PY

echo "=== Terminé ! Les originaux ont été sauvegardés dans archive/original-media/ ==="
