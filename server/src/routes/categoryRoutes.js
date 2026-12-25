import { Router } from "express";
import {
  getCategories,
  createCategory,
  updateCategory,
} from "../controllers/categoryController.js";
import {
  isAuthenticatedUser,
  authorizeRoles,
} from "../middlewares/authMiddleware.js";
import { zodValidate } from "../middlewares/zodValidate.js";
import {
  categoryValidationSchema,
  updateCategoryValidationSchema,
} from "../validations/zodValidationSchema.js";

const router = Router();

/**
 * @route   GET /api/categories
 * @desc    Get all active categories
 * @access  Public
 */
router.get("/", getCategories);

/**
 * @route   POST /api/categories
 * @desc    Create a new category
 * @access  Private (admin only)
 */
router.post(
  "/",
  isAuthenticatedUser,
  authorizeRoles("admin"),
  zodValidate(categoryValidationSchema),
  createCategory,
);

/**
 * @route   PATCH /api/categories/:id
 * @desc    Update a category (rename or activate/deactivate)
 * @access  Private (admin only)
 */
router.patch(
  "/:id",
  isAuthenticatedUser,
  authorizeRoles("admin"),
  zodValidate(updateCategoryValidationSchema),
  updateCategory,
);

export default router;
