const multer = require('multer');
const path = require('path');
const fs = require('fs');

const relativeUploadPath = process.env.UPLOAD_PATH || './uploads';
const uploadPath = path.resolve(__dirname, '..', relativeUploadPath.replace(/^\.\//, ''));

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, uploadPath);
  },
  filename: function(req, file, cb) {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  }
});

const datasetFileFilter = (req, file, cb) => {
  const allowedExtensions = ['.csv', '.xlsx', '.xls'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only .csv, .xlsx, .xls files are allowed!'), false);
  }
};

const imageFileFilter = (req, file, cb) => {
  const allowedExtensions = ['.jpeg', '.jpg', '.png', '.gif'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedExtensions.includes(ext) || file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const uploadDataset = multer({
  storage,
  fileFilter: datasetFileFilter,
  limits: { fileSize: 50 * 1024 * 1024 }
});

const uploadAvatar = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = {
  uploadDataset,
  uploadAvatar,
  uploadPath
};
