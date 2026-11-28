import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const { email, purpose = '' } = req.body || {};
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }

    const backendUrl = (
      process.env.BACKEND_API_URL || 'https://buds-backend.onrender.com/api'
    ).replace(/\/+$/, '');
    const relaySecret =
      process.env.OTP_RELAY_SECRET || 'rocko_atelier_super_secret_jwt_key_2026';

    // 1. Ask Render Backend to check duplicate email (if register) & store OTP in MongoDB
    const issueRes = await fetch(`${backendUrl}/otp/issue`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-otp-relay-secret': relaySecret,
      },
      body: JSON.stringify({ email: cleanEmail, purpose }),
    });

    const issueData = await issueRes.json().catch(() => ({}));
    if (!issueRes.ok) {
      return res.status(issueRes.status).json({
        success: false,
        message: issueData.message || 'Could not generate OTP',
      });
    }

    // 2. Send email via Gmail SMTP from Vercel (works for ANY recipient email)
    const smtpUser = process.env.SMTP_USER || 'mohitpoewal12@gmail.com';
    const smtpPass = process.env.SMTP_PASS || 'buvlouttomlhhvwk';
    const smtpFrom = process.env.SMTP_FROM || `"Ear Buds" <${smtpUser}>`;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 465,
      secure: String(process.env.SMTP_SECURE || 'true') === 'true',
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: smtpFrom,
      to: cleanEmail,
      subject: 'Your rocKo Ear Buds Verification OTP',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e4e4e7; border-radius: 16px;">
          <h2 style="color: #111113; margin: 0 0 8px;">rocKo Email Verification</h2>
          <p style="color: #52525b; font-size: 14px; margin: 0 0 20px;">
            Use the 6-digit OTP below to verify your email address. It is valid for 10 minutes.
          </p>
          <div style="background: #111113; color: #ffffff; font-size: 28px; font-weight: bold; letter-spacing: 8px; text-align: center; padding: 16px; border-radius: 12px;">
            ${issueData.otp}
          </div>
          <p style="color: #71717a; font-size: 12px; margin-top: 20px;">
            If you did not request this code, you can safely ignore this email.
          </p>
        </div>
      `,
    });

    return res.status(200).json({ success: true, message: `OTP sent to ${cleanEmail}` });
  } catch (err) {
    console.error('Vercel send-otp error:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to send OTP email',
    });
  }
}
