import { Category } from "../models/categoryModel.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";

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

// Update a category (admin only)
export const updateCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new ApiError(400, "Invalid category id"));
  }

  const category = await Category.findById(id);

  if (!category) {
    return next(new ApiError(404, "Category not found"));
  }

  if (req.body.parent && req.body.parent === id) {
    return next(new ApiError(400, "A category cannot be its own parent"));
  }

  Object.assign(category, req.body);

  await category.save();

  return res
    .status(200)
    .json(new ApiResponse("Category updated successfully", category));
});
