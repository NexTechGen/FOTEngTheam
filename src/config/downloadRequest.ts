/**
 * Configure the Google Apps Script Web App URL after deployment.
 * Set VITE_DOWNLOAD_REQUEST_ENDPOINT in .env.local (local) or Netlify environment variables.
 *
 * Do not put Google Drive URLs, spreadsheet IDs, or secrets here.
 */
export const DOWNLOAD_REQUEST_ENDPOINT = (import.meta.env.VITE_DOWNLOAD_REQUEST_ENDPOINT || '').trim()
