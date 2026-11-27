import ContactInquiry from '../models/ContactInquiry.js';

/**
 * POST /api/contact
 */
export const createInquiry = async (req, res, next) => {
  try {
    const { name, email, orderId, topic, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required',
      });
    }

    const inquiry = await ContactInquiry.create({
      name,
      email,
      orderId: orderId || '',
      topic: topic || 'Bespoke Inquiry',
      message,
    });

    res.status(201).json({
      success: true,
      message:
        'Your message has reached our VIP Concierge Desk. A senior acoustic engineer will contact you within 2 hours.',
      data: inquiry,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/contact (Admin)
 */
export const getInquiries = async (_req, res, next) => {
  try {
    const inquiries = await ContactInquiry.find().sort({ createdAt: -1 });
    res.json({ success: true, count: inquiries.length, data: inquiries });
  } catch (err) {
    next(err);
  }
};
