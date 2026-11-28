import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

export async function recalculateProductRating(productId) {
  const approved = await Review.find({ productId, status: 'approved' }).select('rating');
  const reviewsCount = approved.length;
  const update = { reviewsCount };
  if (reviewsCount > 0) {
    const sum = approved.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    update.rating = Number((sum / reviewsCount).toFixed(1));
  }
  await Product.findOneAndUpdate({ id: productId }, update);
}

export const getProductReviews = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const reviews = await Review.find({ productId, status: 'approved' }).sort({ createdAt: -1 });

    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    for (const r of reviews) {
      const star = Math.min(5, Math.max(1, Math.round(Number(r.rating || 5))));
      breakdown[star] += 1;
      sum += star;
    }

    const averageRating = reviews.length > 0 ? Number((sum / reviews.length).toFixed(1)) : 0;

    res.json({
      success: true,
      count: reviews.length,
      averageRating,
      breakdown,
      data: reviews,
    });
  } catch (err) {
    next(err);
  }
};

export const createProductReview = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { rating, title, comment } = req.body;

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ success: false, message: 'Please select a star rating between 1 and 5.' });
    }
    if (!comment || !String(comment).trim()) {
      return res.status(400).json({ success: false, message: 'Please write a short review comment.' });
    }

    const product = await Product.findOne({ id: productId });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    // Check if this customer has a delivered (or active non-cancelled) order containing this product
    const deliveredOrder = await Order.findOne({
      'customer.email': req.user.email.toLowerCase(),
      'items.productId': productId,
      status: 'delivered',
    });

    const verifiedPurchase = Boolean(deliveredOrder);

    const existing = await Review.findOne({ productId, userId: req.user._id });
    let review;
    if (existing) {
      existing.rating = numericRating;
      existing.title = String(title || '').trim();
      existing.comment = String(comment).trim();
      existing.userName = req.user.name;
      existing.verifiedPurchase = existing.verifiedPurchase || verifiedPurchase;
      existing.status = 'approved';
      review = await existing.save();
    } else {
      review = await Review.create({
        productId,
        productName: product.name,
        userId: req.user._id,
        userName: req.user.name,
        userEmail: req.user.email.toLowerCase(),
        rating: numericRating,
        title: String(title || '').trim(),
        comment: String(comment).trim(),
        verifiedPurchase,
        status: 'approved',
        source: 'customer',
      });
    }

    await recalculateProductRating(productId);

    res.status(existing ? 200 : 201).json({
      success: true,
      message: existing ? 'Your review has been updated.' : 'Thank you! Your review has been posted.',
      data: review,
    });
  } catch (err) {
    next(err);
  }
};
