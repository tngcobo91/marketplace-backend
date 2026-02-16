
import nodemailer from 'nodemailer';
import { SMTP } from '../config';
import { prisma } from '../prisma';

const transporter = nodemailer.createTransport({
  host: SMTP.host,
  port: SMTP.port,
  secure: SMTP.secure,
  auth: SMTP.auth
});

export async function sendEmail(to: string, subject: string, html: string) {
  if (process.env.ENV !== 'production') {
    console.log('[Email]', { to, subject });
  }
  try {
    await transporter.sendMail({ from: SMTP.from, to, subject, html });
  } catch (e) {
    console.error('Email send failed', e);
  }
}

export async function pushNotification(userId: string, title: string, body: string) {
  await prisma.notification.create({ data: { userId, title, body } });
}
