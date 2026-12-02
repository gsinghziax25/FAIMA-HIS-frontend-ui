import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi3";
import { buildQueryParams } from "./baseApi";

export const locationApi = createApi({
  reducerPath: "locationApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["locations", "locationsMapping"],
  endpoints: (builder) => ({
    locations: builder.query({
      query: (params) => ({
        url: `/api/LocationMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["locations"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getLocationList: builder.query({
      query: ({ search = "", pageNumber = 1, pageSize = 10 }) => {
        const params = new URLSearchParams({
          PageNumber: pageNumber.toString(),
          PageSize: pageSize.toString(),
        });

        if (search?.trim()) {
          params.append("SearchTerm", search);
        }

        return `/api/LocationMaster?${params.toString()}`;
      },
    }),
    locationById: builder.query({
      query: ({ id }) => ({
        url: `/api/LocationMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["locations"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    locationPost: builder.mutation({
      query: (payload) => ({
        url: `/api/LocationMaster`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["locations"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    locationPut: builder.mutation({
      query: (payload) => ({
        url: `/api/LocationMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["locations"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    locationMapping: builder.query({
      query: (params) => ({
        url: `/api/LocationProviderSpecialityMapping?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["locationsMapping"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    locationMappingById: builder.query({
      query: ({ id }) => ({
        url: `/api/LocationProviderSpecialityMapping/${id}`,
        method: "GET",
      }),
      providesTags: ["locationsMapping"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    locationProviderSpecialityMapping: builder.query({
      query: () => ({
        url: `/api/LocationProviderSpecialityMapping`,
        method: "GET",
      }),
      providesTags: ["locationsMapping"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    locationProviderSpecialityMappingById: builder.query({
      query: ({ id }) => ({
        url: `/api/LocationProviderSpecialityMapping/${id}`,
        method: "GET",
      }),
      providesTags: ["locationsMapping"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    locationProviderSpecialityMappingPost: builder.mutation({
      query: (payload) => ({
        url: `/api/LocationProviderSpecialityMapping`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["locationsMapping"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    locationProviderSpecialityMappingPut: builder.mutation({
      query: (payload) => ({
        url: `/api/LocationProviderSpecialityMapping`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["locationsMapping"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    locationProviderSpecialityMappingFilter: builder.query({
      query: ({ providerId, specialityId }) => {
        const params = new URLSearchParams();

        if (providerId) params.append("providerId", providerId);
        if (specialityId) params.append("specialityId", specialityId);

        return {
          url: `/api/LocationProviderSpecialityMapping/filter?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["locationsMapping"],
    }),
  }),
});

export const {
  useLocationsQuery,
  useLazyGetLocationListQuery,
  useLocationByIdQuery,
  useLocationPostMutation,
  useLocationPutMutation,

  useLocationMappingQuery,
  useLocationMappingByIdQuery,

  useLocationProviderSpecialityMappingQuery,
  useLocationProviderSpecialityMappingByIdQuery,
  useLocationProviderSpecialityMappingPostMutation,
  useLocationProviderSpecialityMappingPutMutation,
  useLocationProviderSpecialityMappingFilterQuery,
} = locationApi;
