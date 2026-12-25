import { asyncHandler } from "../utils/asyncHandler.js";
import { Product } from "../models/productModel.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import mongoose from "mongoose";

// Create a new product
export const createProduct = asyncHandler(async (req, res) => {
  const productData = { ...req.body };
  productData.seller = req.user._id;

  const product = await Product.create(productData);

  return res
    .status(201)
    .json(new ApiResponse("Product created successfully", product));
});

// Get all products
export const getAllProducts = asyncHandler(async (req, res) => {
  const products = await Product.find().select("-createdAt -updatedAt -__v");
  return res
    .status(200)
    .json(new ApiResponse("Products retrieved successfully", products));
});

// Get a single product by ID
export const getSingleProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new ApiError(400, "Invalid product id"));
  }
  const product = await Product.findById(id).select(
    "-createdAt -updatedAt -__v",
  );

  if (!product) {
    return next(new ApiError(404, "Product not found"));
  }
  return res
    .status(200)
    .json(new ApiResponse("Product retrieved successfully", product));
});

// Update a product
export const updateProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new ApiError(400, "Invalid product id"));
  }

  const updatedProduct = await Product.findById(id).select(
    "-createdAt -updatedAt -__v",
  );

  if (!updatedProduct) {
    return next(new ApiError(404, "Product not found"));
  }

  if (updatedProduct.seller.toString() !== req.user.id) {
    return next(new ApiError(403, "You can update only your products"));
  }

  Object.assign(updatedProduct, req.body);

  await updatedProduct.save();

  return res
    .status(200)
    .json(new ApiResponse("Product updated successfully", updatedProduct));
});

// delete product
export const deleteProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new ApiError(400, "Invalid product id"));
  }

  const product = await Product.findById(id);

  if (!product) {
    return next(new ApiError(404, "Product not found"));
  }

  if (product.seller.toString() !== req.user.id) {
    return next(new ApiError(403, "You can delete only your products"));
  }

  await product.deleteOne();

  return res.status(200).json(new ApiResponse("Delete successfully"));
});
