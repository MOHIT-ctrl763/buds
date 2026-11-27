import ImageKit from 'imagekit';

function getImageKitClient() {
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
 * GET /api/admin/media/imagekit-auth
 * Generates short-lived authentication parameters for direct browser-to-ImageKit uploads.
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
