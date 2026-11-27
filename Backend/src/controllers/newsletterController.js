import NewsletterSubscriber from '../models/NewsletterSubscriber.js';

/**
 * POST /api/newsletter/subscribe
 */
export const subscribe = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email address is required' });
    }

    const normalized = email.trim().toLowerCase();
    const existing = await NewsletterSubscriber.findOne({ email: normalized });

    if (existing) {
      if (!existing.isActive) {
        existing.isActive = true;
        await existing.save();
      }
      return res.status(200).json({
        success: true,
        alreadySubscribed: true,
        message: 'Your VIP invitation has been dispatched. Welcome to rocKo Atelier.',
        data: existing,
      });
    }

    const subscriber = await NewsletterSubscriber.create({ email: normalized });
    res.status(201).json({
      success: true,
      message: 'Your VIP invitation has been dispatched. Welcome to rocKo Atelier.',
      data: subscriber,
    });
  } catch (err) {
    next(err);
  }
};
