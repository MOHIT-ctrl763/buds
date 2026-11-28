import ImageKit from 'imagekit';

export function getImageKitClient() {
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;

  if (
    !publicKey ||
    !privateKey ||
    !urlEndpoint ||
    publicKey.startsWith('your_') ||
    privateKey.startsWith('your_')
  ) {
    return null;
  }

  return new ImageKit({ publicKey, privateKey, urlEndpoint });
}

/**
 * Deletes one or more ImageKit URLs from ImageKit storage by looking up fileId via listFiles.
 * Safely ignores non-ImageKit URLs and logs errors without crashing main DB operations.
 */
export async function deleteImageKitUrls(urls) {
  const client = getImageKitClient();
  const endpoint = (process.env.IMAGEKIT_URL_ENDPOINT || '').replace(/\/+$/, '');
  if (!client || !endpoint) return;

  const list = (Array.isArray(urls) ? urls : [urls])
    .filter((u) => typeof u === 'string' && u.startsWith(endpoint));

  const uniqueUrls = [...new Set(list)];

  for (const url of uniqueUrls) {
    try {
      const relativePath = url.slice(endpoint.length).split('?')[0]; // e.g. /rocko-products/images/abc.jpg
      const parts = relativePath.split('/').filter(Boolean);
      const fileName = parts.pop();
      if (!fileName) continue;

      const files = await client.listFiles({
        searchQuery: `name="${fileName}"`,
        limit: 5,
      });

      for (const file of files) {
        if (file.url?.split('?')[0] === url.split('?')[0] || file.name === fileName) {
          await client.deleteFile(file.fileId);
          console.log(`Deleted from ImageKit: ${file.filePath} (${file.fileId})`);
        }
      }
    } catch (err) {
      console.error(`ImageKit delete error for ${url}:`, err.message);
    }
  }
}

/**
 * GET /api/admin/media/imagekit-auth
 */
export const getImageKitAuth = (_req, res) => {
  const client = getImageKitClient();
  if (!client) {
    return res.status(503).json({
      success: false,
      message:
        'ImageKit is not configured. Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT in superadmin/backend/.env',
    });
  }

  const authParams = client.getAuthenticationParameters();
  res.json({
    success: true,
    data: {
      ...authParams,
      publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
      urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
    },
  });
};

/**
 * POST /api/admin/media/delete
 * Body: { url }
 */
export const deleteMediaByUrl = async (req, res, next) => {
  try {
    const { url } = req.body || {};
    if (!url) {
      return res.status(400).json({ success: false, message: 'Media URL is required' });
    }
    await deleteImageKitUrls([url]);
    res.json({ success: true, message: 'Media deleted from ImageKit' });
  } catch (err) {
    next(err);
  }
};
