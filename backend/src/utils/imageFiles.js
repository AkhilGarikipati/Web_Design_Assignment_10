const fs = require('fs/promises');
const path = require('path');
const { imagesDir } = require('../config');

/**
 * Allowed image formats. A file is accepted only when its extension, its
 * declared MIME type and its actual content ("magic bytes") all agree, so a
 * text file renamed to .png is still rejected.
 */
const ALLOWED_IMAGE_TYPES = {
  'image/jpeg': {
    extensions: ['.jpg', '.jpeg'],
    signatures: [Buffer.from([0xff, 0xd8, 0xff])],
  },
  'image/png': {
    extensions: ['.png'],
    signatures: [Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
  },
  'image/gif': {
    extensions: ['.gif'],
    signatures: [Buffer.from('GIF87a', 'ascii'), Buffer.from('GIF89a', 'ascii')],
  },
};

/** Detects the real image type from the file's first bytes. */
function detectImageType(buffer) {
  return (
    Object.keys(ALLOWED_IMAGE_TYPES).find((mimeType) =>
      ALLOWED_IMAGE_TYPES[mimeType].signatures.some(
        (signature) => buffer.length >= signature.length && buffer.subarray(0, signature.length).equals(signature)
      )
    ) || null
  );
}

/**
 * Returns the file's lower-case extension (e.g. ".png") when the uploaded file
 * is a genuine JPEG, PNG or GIF; otherwise returns null.
 */
function getValidImageExtension(file) {
  const extension = path.extname(file.originalname || '').toLowerCase();
  const declaredType = ALLOWED_IMAGE_TYPES[file.mimetype];
  if (!declaredType || !declaredType.extensions.includes(extension)) return null;
  if (detectImageType(file.buffer) !== file.mimetype) return null;
  return extension;
}

/** Writes an uploaded image buffer into the images folder. */
async function saveImageFile(fileName, buffer) {
  await fs.writeFile(path.join(imagesDir, fileName), buffer, { flag: 'wx' });
}

/**
 * Removes a stored image given its public path ("/images/<file>").
 * Never throws: a missing file is ignored and other errors are only logged,
 * because the database change that triggered the removal has already happened.
 */
async function removeImageFile(imagePath) {
  if (!imagePath) return;
  const target = path.join(imagesDir, path.basename(imagePath));
  try {
    await fs.unlink(target);
  } catch (err) {
    if (err.code !== 'ENOENT') console.error(`Could not delete image ${target}:`, err.message);
  }
}

module.exports = { getValidImageExtension, saveImageFile, removeImageFile };
