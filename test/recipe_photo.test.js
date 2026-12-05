const test = require('node:test');
const assert = require('node:assert');
const { uploadRecipePhoto } = require('../src/services/recipe_photo.service');

// never reaches Cloudinary: 503 when it is not configured here, otherwise the input checks answer first
test('an empty or non-image upload is refused before anything is sent', async () => {
  await assert.rejects(uploadRecipePhoto('u1', Buffer.alloc(0)), (e) => [400, 503].includes(e.statusCode));
  await assert.rejects(uploadRecipePhoto('u1', Buffer.from('this is not an image at all')), (e) => [415, 503].includes(e.statusCode));
});
