import { ApiError } from "../utils/ApiError.js";

// Middleware to validate request body using Zod schemas
const zodValidate = (schema) => (req, res, next) => {
  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    const message = parsed.error.issues.map((e) => e.message).join(", ");
    return next(new ApiError(400, message));
  }

  req.body = parsed.data;
  next();
};

// Middleware to validate query params (Express 5: req.query is read-only)
const validateQuery = (schema) => (req, res, next) => {
  const parsed = schema.safeParse(req.query);

  if (!parsed.success) {
    const message = parsed.error.issues.map((e) => e.message).join(", ");
    return next(new ApiError(400, message));
  }

  req.validatedQuery = parsed.data;
  next();
};

export { zodValidate, validateQuery };
