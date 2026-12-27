import { Product } from "../models/productModel.js";
import { Category } from "../models/categoryModel.js";
import { paginate } from "../utils/paginate.js";

const PRODUCT_SORT_OPTIONS = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1, numOfReviews: -1 },
};

// Get products with search, filter, sort and pagination
export const getProducts = async (query) => {
  const { page, limit, search, category, minPrice, maxPrice, sort } = query;

  const filter = { status: "active" };

  // category slug se category dhundo
  if (category) {
    const categoryDoc = await Category.findOne({
      slug: category,
      isActive: true,
    }).select("_id");

    // galat slug par error nahi, bas khali list
    if (!categoryDoc) {
      return {
        products: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
      };
    }

    filter.category = categoryDoc._id;
  }

  if (search) {
    filter.$text = { $search: search };
  }

  if (minPrice != null || maxPrice != null) {
    filter.price = {};
    if (minPrice != null) filter.price.$gte = minPrice;
    if (maxPrice != null) filter.price.$lte = maxPrice;
  }

  const { items, pagination } = await paginate({
    model: Product,
    filter,
    sort: PRODUCT_SORT_OPTIONS[sort],
    select: "-updatedAt -__v",
    populate: [
      { path: "category", select: "name slug" },
      { path: "seller", select: "name" },
    ],
    page,
    limit,
  });

  return { products: items, pagination };
};
