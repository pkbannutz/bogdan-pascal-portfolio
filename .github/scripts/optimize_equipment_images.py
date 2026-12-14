"""Create smaller equipment display copies in the published site only."""
from pathlib import Path
import re
import sys
from PIL import Image, ImageOps

root = Path(sys.argv[1]).resolve()
studio = root / "assets/filmmaker/studio"
gallery = root / "filmmaker/equipment"
source_pattern = re.compile(r'(?<=src=")/assets/filmmaker/studio/[^"]+\.(?:png|webp|jpe?g)(?=")', re.I)
memo = {}
original_total = 0
display_total = 0

def optimize(url):
    global original_total, display_total
    if url in memo:
        return memo[url]
    memo[url] = url
    source = root / url.lstrip("/")
    try:
        if not source.is_file() or source.stat().st_size < 60_000:
            return url
        relative = source.relative_to(studio)
        target = studio / "_display" / relative.parent / (relative.name + ".webp")
        target.parent.mkdir(parents=True, exist_ok=True)
        with Image.open(source) as image:
            if getattr(image, "n_frames", 1) != 1:
                return url
            image = ImageOps.exif_transpose(image)
            alpha = "A" in image.getbands() or "transparency" in image.info
            image = image.convert("RGBA" if alpha else "RGB")
            image.thumbnail((960, 960), Image.Resampling.LANCZOS)
            image.save(target, "WEBP", lossless=True, method=5)
        if target.stat().st_size >= source.stat().st_size:
            target.unlink()
            return url
        with Image.open(target) as check:
            check.verify()
        original_total += source.stat().st_size
        display_total += target.stat().st_size
        memo[url] = "/" + target.relative_to(root).as_posix()
    except Exception as exc:
        print(f"Keeping original {url}: {exc}")
    return memo[url]

for name in ("index.html", "motion-sections.html", "extra-sections.html"):
    page = gallery / name
    original = page.read_text(encoding="utf-8")
    updated = source_pattern.sub(lambda match: optimize(match.group()), original)
    if updated != original:
        temporary = page.with_suffix(".tmp")
        temporary.write_text(updated, encoding="utf-8")
        temporary.replace(page)

print(f"Optimized {sum(old != new for old, new in memo.items())} equipment images: "
      f"{original_total:,} bytes to {display_total:,} bytes. Originals preserved.")
