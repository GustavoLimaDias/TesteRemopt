import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Order, Paginated, Product } from '@/types/api';

interface ListProductsParams {
  search?: string;
  page?: number;
  limit?: number;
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
    getOrders: build.query<Paginated<Order>, { page?: number; limit?: number }>({
      query: (params) => ({ url: '/orders', params }),
      providesTags: ['Orders'],
    }),
  }),
});

export const { useGetProductsQuery, useGetOrdersQuery } = api;
