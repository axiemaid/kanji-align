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

Add more templates by cropping the kanji from new card photos and dropping them in `templates/`.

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
