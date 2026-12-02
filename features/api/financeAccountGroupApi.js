import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — Account Group / Sub-Group master (Chart-of-Accounts foundation).
// See R:\BitGallon\HIS_Server_Git\.claude\skills\finance-migration\references\frontend-integration.md
export const financeAccountGroupApi = createApi({
  reducerPath: "financeAccountGroupApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["AccountGroup", "AccountSubGroup"],
  endpoints: (builder) => ({
    accountGroups: builder.query({
      query: () => ({
        url: "/api/finance/account-groups",
        method: "GET",
      }),
      providesTags: ["AccountGroup"],
    }),
    accountGroupById: builder.query({
      query: (id) => ({
        url: `/api/finance/account-groups/${id}`,
        method: "GET",
      }),
      providesTags: ["AccountGroup"],
    }),
    createAccountGroup: builder.mutation({
      query: (payload) => ({
        url: "/api/finance/account-groups",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["AccountGroup"],
    }),
    updateAccountGroup: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/api/finance/account-groups/${id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["AccountGroup"],
    }),
    deleteAccountGroup: builder.mutation({
      query: (id) => ({
        url: `/api/finance/account-groups/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AccountGroup"],
    }),

    subGroupsByGroup: builder.query({
      query: (groupId) => ({
        url: `/api/finance/account-groups/${groupId}/sub-groups`,
        method: "GET",
      }),
      providesTags: ["AccountSubGroup"],
    }),
    createAccountSubGroup: builder.mutation({
      query: (payload) => ({
        url: "/api/finance/account-groups/sub-groups",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["AccountSubGroup", "AccountGroup"],
    }),
    updateAccountSubGroup: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/api/finance/account-groups/sub-groups/${id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["AccountSubGroup", "AccountGroup"],
    }),
    deleteAccountSubGroup: builder.mutation({
      query: (id) => ({
        url: `/api/finance/account-groups/sub-groups/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AccountSubGroup", "AccountGroup"],
    }),
  }),
});

export const {
  useAccountGroupsQuery,
  useAccountGroupByIdQuery,
  useCreateAccountGroupMutation,
  useUpdateAccountGroupMutation,
  useDeleteAccountGroupMutation,
  useSubGroupsByGroupQuery,
  useCreateAccountSubGroupMutation,
  useUpdateAccountSubGroupMutation,
  useDeleteAccountSubGroupMutation,
} = financeAccountGroupApi;
