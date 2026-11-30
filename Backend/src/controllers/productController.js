import Product from '../models/Product.js';

/**
 * GET /api/products?category=&search=&sort=
 */
export const getProducts = async (req, res, next) => {
  try {
    const { category, search, sort } = req.query;
    const filter = { isActive: true };

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { tagline: regex }, { category: regex }];
    }

    let sortOption = { createdAt: 1 };
    if (sort === 'price-low') sortOption = { price: 1 };
    else if (sort === 'price-high') sortOption = { price: -1 };
    else if (sort === 'rating') sortOption = { rating: -1 };

    const products = await Product.find(filter).sort(sortOption).lean();
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ success: true, count: products.length, data: products });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/products/:id
 */
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findOne({ id: req.params.id, isActive: true }).lean();
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};
