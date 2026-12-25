import { ApiError } from "../utils/ApiError.js";

// Global error handling middleware
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.message = err.message || "Internal Server Error";

  // Handle Mongoose duplicate key errors
  if (err.code === 11000) {
    const message = `Duplicate field value entered for ${Object.keys(err.keyValue)}. Please use another value!`;
    err = new ApiError(400, message);
  }

  // Handle Mongoose bad ObjectId errors
  if (err.name === "CastError") {
    const message = `Resource not found. Invalid ${err.path}: ${err.value}`;
    err = new ApiError(404, message);
  }

  // Handle invalid JWt token
  if (err.name === "JsonWebTokenError") {
    err = new ApiError(401, "Invalid token. Please login again");
  }

  // Handle expired JWT token
  if (err.name === "TokenExpiredError") {
    err = new ApiError(401, "Token expired. Please login again");
  }

  // Handle multer upload errors (file too large, etc.)
  if (err.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image size must be 5MB or less"
        : err.message;
    err = new ApiError(400, message);
  }

  return res.status(err.statusCode).json({
    success: false,
    message: err.message,
  });
};

export { errorHandler };
