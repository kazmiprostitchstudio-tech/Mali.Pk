export async function parseMultipartForm(req, fields = ['images']) {
  return new Promise((resolve, reject) => {
    const dataChunks = [];

    req.on('data', (chunk) => {
      dataChunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const bodyBuffer = Buffer.concat(dataChunks);
        const bodyText = bodyBuffer.toString();

        // Since the frontend sends FormData and we're using express with type:module,
        // we need to handle parsing differently.
        // For now, we'll parse the body as URL-encoded form data
        // or extract files that were stored by express body-parser

        // Check if there are files from a previous multer/body-parser setup
        // If req.files exists, use those
        if (req.files && Array.isArray(req.files)) {
          // Filter to only the requested fields
          const result = [];
          for (const field of fields) {
            const fieldFiles = req.files.filter(
              (f) => f.fieldname === field
            );
            result.push(...fieldFiles);
          }
          resolve(result);
        } else if (req.body) {
          // Parse URL-encoded or JSON body
          const fieldsData = {};
          const parsed = new URLSearchParams(bodyText);
          for (const [key, value] of parsed) {
            fieldsData[key] = value;
          }
          resolve(Object.values(fieldsData || {}).flat());
        } else {
          resolve([]);
        }
      } catch (error) {
        reject(error);
      }
    });

    req.on('error', reject);
  });
}
