// Quick verification that the module exports are correct
try {
  const mod = require('./middlewares/uploadMiddleware.js');
  console.log('Module loaded successfully');
  console.log('Exports:', Object.keys(mod).join(', '));
  console.log('productImageUploads:', typeof mod.productImageUploads);
  console.log('postUploads:', typeof mod.postUploads);
  console.log('providerUploads:', typeof mod.providerUploads);
  console.log('matchesFileSignature:', typeof mod.matchesFileSignature);
  console.log('validateFiles:', typeof mod.validateFiles);
} catch (err) {
  console.error('Error loading module:', err.message);
}
