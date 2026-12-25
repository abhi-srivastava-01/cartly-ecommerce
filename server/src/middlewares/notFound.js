import { ApiError } from "../utils/ApiError.js";

const notFound = (req, res, next) => {
  return next(
    new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`),
  );
};

export { notFound };
