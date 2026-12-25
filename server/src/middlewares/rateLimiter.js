import { rateLimit } from "express-rate-limit";
import { ApiError } from "../utils/ApiError.js";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minute
  limit: 10, // ek IP se kitni requests
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (req, res, next) => {
    return next(
      new ApiError(429, "Too many attempts. Please try again after 15 minutes"),
    );
  },
});

export { authLimiter };
