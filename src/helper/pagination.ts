
import { Model } from 'mongoose';
import type {QueryFilter} from "mongoose"

interface PaginationOptions<T> {
  model: Model<T>;
  filter?: QueryFilter<T>;
  page: number;
  limit: number;
  sort?: Record<string, 1 | -1>;
  includeTotal?: boolean;
}

export async function paginate<T>({
  model,
  filter = {} as QueryFilter<T>,
  page,
  limit,
  sort = { _id: -1 },
  includeTotal = true,
}: PaginationOptions<T>) {
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    model
      .find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()
      .exec(),

    includeTotal
      ? model.countDocuments(filter).exec()
      : Promise.resolve(null),
  ]);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages:
        total === null ? null : Math.ceil(total / limit),
      hasNextPage:
        total === null
          ? data.length === limit
          : page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
}
