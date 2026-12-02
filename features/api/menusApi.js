import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const menusApi = createApi({
    reducerPath: "menusApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["menus"],
    endpoints: (builder) => ({
        menus: builder.query({
            query: () => ({
                url: '/api/CustomMenu',
                method: 'GET',
            }),
            providesTags: ['menus'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),
        menusById: builder.query({
            query: ({ id }) => ({
                url: `/api/CustomMenu/${id}`,
                method: 'GET',
            }),
            providesTags: ['menus'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),


    }),
});

export const {
    useMenusQuery,
    useMenusByIdQuery,
} = menusApi;