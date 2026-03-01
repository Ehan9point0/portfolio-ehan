const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.bin';
    const safeName = Date.now() + '-' + Math.random().toString(36).slice(2) + ext;
    cb(null, safeName);
  },
});

const maxSize = Number(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024; // 10MB

const upload = multer({
  storage,
  limits: { fileSize: maxSize },
  fileFilter: (req, file, cb) => {
    const allowed = /\.(jpg|jpeg|png|gif|webp|mp4|webm|mp3|wav|ogg)$/i;
    if (allowed.test(file.originalname)) {
      cb(null, true);
    } else {
      cb(new Error('Jenis file tidak diizinkan. Gunakan: image, video, atau audio.'), false);
    }
  },
});

module.exports = { upload, uploadDir };
