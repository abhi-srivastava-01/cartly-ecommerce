import { asyncHandler } from "../utils/asyncHandler.js";
import { Product } from "../models/productModel.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import mongoose from "mongoose";
import { Category } from "../models/categoryModel.js";
import { getProducts } from "../services/productService.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../services/cloudinaryService.js";
import { MAX_PRODUCT_IMAGES } from "../constants/product.js";
import { canManageProduct } from "../utils/permissions.js";

// Create a new product
export const createProduct = asyncHandler(async (req, res, next) => {
  const productData = { ...req.body };
  productData.seller = req.user._id;

  const category = await Category.findOne({
    _id: productData.category,
    isActive: true,
  });

  if (!category) {
    return next(new ApiError(400, "Invalid or inactive category"));
  }

  const product = await Product.create(productData);

  return res
    .status(201)
    .json(new ApiResponse("Product created successfully", product));
});

// Get all products (search, filter, sort, pagination)
export const getAllProducts = asyncHandler(async (req, res) => {
  const result = await getProducts(req.validatedQuery);

  return res
    .status(200)
    .json(new ApiResponse("Products retrieved successfully", result));
});

// Get a single product by ID
export const getSingleProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new ApiError(400, "Invalid product id"));
  }

  const products = await Product.find()
    .select("-createdAt -updatedAt -__v")
    .populate("category", "name slug")
    .populate("seller", "name");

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

  if (!canManageProduct(updatedProduct, req.user)) {
    return next(new ApiError(403, "You can update only your products"));
  }

  if (req.body.category) {
    const category = await Category.findOne({
      _id: req.body.category,
      isActive: true,
    });

    if (!category) {
      return next(new ApiError(400, "Invalid or inactive category"));
    }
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

  if (!canManageProduct(product, req.user)) {
    return next(new ApiError(403, "You can delete only your products"));
  }

  const publicIds = product.images.map((image) => image.public_id);

  await product.deleteOne();
  await Promise.all(
    publicIds.map((publicId) => deleteFromCloudinary(publicId)),
  );

  return res.status(200).json(new ApiResponse("Delete successfully"));
});

// Upload images for a product (seller only)
export const uploadProductImages = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new ApiError(400, "Invalid product id"));
  }

  const product = await Product.findById(id);

  if (!product) {
    return next(new ApiError(404, "Product not found"));
  }

  if (!canManageProduct(product, req.user)) {
    return next(new ApiError(403, "You can update only your products"));
  }

  if (!req.files || req.files.length === 0) {
    return next(new ApiError(400, "At least one image is required"));
  }

  if (product.images.length + req.files.length > MAX_PRODUCT_IMAGES) {
    return next(
      new ApiError(
        400,
        `A product can have at most ${MAX_PRODUCT_IMAGES} images`,
      ),
    );
  }

  const results = await Promise.all(
    req.files.map((file) => uploadToCloudinary(file.buffer, "products")),
  );

  product.images.push(
    ...results.map((result) => ({
      url: result.secure_url,
      public_id: result.public_id,
    })),
  );

  await product.save();

  return res
    .status(200)
    .json(new ApiResponse("Images uploaded successfully", product.images));
});

// Delete a single image of a product (seller only)
export const deleteProductImage = asyncHandler(async (req, res, next) => {
  const { id, imageId } = req.params;

  if (
    !mongoose.Types.ObjectId.isValid(id) ||
    !mongoose.Types.ObjectId.isValid(imageId)
  ) {
    return next(new ApiError(400, "Invalid product or image id"));
  }

  const product = await Product.findById(id);

  if (!product) {
    return next(new ApiError(404, "Product not found"));
  }

  if (!canManageProduct(product, req.user)) {
    return next(new ApiError(403, "You can update only your products"));
  }

  const image = product.images.id(imageId);

  if (!image) {
    return next(new ApiError(404, "Image not found"));
  }

  const { public_id } = image;

  // pehle database, phir Cloudinary
  product.images.pull(imageId);
  await product.save();
  await deleteFromCloudinary(public_id);

  return res
    .status(200)
    .json(new ApiResponse("Image deleted successfully", product.images));
});
