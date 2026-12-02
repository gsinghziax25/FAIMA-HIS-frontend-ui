import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi2";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const taxApi = createApi({
    reducerPath: "taxApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["tax"],
    endpoints: (builder) => ({

        tax: builder.query({
            query: () => ({
                url: '/api/TaxMaster',
                method: 'GET',
            }),
            providesTags: ['tax'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),
        taxById: builder.query({
            query: ({ id }) => ({
                url: `/api/TaxMaster/${id}`,
                method: 'GET',
            }),
            providesTags: ['tax'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),
        taxPost: builder.mutation({
            query: ({ payload }) => ({
                url: '/api/TaxMaster',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: ['tax'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),
        taxPut: builder.mutation({
            query: ({ payload }) => ({
                url: '/api/TaxMaster',
                method: 'PUT',
                body: payload,
            }),
            invalidatesTags: ['tax'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),

    }),
});

export const {

    useTaxQuery,
    useTaxByIdQuery,
    useTaxPostMutation,
    useTaxPutMutation,

} = taxApi;