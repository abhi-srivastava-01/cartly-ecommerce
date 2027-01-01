import { Router } from "express";
import {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
  deleteProductImage,
} from "../controllers/productController.js";
import {
  isAuthenticatedUser,
  authorizeRoles,
} from "../middlewares/authMiddleware.js";
import { zodValidate, validateQuery } from "../middlewares/zodValidate.js";
import {
  productValidationSchema,
  updateProductValidationSchema,
  productQuerySchema,
} from "../validations/zodValidationSchema.js";
import upload from "../middlewares/uploadMiddleware.js";
import { MAX_PRODUCT_IMAGES } from "../constants/product.js";

const router = Router();

/**
 * @route   GET /api/products
 * @desc    Get all products
 * @access  Public
 */
router.get("/", validateQuery(productQuerySchema), getAllProducts);

/**
 * @route   POST /api/products
 * @desc    Create a new product
 * @access  Private (only authenticated users with seller or admin role)
 */
router.post(
  "/",
  isAuthenticatedUser,
  authorizeRoles("seller", "admin"),
  zodValidate(productValidationSchema),
  createProduct,
);

/**
 * @route   GET /api/products/:id
 * @desc    Get single product by ID
 * @access  Public
 */
router.get("/:id", getSingleProduct);

/**
 * @route   PUT /api/products/:id
 * @desc    Update a product by ID
 * @access  Private (only authenticated users with seller or admin role)
 */
router.put(
  "/:id",
  isAuthenticatedUser,
  authorizeRoles("seller", "admin"),
  zodValidate(updateProductValidationSchema),
  updateProduct,
);

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete a product by ID
 * @access  Private (only authenticated users with seller or admin role)
 */
router.delete(
  "/:id",
  isAuthenticatedUser,
  authorizeRoles("seller", "admin"),
  deleteProduct,
);

/**
 * @route   POST /api/products/:id/images
 * @desc    Upload up to 5 images for a product
 * @access  Private (seller or admin)
 */
router.post(
  "/:id/images",
  isAuthenticatedUser,
  authorizeRoles("seller", "admin"),
  upload.array("images", MAX_PRODUCT_IMAGES),
  uploadProductImages,
);

/**
 * @route   DELETE /api/products/:id/images/:imageId
 * @desc    Delete one image of a product
 * @access  Private (seller or admin)
 */
router.delete(
  "/:id/images/:imageId",
  isAuthenticatedUser,
  authorizeRoles("seller", "admin"),
  deleteProductImage,
);

export default router;
