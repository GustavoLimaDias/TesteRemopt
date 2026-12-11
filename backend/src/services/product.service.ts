import { Op, UniqueConstraintError } from 'sequelize';
import { ProductNameTakenError, ProductNotFoundError } from '../errors/product-errors';
import { Product } from '../models';
import { buildPageMeta, toLimitOffset } from '../utils/pagination';
import type {
  CreateProductInput,
  ListProductsQuery,
  UpdateProductInput,
} from '../validators/product.schema';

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

export async function createProduct(input: CreateProductInput): Promise<Product> {
  try {
    return await Product.create(input);
  } catch (error) {
    throw translateUniqueNameError(error, input.name);
  }
}

export async function updateProduct(id: number, input: UpdateProductInput): Promise<Product> {
  const product = await getProduct(id);
  try {
    return await product.update(input);
  } catch (error) {
    throw translateUniqueNameError(error, input.name ?? product.name);
  }
}

/** Quem garante o nome único é o banco. Consultar antes deixaria passar dois cadastros simultâneos. */
function translateUniqueNameError(error: unknown, name: string): unknown {
  return error instanceof UniqueConstraintError ? new ProductNameTakenError(name) : error;
}

/** No LIKE, `%` e `_` são curingas. Com a barra na frente eles valem como texto comum. */
function escapeLikeWildcards(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&');
}
