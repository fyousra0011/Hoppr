const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { sendError } = require('../utils/response');

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

function ensureDir(dir) {
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch (e) {
    // ignore if already exists or race conditions
  }
}

function makeStorage(subfolder) {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      const dest = path.join(__dirname, '..', '..', 'uploads', subfolder);
      ensureDir(dest);
      cb(null, dest);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, name);
    },
  });
}

function fileFilter(req, file, cb) {
  if (ALLOWED_MIME.includes(file.mimetype)) return cb(null, true);
  const err = new Error('Invalid file type. Only jpeg, png and webp are allowed.');
  err.code = 'INVALID_FILE_TYPE';
  return cb(err);
}

function wrapUpload(upload) {
  return (req, res, next) => {
    upload(req, res, function (err) {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return sendError(res, 'File too large.', 413);
        }
        if (err.code === 'INVALID_FILE_TYPE') {
          return sendError(res, 'Invalid file type. Only jpeg, png and webp are allowed.', 415);
        }
        // Multer-specific errors have a `code` property as well
        return sendError(res, err.message || 'File upload error', 400);
      }
      // no errors
      next();
    });
  };
}

// Avatar: single image, 2MB max, uploads/avatars/
const avatarUpload = multer({
  storage: makeStorage('avatars'),
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
}).single('avatar');

// Vehicle: single image, 5MB max, uploads/vehicles/
const vehicleUpload = multer({
  storage: makeStorage('vehicles'),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
}).single('vehicle');

const uploadAvatar = wrapUpload(avatarUpload);
const uploadVehicle = wrapUpload(vehicleUpload);

module.exports = { uploadAvatar, uploadVehicle };
