import type { Pagination } from '../validators/common.schema';

export function toLimitOffset({ page, limit }: Pagination) {
  return { limit, offset: (page - 1) * limit };
}

export function buildPageMeta({ page, limit }: Pagination, total: number) {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}
