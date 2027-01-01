// Admin can manage any product; a seller can manage only their own
export const canManageProduct = (product, user) =>
  user.role === "admin" || product.seller.toString() === user.id;
