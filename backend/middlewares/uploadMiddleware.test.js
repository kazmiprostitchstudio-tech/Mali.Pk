import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesFileSignature } from './uploadMiddleware.js';

test('upload validation accepts supported image and PDF signatures', () => {
  const examples = [
    { mimetype: 'image/jpeg', buffer: Buffer.from([0xff, 0xd8, 0xff, 0x00]) },
    { mimetype: 'image/png', buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]) },
    { mimetype: 'image/webp', buffer: Buffer.from('RIFF0000WEBP') },
    { mimetype: 'application/pdf', buffer: Buffer.from('%PDF-1.7') }
  ];
  for (const file of examples) assert.equal(matchesFileSignature(file), true);
});

test('upload validation rejects unsupported and MIME-spoofed file contents', () => {
  assert.equal(matchesFileSignature({ mimetype: 'image/png', buffer: Buffer.from('not a PNG') }), false);
  assert.equal(matchesFileSignature({ mimetype: 'text/plain', buffer: Buffer.from('plain text') }), false);
});
