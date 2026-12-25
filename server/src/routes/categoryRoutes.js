import { Router } from "express";
import {
  getCategories,
  createCategory,
} from "../controllers/categoryController.js";
import {
  isAuthenticatedUser,
  authorizeRoles,
} from "../middlewares/authMiddleware.js";
import { zodValidate } from "../middlewares/zodValidate.js";
import { categoryValidationSchema } from "../validations/zodValidationSchema.js";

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

export default router;
