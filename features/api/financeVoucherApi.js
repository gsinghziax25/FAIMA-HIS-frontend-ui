import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — the voucher engine. Separate from financeVouchersMastersApi since Voucher
// isn't a flat CRUD shape: it has a status workflow (5 action endpoints beyond plain CRUD) —
// see R:\BitGallon\HIS_Server_Git\.claude\skills\finance-migration\references\progress.md.
export const financeVoucherApi = createApi({
  reducerPath: "financeVoucherApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Voucher", "VoucherAttachment"],
  endpoints: (builder) => ({
    // Journal spreadsheet import. FormData is passed through untouched — RTK Query must not set
    // a Content-Type header here, or the multipart boundary the browser generates is lost.
    importVouchers: builder.mutation({
      query: (formData) => ({ url: "/api/finance/vouchers/import", method: "POST", body: formData }),
      invalidatesTags: ["Voucher"],
    }),

    voucherAttachments: builder.query({
      query: (voucherId) => ({ url: `/api/finance/vouchers/${voucherId}/attachments`, method: "GET" }),
      providesTags: ["VoucherAttachment"],
    }),
    uploadVoucherAttachment: builder.mutation({
      query: ({ voucherId, formData }) => ({
        url: `/api/finance/vouchers/${voucherId}/attachments`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["VoucherAttachment"],
    }),
    deleteVoucherAttachment: builder.mutation({
      query: ({ voucherId, attachmentId }) => ({
        url: `/api/finance/vouchers/${voucherId}/attachments/${attachmentId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["VoucherAttachment"],
    }),

    vouchers: builder.query({
      query: () => ({ url: "/api/finance/vouchers", method: "GET" }),
      providesTags: ["Voucher"],
    }),
    voucherById: builder.query({
      query: (id) => ({ url: `/api/finance/vouchers/${id}`, method: "GET" }),
      providesTags: ["Voucher"],
    }),
    createVoucher: builder.mutation({
      query: (payload) => ({ url: "/api/finance/vouchers", method: "POST", body: payload }),
      invalidatesTags: ["Voucher"],
    }),
    updateVoucher: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/vouchers/${id}`, method: "PUT", body: payload }),
      invalidatesTags: ["Voucher"],
    }),
    deleteVoucher: builder.mutation({
      query: (id) => ({ url: `/api/finance/vouchers/${id}`, method: "DELETE" }),
      invalidatesTags: ["Voucher"],
    }),
    submitVoucher: builder.mutation({
      query: (id) => ({ url: `/api/finance/vouchers/${id}/submit`, method: "POST" }),
      invalidatesTags: ["Voucher"],
    }),
    approveVoucher: builder.mutation({
      query: (id) => ({ url: `/api/finance/vouchers/${id}/approve`, method: "POST" }),
      invalidatesTags: ["Voucher"],
    }),
    returnVoucher: builder.mutation({
      query: ({ id, reason }) => ({ url: `/api/finance/vouchers/${id}/return`, method: "POST", body: { reason } }),
      invalidatesTags: ["Voucher"],
    }),
    postVoucher: builder.mutation({
      query: (id) => ({ url: `/api/finance/vouchers/${id}/post`, method: "POST" }),
      invalidatesTags: ["Voucher"],
    }),
    cancelVoucher: builder.mutation({
      query: ({ id, reason }) => ({ url: `/api/finance/vouchers/${id}/cancel`, method: "POST", body: { reason } }),
      invalidatesTags: ["Voucher"],
    }),
    clearCheque: builder.mutation({
      query: ({ voucherId, chequeId, clearedOn, reconciliationNo }) => ({
        url: `/api/finance/vouchers/${voucherId}/cheques/${chequeId}/clear`,
        method: "POST",
        body: { clearedOn, reconciliationNo },
      }),
      invalidatesTags: ["Voucher"],
    }),
  }),
});

export const {
  useVouchersQuery,
  useVoucherByIdQuery,
  useCreateVoucherMutation,
  useUpdateVoucherMutation,
  useDeleteVoucherMutation,
  useSubmitVoucherMutation,
  useApproveVoucherMutation,
  useReturnVoucherMutation,
  usePostVoucherMutation,
  useCancelVoucherMutation,
  useClearChequeMutation,
  useImportVouchersMutation,
  useVoucherAttachmentsQuery,
  useUploadVoucherAttachmentMutation,
  useDeleteVoucherAttachmentMutation,
} = financeVoucherApi;
