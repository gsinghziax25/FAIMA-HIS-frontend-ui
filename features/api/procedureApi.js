import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi4";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const procedureApi = createApi({
    reducerPath: "procedureApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["Procedure"],
    endpoints: (builder) => ({
        getProcedureMaster: builder.query({
            query: () => ({
                url: '/api/OPD_ProcedureMaster',
                method: 'GET',
            }),
            providesTags: ['Procedure'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),
        procedureById: builder.query({
            query: ({ id }) => ({
                url: `/api/OPD_ProcedureMaster/${id}`,
                method: 'GET',
            }),
            providesTags: ['Procedure'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),
        addProcedure: builder.mutation({
            query: (payload) => ({
                url: '/api/OPD_ProcedureMaster',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: ['Procedure'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),
        updateProcedure: builder.mutation({
            query: (payload) => ({
                url: '/api/OPD_ProcedureMaster',
                method: 'PUT',
                body: payload,
            }),
            invalidatesTags: ['Procedure'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),

    }),
});

export const {
    useGetProcedureMasterQuery,
    useProcedureByIdQuery,
    useAddProcedureMutation,
    useUpdateProcedureMutation,
} = procedureApi;