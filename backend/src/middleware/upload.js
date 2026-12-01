const multer = require('multer');
const { maxImageSizeBytes } = require('../config');

/**
 * Parses multipart/form-data for POST /user/uploadImage.
 *
 * Files are kept in memory first so they can be validated (format, user exists,
 * no existing image) before anything is written to the images folder - this
 * way rejected uploads never leave stray files on disk.
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maxImageSizeBytes,
    files: 1,
    fields: 5,
  },
});

module.exports = { uploadSingleImage: upload.single('image') };
