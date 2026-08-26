/**
 * 邮件发送工具
 */
import nodemailer from 'nodemailer';
import config from '../config/index.js';

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  if (!config.smtp.host) return null;

  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: {
      user: config.smtp.user,
      pass: config.smtp.pass,
    },
  });
  return transporter;
};

/**
 * 发送邮件
 */
export const send = async ({ to, subject, html, text }) => {
  const t = getTransporter();
  if (!t) {
    console.warn('[mailer] SMTP 未配置，跳过发送');
    return false;
  }
  try {
    await t.sendMail({
      from: config.smtp.from,
      to,
      subject,
      html,
      text,
    });
    return true;
  } catch (err) {
    console.error('[mailer] 发送失败：', err.message);
    return false;
  }
};