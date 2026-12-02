import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi4";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const vitalApi = createApi({
    reducerPath: "vitalApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["Vitals"],
    endpoints: (builder) => ({
        getVitalTypeMaster: builder.query({
            query: (params) => ({
                url: `/api/OPD_VitalTypeMaster?${buildQueryParams(params)}`,
                method: 'GET',
            }),
            providesTags: ['Vitals'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),
        getRequiredVitals: builder.query({
            query: () => ({
                url: "/api/OPD_VitalTypeMaster/required",
                method: "GET",
            }),

            transformResponse: (response) => {
                const vitals = response?.data?.map((item) => ({
                    id: item.id,
                    code: item.code,
                    name: item.name,
                    unit: item.unit,
                    referenceRangeMin: item.referenceRangeMin,
                    referenceRangeMax: item.referenceRangeMax,
                    isRequired: item.isRequired,
                    isActive: item.isActive,
                })) ?? [];

                return {
                    totalVitals: vitals.length,
                    vitals,
                };
            },

            providesTags: ["Vitals"],

            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    await queryFulfilled;
                } catch { }
            },
        }),
        getVitalTypeMasterList: builder.query({
            query: ({ search = "", pageNumber = 1, pageSize = 10, isRequired=null }) => {
                const params = new URLSearchParams({
                    PageNumber: pageNumber.toString(),
                    PageSize: pageSize.toString(),
                });

                if (search?.trim()) {
                    params.append("SearchTerm", search);
                }

                if (isRequired !== null && isRequired !== undefined) {
                    params.append("IsRequired", String(isRequired));
                }

                return `/api/OPD_VitalTypeMaster?${params.toString()}`;
            },
        }),
        vitalTypeById: builder.query({
            query: ({ id }) => ({
                url: `/api/OPD_VitalTypeMaster/${id}`,
                method: 'GET',
            }),
            providesTags: ['Vitals'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),
        addVitalType: builder.mutation({
            query: (payload) => ({
                url: '/api/OPD_VitalTypeMaster',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: ['Vitals'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),
        updateVitalType: builder.mutation({
            query: (payload) => ({
                url: '/api/OPD_VitalTypeMaster',
                method: 'PUT',
                body: payload,
            }),
            invalidatesTags: ['Vitals'],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    const data = await queryFulfilled;
                } catch { }
            },
        }),




    }),
});

export const {
    useGetVitalTypeMasterQuery,
    useGetRequiredVitalsQuery,
    useGetVitalTypeMasterListQuery,
    useLazyGetVitalTypeMasterListQuery,
    useVitalTypeByIdQuery,
    useAddVitalTypeMutation,
    useUpdateVitalTypeMutation,
} = vitalApi;