import { parse } from 'form-data';
import { ApiError } from './apiResponse.js';

const maxFileSize = 5 * 1024 * 1024; // 5MB
const maxFiles = 6;

export async function parseMultipartForm(req, fields = ['images']) {
  return new Promise((resolve, reject) => {
    const formData = parse(req, { maxFieldsSize: maxFileSize * maxFiles });

    const filesByField = {};

    formData.on('field', (name, value) => {
      if (!filesByField[name]) {
        filesByField[name] = [];
      }
      filesByField[name].push({ buffer: Buffer.from(value), name });
    });

    formData.on('data', (chunk) => {
      // FormData streams data chunks, we'll track filenames
    });

    formData.on('file', (name, file) => {
      if (!filesByField[name]) {
        filesByField[name] = [];
      }
      const chunks = [];
      file.on('data', (chunk) => chunks.push(chunk));
      file.on('end', () => {
        filesByField[name].push({
          buffer: Buffer.concat(chunks),
          name,
          originalName: file.originalFilename
        });
      });
    });

    formData.on('end', () => {
      // Flatten all files across all specified fields
      let finalFiles = [];
      for (const field of fields) {
        if (filesByField[field]) {
          finalFiles = finalFiles.concat(filesByField[field]);
        }
      }

      // Limit total files
      const maxLimit = parseInt(process.env.MAX_FILES || '6');
      if (finalFiles.length > maxLimit) {
        finalFiles = finalFiles.slice(0, maxLimit);
      }

      resolve(finalFiles);
    });

    formData.on('error', reject);
  });
}

export function parseMultipartSingleField(req, fieldName) {
  return new Promise((resolve, reject) => {
    let value = null;
    const formData = parse(req, { maxFieldsSize: maxFileSize });

    formData.on('field', (name, fieldValue) => {
      if (name === fieldName) {
        value = Buffer.from(fieldValue);
      }
    });

    formData.on('file', (name, file) => {
      const chunks = [];
      file.on('data', (chunk) => chunks.push(chunk));
      file.on('end', () => {
        value = Buffer.concat(chunks);
      });
    });

    formData.on('end', () => resolve(value));

    formData.on('error', reject);
  });
}
