import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { chefsApi } from './chefsApi';

const BASE = import.meta.env.VITE_API_URL;

export const orderApi = createApi({
  reducerPath: 'orderApi',
  baseQuery: fetchBaseQuery({ baseUrl: BASE }),
  tagTypes: ['Orders'],
  endpoints: (builder) => ({
    getOrders: builder.query({
      query: (params = {}) => {
        const qs = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => {
          if (v !== undefined && v !== null && v !== '') qs.set(k, v);
        });
        return `/orders?${qs.toString()}`;
      },
      providesTags: (result) =>
        result?.orders
          ? [
              ...result.orders.map((o) => ({ type: 'Orders', id: o._id })),
              { type: 'Orders', id: 'LIST' },
            ]
          : [{ type: 'Orders', id: 'LIST' }],
    }),

    updateOrderStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/orders/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: [{ type: 'Orders', id: 'LIST' }],
      async onQueryStarted({ id, status }, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(chefsApi.util.invalidateTags([{ type: 'Chefs', id: 'LIST' }]));
        } catch {}
      },
    }),
  }),
});

export const { useGetOrdersQuery, useUpdateOrderStatusMutation } = orderApi;
export default orderApi;
