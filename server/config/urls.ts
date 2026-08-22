import { Request } from 'express';

/**
 * Dynamically resolves the base URL for the client / frontend.
 * Prioritizes request headers (if forwarded by reverse proxies or cloud run),
 * then environment variables, then sensible default for local dev.
 */
export const getClientUrl = (req?: Request): string => {
  if (process.env.CLIENT_URL && process.env.CLIENT_URL.trim() !== '') {
    return process.env.CLIENT_URL.trim().replace(/\/+$/, '');
  }

  if (req) {
    const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
    const host = req.headers['x-forwarded-host'] || req.get('host');
    if (host) {
      return `${proto}://${host}`;
    }
  }

  if (process.env.SERVER_URL && process.env.SERVER_URL.trim() !== '') {
    return process.env.SERVER_URL.trim().replace(/\/+$/, '');
  }

  const port = process.env.PORT || 3030;
  return `http://localhost:${port}`;
};

/**
 * Dynamically resolves the base URL for the server / backend.
 */
export const getServerUrl = (req?: Request): string => {
  if (process.env.SERVER_URL && process.env.SERVER_URL.trim() !== '') {
    return process.env.SERVER_URL.trim().replace(/\/+$/, '');
  }

  if (req) {
    const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
    const host = req.headers['x-forwarded-host'] || req.get('host');
    if (host) {
      return `${proto}://${host}`;
    }
  }

  if (process.env.CLIENT_URL && process.env.CLIENT_URL.trim() !== '') {
    return process.env.CLIENT_URL.trim().replace(/\/+$/, '');
  }

  const port = process.env.PORT || 3030;
  return `http://localhost:${port}`;
};
