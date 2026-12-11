import sharp from 'sharp';
import { IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_IMAGE_PIXELS } from '../shared/limits.js';
import { RequestError } from './http.js';

export async function imagePart(value, mimeType) {
  if (!IMAGE_TYPES.includes(mimeType)) {
    throw new RequestError(400, 'Invalid image format. Upload a JPEG, PNG, or WebP. Convert HEIC/HEIF first.');
  }
  const prefix = `data:${mimeType};base64,`;
  const data = value.startsWith(prefix) ? value.slice(prefix.length) : value;
  if (data.length > 4 * Math.ceil(MAX_IMAGE_BYTES / 3)) {
    throw new RequestError(400, 'Uploaded image exceeds the maximum size of 3 MiB.');
  }
  if (!data.length || data.length % 4 || /[^A-Za-z0-9+/=]/.test(data)) {
    throw new RequestError(400, 'Invalid image encoding.');
  }
  const source = Buffer.from(data, 'base64');
  if (source.toString('base64') !== data) throw new RequestError(400, 'Invalid image encoding.');
  if (source.length > MAX_IMAGE_BYTES) throw new RequestError(400, 'Uploaded image exceeds 3 MiB.');
  // Gate libvips on the submitted format before parsing image metadata.
  const matches = {
    'image/jpeg': source.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])),
    'image/png': source.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
    'image/webp': source.toString('ascii', 0, 4) === 'RIFF' && source.toString('ascii', 8, 12) === 'WEBP'
  };
  if (!matches[mimeType]) throw new RequestError(400, 'The image contents do not match the selected file type.');
  try {
    const image = sharp(source, { limitInputPixels: MAX_IMAGE_PIXELS, failOn: 'warning' });
    const { width, height, pages = 1 } = await image.metadata();
    if (!width || !height || width * height > MAX_IMAGE_PIXELS || pages !== 1) throw new Error();
    // Decode and strip metadata, including EXIF location, before sending to Gemini.
    const clean = await image.rotate().resize({ width: 2048, height: 2048, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 88 }).toBuffer();
    if (clean.length > MAX_IMAGE_BYTES) throw new Error();
    return { inlineData: { data: clean.toString('base64'), mimeType: 'image/jpeg' } };
  } catch {
    throw new RequestError(400, 'Upload a readable, non-animated image of at most 12 megapixels.');
  }
}
