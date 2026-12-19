const MAX_TOTAL_BYTES = 15 * 1024 * 1024;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const HEADER_SEPARATOR = Buffer.from('\r\n\r\n');

function normalizeAllowedFields(fields) {
  if (!fields) return new Set();
  const list = Array.isArray(fields) ? fields : [fields];
  return new Set(list.filter(Boolean));
}

function collectPreparsedFiles(source, allowed) {
  if (!source) return null;
  if (Array.isArray(source)) {
    return allowed.size ? source.filter((file) => allowed.has(file?.fieldname)) : source;
  }
  if (typeof source === 'object') {
    const collected = [];
    for (const [fieldName, value] of Object.entries(source)) {
      if (allowed.size && !allowed.has(fieldName)) continue;
      if (Array.isArray(value)) collected.push(...value);
      else if (value) collected.push(value);
    }
    return collected;
  }
  return null;
}

function extractBoundary(contentType = '') {
  const match = /boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(contentType);
  return match ? (match[1] || match[2]) : '';
}

function createPayloadError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function parseMultipartBuffer(bodyBuffer, boundary, allowed, req) {
  const boundaryBuf = Buffer.from(`--${boundary}`);
  const parsedFiles = [];
  const textFields = {};

  let start = bodyBuffer.indexOf(boundaryBuf);
  while (start !== -1) {
    start += boundaryBuf.length;
    if (bodyBuffer[start] === 0x2d && bodyBuffer[start + 1] === 0x2d) break;
    if (bodyBuffer[start] === 0x0d && bodyBuffer[start + 1] === 0x0a) start += 2;

    const next = bodyBuffer.indexOf(boundaryBuf, start);
    if (next === -1) break;

    let partEnd = next;
    if (partEnd >= 2 && bodyBuffer[partEnd - 2] === 0x0d && bodyBuffer[partEnd - 1] === 0x0a) {
      partEnd -= 2;
    }

    const part = bodyBuffer.subarray(start, partEnd);
    const sep = part.indexOf(HEADER_SEPARATOR);
    if (sep !== -1) {
      const headerText = part.subarray(0, sep).toString('utf8');
      const partBody = part.subarray(sep + HEADER_SEPARATOR.length);
      const nameMatch = /name="([^"]+)"/i.exec(headerText);
      const fileMatch = /filename="([^"]*)"/i.exec(headerText);
      const fieldName = nameMatch?.[1] || '';

      if (fieldName) {
        if (fileMatch) {
          const originalname = fileMatch[1].split(/[\\/]/).pop().trim();
          if (originalname && partBody.length > 0 && (!allowed.size || allowed.has(fieldName))) {
            if (partBody.length > MAX_FILE_BYTES) {
              throw createPayloadError(`File "${originalname}" exceeds the 5 MB limit.`, 413);
            }
            const mimeMatch = /content-type:\s*([^\r\n;]+)/i.exec(headerText);
            const buffer = Buffer.from(partBody);
            parsedFiles.push({
              fieldname: fieldName,
              originalname,
              mimetype: (mimeMatch?.[1] || 'application/octet-stream').trim().toLowerCase(),
              buffer,
              size: buffer.length
            });
          }
        } else {
          const value = partBody.toString('utf8');
          if (Object.hasOwn(textFields, fieldName)) {
            const existing = textFields[fieldName];
            textFields[fieldName] = Array.isArray(existing) ? [...existing, value] : [existing, value];
          } else {
            textFields[fieldName] = value;
          }
        }
      }
    }
    start = next;
  }

  if (Object.keys(textFields).length) {
    req.body = req.body && typeof req.body === 'object' ? { ...textFields, ...req.body } : textFields;
  }

  return parsedFiles;
}

export async function parseMultipartForm(req, fields = ['images']) {
  const allowed = normalizeAllowedFields(fields);

  const fromUploaded = collectPreparsedFiles(req.uploadedFiles, allowed);
  if (fromUploaded !== null) return fromUploaded;

  const fromFiles = collectPreparsedFiles(req.files, allowed);
  if (fromFiles !== null) return fromFiles;

  const contentType = String(req.headers?.['content-type'] || '');
  if (!contentType.toLowerCase().includes('multipart/form-data')) return [];
  if (req.complete || req.readableEnded) return [];

  const boundary = extractBoundary(contentType);
  if (!boundary) {
    throw createPayloadError('Missing multipart form boundary.', 400);
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    const fail = (error) => {
      if (settled) return;
      settled = true;
      reject(error);
    };

    req.on('data', (chunk) => {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_TOTAL_BYTES) {
        fail(createPayloadError('Upload payload exceeds the 15 MB limit.', 413));
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        const bodyBuffer = Buffer.concat(chunks);
        resolve(parseMultipartBuffer(bodyBuffer, boundary, allowed, req));
      } catch (error) {
        reject(error);
      }
    });

    req.on('error', fail);
  });
}