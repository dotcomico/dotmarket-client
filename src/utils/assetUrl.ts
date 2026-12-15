import { BACKEND_URL } from '../api/apiConfig';

// Backend image paths come back relative (/uploads/...). Prefix them with the
// backend origin when one is configured; leave every other value untouched.
export const assetUrl = (path: string): string =>
  path.startsWith('/uploads') ? `${BACKEND_URL}${path}` : path;
