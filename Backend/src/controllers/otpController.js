import nodemailer from 'nodemailer';
import EmailOtp from '../models/EmailOtp.js';
import User from '../models/User.js';

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: String(process.env.SMTP_SECURE || 'true') === 'true',
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function generateAndStoreOtp(email, purpose) {
  if (purpose === 'register') {
    const existing = await User.findOne({ email });
    if (existing) {
      const err = new Error('An account with this email already exists. Please sign in instead.');
      err.statusCode = 409;
      throw err;
    }
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await EmailOtp.findOneAndUpdate(
    { email },
    { email, otp, verified: false, expiresAt },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return otp;
}

/**
 * POST /api/otp/send
 * Used on localhost / environments where outbound SMTP is allowed.
 */
export const sendOtp = async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const purpose = req.body.purpose || '';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }

    const otp = await generateAndStoreOtp(email, purpose);

    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"Ear Buds" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Your rocKo Ear Buds Verification OTP',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e4e4e7; border-radius: 16px;">
          <h2 style="color: #111113; margin: 0 0 8px;">rocKo Email Verification</h2>
          <p style="color: #52525b; font-size: 14px; margin: 0 0 20px;">
            Use the 6-digit OTP below to verify your email address. It is valid for 10 minutes.
          </p>
          <div style="background: #111113; color: #ffffff; font-size: 28px; font-weight: bold; letter-spacing: 8px; text-align: center; padding: 16px; border-radius: 12px;">
            ${otp}
          </div>
          <p style="color: #71717a; font-size: 12px; margin-top: 20px;">
            If you did not request this code, you can safely ignore this email.
          </p>
        </div>
      `,
    });

    res.json({ success: true, message: `OTP sent to ${email}` });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/otp/issue
 * Server-to-server endpoint for Vercel Serverless Function to generate & store OTP in MongoDB.
 */
export const issueOtpForRelay = async (req, res, next) => {
  try {
    const relaySecret = req.headers['x-otp-relay-secret'];
    const expected = process.env.OTP_RELAY_SECRET || process.env.JWT_SECRET;
    if (!relaySecret || relaySecret !== expected) {
      return res.status(401).json({ success: false, message: 'Unauthorized relay request' });
    }

    const email = (req.body.email || '').trim().toLowerCase();
    const purpose = req.body.purpose || '';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }

    const otp = await generateAndStoreOtp(email, purpose);
    res.json({ success: true, otp });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/otp/verify
 * Body: { email, otp }
 */
export const verifyOtp = async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const otp = (req.body.otp || '').trim();

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and OTP are required' });
    }

    const record = await EmailOtp.findOne({ email });
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({ success: false, message: 'OTP expired or not found. Please resend.' });
    }

    if (record.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please check and try again.' });
    }

    record.verified = true;
    await record.save();

    res.json({ success: true, verified: true, message: 'Email verified successfully!' });
  } catch (err) {
    next(err);
  }
};
