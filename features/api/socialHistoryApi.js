import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi4";

export const socialHistoryApi = createApi({
  reducerPath: "socialHistoryApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["socialHistory"],
  endpoints: (builder) => ({
    addSocialHistory: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_SocialHistory",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["socialHistory"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    updateSocialHistory: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_SocialHistory",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["socialHistory"],
    }),
    socialHistoryById: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_SocialHistory/patient/${id}`,
        method: "GET",
      }),
      providesTags: ["socialHistory"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
  }),
});

export const {
  useAddSocialHistoryMutation,
  useUpdateSocialHistoryMutation,
  useSocialHistoryByIdQuery,
} = socialHistoryApi;
