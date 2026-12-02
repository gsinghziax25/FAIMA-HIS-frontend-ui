import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi2";
import { buildQueryParams } from "./baseApi";

export const geoApi = createApi({
  reducerPath: "geoApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["geo", "geoCountry", "geoState", "geoCity", "geoResidence"],
  endpoints: (builder) => ({
    areas: builder.query({
      query: (params) => ({
        url: `/api/Area?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["geo"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    areaById: builder.query({
      query: ({ id }) => ({
        url: `/api/Area/${id}`,
        method: "GET",
      }),
      providesTags: ["geo"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    addArea: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/Area",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["geo"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    updateArea: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/Area`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["geo"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    deleteArea: builder.mutation({
      query: ({ id }) => ({
        url: `/api/Area/${id}`,
        method: "DELETE",
        body: id,
      }),
      invalidatesTags: ["geo"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    areaListAll: builder.query({
      query: () => ({
        url: `/api/Area/List-All`,
        method: "GET",
      }),
      providesTags: ["geoCountry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    areaArea: builder.query({
      query: ({ id }) => ({
        url: `/api/Area/Area/${id}`,
        method: "GET",
      }),
      providesTags: ["geoCountry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    city: builder.query({
      query: (params) => ({
        url: `/api/City?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["geoCity"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    cityById: builder.query({
      query: ({ id }) => ({
        url: `/api/City/${id}`,
        method: "GET",
      }),
      providesTags: ["geoCity"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    addCity: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/City",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["geoCity"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    updateCity: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/City",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["geoCity"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    deleteCity: builder.mutation({
      query: ({ id }) => ({
        url: `/api/City/${id}`,
        method: "DELETE",
        body: id,
      }),
      invalidatesTags: ["geoCity"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    cityListAll: builder.query({
      query: () => ({
        url: `/api/City/List-All`,
        method: "GET",
      }),
      providesTags: ["geoCountry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    cityCity: builder.query({
      query: ({ id }) => ({
        url: `/api/City/City/${id}`,
        method: "GET",
      }),
      providesTags: ["geoCountry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    state: builder.query({
      query: (params) => ({
        url: `/api/State?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["geoState"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    stateById: builder.query({
      query: ({ id }) => ({
        url: `/api/State/${id}`,
        method: "GET",
      }),
      providesTags: ["geoState"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    statePost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/State",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["geoState"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    statePut: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/State",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["geoState"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    deleteState: builder.mutation({
      query: ({ id }) => ({
        url: `/api/State/${id}`,
        method: "DELETE",
        body: id,
      }),
      invalidatesTags: ["geoState"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    stateListAll: builder.query({
      query: () => ({
        url: `/api/State/List-All`,
        method: "GET",
      }),
      providesTags: ["geoCountry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    stateState: builder.query({
      query: ({ id }) => ({
        url: `/api/State/State/${id}`,
        method: "GET",
      }),
      providesTags: ["geoCountry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    residence: builder.query({
      query: (params) => ({
        url: `/api/Residency?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["geoResidence"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    residenceById: builder.query({
      query: ({ id }) => ({
        url: `/api/Residency/${id}`,
        method: "GET",
      }),
      providesTags: ["geoResidence"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    residencePost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/Residency",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["geoResidence"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    residencePut: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/Residency",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["geoResidence"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    deleteResidence: builder.mutation({
      query: ({ id }) => ({
        url: `/api/Residency/${id}`,
        method: "DELETE",
        body: id,
      }),
      invalidatesTags: ["geoResidence"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    country: builder.query({
      query: (params) => ({
        url: `/api/Country?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["geoCountry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    getCountryList: builder.query({
      query: ({ search = "", pageNumber = 1, pageSize = 10 }) => {
        const params = new URLSearchParams({
          PageNumber: pageNumber.toString(),
          PageSize: pageSize.toString(),
        });

        if (search?.trim()) {
          params.append("SearchTerm", search);
        }

        return `/api/Country?${params.toString()}`;
      },
    }),
    countryById: builder.query({
      query: ({ id }) => ({
        url: `/api/Country/${id}`,
        method: "GET",
      }),
      providesTags: ["geoCountry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    countyPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/Country",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["geoCountry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    countryPut: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/Country",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["geoCountry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    countryDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/Country/${id}`,
        method: "DELETE",
        body: id,
      }),
      invalidatesTags: ["geoCountry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    countryListAll: builder.query({
      query: () => ({
        url: `/api/Country/List-All`,
        method: "GET",
      }),
      providesTags: ["geoCountry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    countryCountry: builder.query({
      query: ({ id }) => ({
        url: `/api/Country/Country/${id}`,
        method: "GET",
      }),
      providesTags: ["geoCountry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
  }),
});

export const {
  useAreasQuery,
  useAreaByIdQuery,
  useAddAreaMutation,
  useUpdateAreaMutation,
  useDeleteAreaMutation,
  useAreaListAllQuery,
  useAreaAreaQuery,
  useCityQuery,
  useCityByIdQuery,
  useAddCityMutation,
  useUpdateCityMutation,
  useDeleteCityMutation,
  useCityListAllQuery,
  useCityCityQuery,
  useStateQuery,
  useStateByIdQuery,
  useStatePostMutation,
  useStatePutMutation,
  useDeleteStateMutation,
  useStateListAllQuery,
  useStateStateQuery,
  useResidenceQuery,
  useResidenceByIdQuery,
  useResidencePostMutation,
  useResidencePutMutation,
  useDeleteResidenceMutation,
  useCountryQuery,
  useCountryByIdQuery,
  useCountyPostMutation,
  useCountryPutMutation,
  useCountryDeleteMutation,
  useCountryListAllQuery,
  useCountryCountryQuery,
  useLazyGetCountryListQuery,
} = geoApi;
