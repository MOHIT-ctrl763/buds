import PromoCode from '../models/PromoCode.js';

/**
 * POST /api/promos/validate
 * Body: { code, subtotal }
 */
export const validatePromoCode = async (req, res, next) => {
  try {
    const { code, subtotal = 0 } = req.body;
    if (!code || !code.trim()) {
      return res.status(400).json({ success: false, message: 'Promo code is required' });
    }

    const promo = await PromoCode.findOne({
      code: code.trim().toUpperCase(),
      isActive: true,
    });

    if (!promo || (promo.expiresAt && promo.expiresAt < new Date())) {
      return res.status(404).json({
        success: false,
        message: 'Invalid coupon code. Try ROCKO20',
      });
    }

    const discountAmount = Math.round(Number(subtotal) * promo.discountPercent);
    res.json({
      success: true,
      data: {
        code: promo.code,
        discountPercent: promo.discountPercent,
        discountAmount,
        description: promo.description,
      },
    });
  } catch (err) {
    next(err);
  }
};
