const { config } = require('../config/env');
const { imageType, signature } = require('./avatar.service');

const MAX_BYTES = 5 * 1024 * 1024;
const httpError = (message, statusCode) => Object.assign(new Error(message), { statusCode });

// The user's own photo for a recipe they write or edit (optional, camera or library). Uploaded to Cloudinary,
// kept in proportion (never cropped), at most 1200 px; the app stores the returned URL on the recipe when it saves.
async function uploadRecipePhoto(userId, buf) {
  const { cloudName, apiKey, apiSecret } = config.cloudinary;
  if (!cloudName || !apiKey || !apiSecret) throw httpError('Photo upload is not configured', 503);
  if (!buf?.length) throw httpError('No image received', 400);
  if (buf.length > MAX_BYTES) throw httpError('Image is larger than 5 MB', 413);
  const type = imageType(buf);
  if (!type) throw httpError('Please choose a JPEG, PNG or WebP image', 415);

  const params = {
    public_id: `mealist/recipes/${userId}/${Date.now().toString(36)}`,
    timestamp: String(Math.floor(Date.now() / 1000)),
    transformation: 'c_limit,w_1200,h_1200',
  };
  const form = new FormData();
  Object.entries(params).forEach(([k, v]) => form.append(k, v));
  form.append('api_key', apiKey);
  form.append('signature', signature(params, apiSecret));
  form.append('file', new Blob([buf], { type: `image/${type}` }), `recipe.${type}`);

  let res;
  try {
    res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: form, signal: AbortSignal.timeout(30000) });
  } catch (err) {
    console.error('Cloudinary recipe photo upload failed:', err.message);
    throw httpError('Could not upload your photo, please try again', 502);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.secure_url) {
    console.error('Cloudinary recipe photo rejected:', res.status, body?.error?.message);
    throw httpError('Could not upload your photo, please try again', 502);
  }
  return { imageUrl: body.secure_url };
}

module.exports = { uploadRecipePhoto };
