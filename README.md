# Kanji Align

Find and align the kanji 郎 in trading card photos using multi-scale, multi-rotation template matching.

## What It Does

Given a photo of a card containing the kanji 郎, this module:

1. **Finds the kanji** — searches across multiple scales and rotations (±20°)
2. **Aligns to a canonical frame** — corrects rotation, scale, and translation
3. **Returns a 1200×1200 image** with the kanji centered and upright

## Why

Card photos vary in position, tilt, zoom, and angle. To compare anything between cards (halftone patterns, color plates, printing features), you need a consistent frame. The kanji is a stable landmark — same position on every card of the same type — so it's the natural alignment anchor.

## Usage

```python
from align import find_kanji, align_to_reference

# Find kanji in a photo
bbox, angle, scale, confidence, method = find_kanji(img_bgr, 'templates/')

# Align to canonical 1200×1200 frame
aligned = align_to_reference(img_bgr, bbox, angle)

# aligned is now a 1200×1200 BGR image, kanji centered at (600,600), width ~400px
```

### Command Line

```bash
# Align a single image
python3 align.py photo.jpg --output aligned.png

# Show detection details
python3 align.py photo.jpg --verbose
```

## How Detection Works

Three-stage search:

1. **Fast pass (0°):** Template matching at 0° rotation on downscaled image. If confidence ≥ 0.4, done.
2. **Coarse search (±20°, 2° steps):** Always runs. Catches tilted cards where 0° passes threshold but is wrong.
3. **Fine refinement (±2°, 0.5° steps):** Sub-degree precision around the best coarse angle.

Multiple template scales (0.5×–2.0×) and multiple reference templates are tried. Best match across all wins.

## Templates

Reference kanji crops live in `templates/`. These are small PNG images of the kanji 郎 cut from sample card photos at different capture qualities:

- `IMG_004-kanji.png` — phone camera crop
- `microscope-straight-kanji.png` — microscope capture
- `IMG_002_kanji_template.png`, `IMG_003_kanji_template.png` — additional references

### How to Create a New Template

1. **Take a clear photo** of a card that contains the kanji 郎.
2. **Crop just the kanji** — select the character with some margin (5-10px around it). Use any image editor (Preview, GIMP, Photoshop) or:
   ```bash
   # Using Python/OpenCV to crop:
   python3 -c "import cv2; img=cv2.imread('photo.jpg'); cv2.imwrite('template.png', img[y1:y2, x1:x2])"
   ```
3. **Save as PNG** in `templates/` with any filename. The loader picks up all `.png`/`.jpg`/`.jpeg` files automatically.
4. **That's it.** The matcher will try every template at every scale and rotation automatically.

### What Makes a Good Template

- **The kanji should be upright** (not rotated in the crop). The matcher handles rotation by rotating the template, so start at 0°.
- **Tight crop** — just the kanji and a small margin. Don't include surrounding card text or artwork.
- **Single character** — crop only 郎, not the full text block.
- **Clear and in-focus**. The matcher normalizes scale, so resolution doesn't matter much, but sharpness does.
- **Different capture conditions help** — phone vs microscope vs scanned templates give the matcher more flexibility. If all templates look identical, there's no benefit to having multiple.
- **Grayscale or color both work** — the matcher converts to grayscale internally.

### How Templates Are Used

For each input image, the matcher tries every template at 10 scale factors (0.5×–2.0×) and 21 rotation angles (±20° in 2° steps, then ±2° refinement at 0.5° steps). That's ~210 combinations per template. The match with the highest `TM_CCOEFF_NORMED` score wins.

More templates = more combinations = higher chance of a good match, but slower processing. 3–5 templates covering different capture conditions is a good sweet spot.

## Output

`align_to_reference()` produces a 1200×1200 BGR image where:
- Kanji center is at (600, 600)
- Kanji is upright (rotation corrected to 0°)
- Kanji width is normalized to 400 pixels
- Non-image areas are black (BORDER_CONSTANT)

## Dependencies

- Python 3
- OpenCV (`pip install opencv-python`)
- NumPy (`pip install numpy`)
- SciPy (`pip install scipy`)

## License

MIT
