
import dotenv from 'dotenv';
dotenv.config({ path: process.cwd() + '/.env' });

export const ENV = process.env.ENV || 'development';
export const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
export const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';
export const JWT_SECRET = process.env.JWT_SECRET || 'change_me_super_secret';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
export const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';
export const LIVE_BID_HOURS = Number(process.env.LIVE_BID_HOURS || 24);
export const FINALIZING_PAYMENT_MINUTES = Number(process.env.FINALIZING_PAYMENT_MINUTES || 60);
export const ESCROW_FEE_PERCENT = Number(process.env.ESCROW_FEE_PERCENT || 5);

export const SMTP = {
  host: process.env.SMTP_HOST || 'localhost',
  port: Number(process.env.SMTP_PORT || 1025),
  secure: process.env.SMTP_SECURE === 'true' ? true : false,
  auth: (process.env.SMTP_USER && process.env.SMTP_PASS) ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  from: process.env.EMAIL_FROM || 'Marketplace <no-reply@marketplace.local>'
};
