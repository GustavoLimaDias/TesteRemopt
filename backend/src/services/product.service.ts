import { Op } from 'sequelize';
import { ProductNotFoundError } from '../errors/product-errors';
import { Product } from '../models';
import { buildPageMeta, toLimitOffset } from '../utils/pagination';
import type { ListProductsQuery } from '../validators/product.schema';

export async function listProducts({ search, ...pagination }: ListProductsQuery) {
  const { rows, count } = await Product.findAndCountAll({
    where: search ? { name: { [Op.iLike]: `%${escapeLikeWildcards(search)}%` } } : {},
    order: [
      ['name', 'ASC'],
      ['id', 'ASC'],
    ],
    ...toLimitOffset(pagination),
  });

  return { data: rows, meta: buildPageMeta(pagination, count) };
}

export async function getProduct(id: number): Promise<Product> {
  const product = await Product.findByPk(id);
  if (!product) throw new ProductNotFoundError([id]);
  return product;
}

/** No LIKE, `%` e `_` são curingas. Com a barra na frente eles valem como texto comum. */
function escapeLikeWildcards(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&');
}
