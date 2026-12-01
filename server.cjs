const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { exec } = require('child_process');

const app = express();
const PORT = 3063;
const ROOT = __dirname;
const TMP = path.join(ROOT, 'tmp');
fs.mkdirSync(TMP, { recursive: true });

app.use(express.static(path.join(ROOT, 'static')));
app.use('/img', express.static(TMP));
const upload = multer({ dest: TMP });

app.post('/api/align', upload.single('image'), (req, res) => {
  if (!req.file) return res.json({ error: 'No file' });
  const inPath = req.file.path;
  const name = req.file.filename;
  const outPath = path.join(TMP, name + '-aligned.png');

  exec(`python3 align.py "${inPath}" -o "${outPath}" -v`, { cwd: ROOT, timeout: 120000 }, (err, stdout, stderr) => {
    if (err) return res.json({ error: err.message, output: stdout });
    res.json({
      output: stdout,
      alignedUrl: `/img/${name}-aligned.png`,
      originalUrl: `/img/${name}`,
    });
  });
});

app.listen(PORT, () => console.log(`Kanji Align demo: http://localhost:${PORT}`));
