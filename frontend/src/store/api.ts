import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Order, Paginated, Product } from '@/types/api';

interface ListProductsParams {
  search?: string;
  page?: number;
  limit?: number;
}

/** O que o backend recebe na compra: nada de preço, que vem sempre do banco. */
interface OrderItemInput {
  productId: number;
  quantity: number;
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  // As tags ligam uma alteração às listas que ela afeta: ao invalidar, o RTK Query busca de novo.
  tagTypes: ['Products', 'Orders'],
  // O estoque muda com as compras de outras pessoas, então cada visita à tela busca dados novos.
  refetchOnMountOrArgChange: true,
  endpoints: (build) => ({
    getProducts: build.query<Paginated<Product>, ListProductsParams>({
      query: ({ search, ...params }) => ({
        url: '/products',
        params: { ...params, ...(search ? { search } : {}) },
      }),
      providesTags: ['Products'],
    }),
    getProduct: build.query<Product, number>({
      query: (id) => `/products/${id}`,
    }),
    createOrder: build.mutation<Order, OrderItemInput[]>({
      query: (items) => ({ url: '/orders', method: 'POST', body: { items } }),
      // Uma compra recusada também indica que o estoque na tela está velho, então a lista é recarregada.
      invalidatesTags: (order) => (order ? ['Products', 'Orders'] : ['Products']),
    }),
    getOrders: build.query<Paginated<Order>, { page?: number; limit?: number }>({
      query: (params) => ({ url: '/orders', params }),
      providesTags: ['Orders'],
    }),
  }),
});

export const { useGetProductsQuery, useGetOrdersQuery, useCreateOrderMutation } = api;
