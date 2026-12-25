import { Category } from "../models/categoryModel.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

// Get all active categories (public)
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true })
    .select("name slug parent")
    .sort("name");

  return res
    .status(200)
    .json(new ApiResponse("Categories retrieved successfully", categories));
});

// Create a category (admin only)
export const createCategory = asyncHandler(async (req, res, next) => {
  const { name, parent } = req.body;

  if (parent) {
    const parentCategory = await Category.findById(parent);

    if (!parentCategory) {
      return next(new ApiError(404, "Parent category not found"));
    }
  }

  const category = await Category.create({ name, parent });

  return res
    .status(201)
    .json(new ApiResponse("Category created successfully", category));
});
