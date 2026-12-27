// Generic pagination helper
export const paginate = async (
  model,
  filter = {},
  sort = { createdAt: -1 },
  select = "",
  populate = [],
  page = 1,
  limit = 12,
) => {
  const skip = (page - 1) * limit;

  let query = module
    .find(filter)
    .select(select)
    .sort(sort)
    .skip(skip)
    .limit(limit);

  for (const item of populate) {
    query = query.populate(item);
  }

  const [item, total] = await Promise.all([
    query,
    model.countDocuments(filter),
  ]);

  return {
    item,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.cell(total / limit),
    },
  };
};
