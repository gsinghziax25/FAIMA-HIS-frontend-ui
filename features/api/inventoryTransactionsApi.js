import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi8";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const inventoryTransactionsApi = createApi({
  reducerPath: "inventoryTransactionsApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "IndentItem",
    "IndentMaster",
    "IndentLedger",
    "PurchaseOrder",
    "PurchaseOrderItem",
  ],
  endpoints: (builder) => ({
    getAllIndentItems: builder.query({
      query: (params) => ({
        url: `/api/IndentItem?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["IndentItem"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    getIndentsViewDetails: builder.query({
      query: (indentNumber) => ({
        url: `/api/IndentMaster/ByIndentId?${buildQueryParams({
          indentNumber,
        })}`,
        method: "GET",
      }),
    }),

    createIndentBySP: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/IndentMaster/CreateIndentBySP",
        method: "POST",
        body: payload,
      }),

      invalidatesTags: ["IndentItem"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Indent item created");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),
    saveIndentVendorsBySP: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/IndentLedger/SaveIndentVendorBySP",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["IndentLedger"],
    }),
    updateIndentBySP: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/IndentItem`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["IndentItem"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Indent item updated");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),
    getIndentItemById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/IndentItem/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      providesTags: ["IndentItem"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch (err) {
          handleApiError(err);
        }
      },
    }),
    deleteIndentItem: builder.mutation({
      query: ({ id }) => ({
        url: `/api/IndentItem/${id}`,
        method: "DELETE",
        id: id,
      }),
      invalidatesTags: ["IndentItem"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Indent item deleted");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    // ===============================
    // 🔷 INDENT MASTER APIs
    // ===============================

    getIndentMasters: builder.query({
      query: (params) => ({
        url: `/api/IndentMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["IndentMaster"],
    }),

    getIndentMasterById: builder.query({
      query: (id) => ({
        url: `/api/IndentMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["IndentMaster"],
    }),

    createIndentMaster: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/IndentMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["IndentMaster"],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Indent master created");
        } catch (err) {
          // handleApiError(err);
        }
      },
    }),

    updateIndentMaster: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/IndentMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["IndentMaster"],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Indent master updated");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    deleteIndentMaster: builder.mutation({
      query: ({ id }) => ({
        url: `/api/IndentMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["IndentMaster"],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Indent master deleted");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    // ===============================
    // 🔷 INDENT LEDGER APIs
    // ===============================

    getIndentLedgers: builder.query({
      query: () => ({
        url: "/api/IndentLedger",
        method: "GET",
      }),
      providesTags: ["IndentLedger"],
    }),

    getIndentLedgerById: builder.query({
      query: (id) => ({
        url: `/api/IndentLedger/${id}`,
        method: "GET",
      }),
      providesTags: ["IndentLedger"],
    }),

    createIndentLedger: builder.mutation({
      query: (payload) => ({
        url: "/api/IndentLedger",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["IndentLedger"],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Indent ledger created");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    updateIndentLedger: builder.mutation({
      query: (payload) => ({
        url: "/api/IndentLedger",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["IndentLedger"],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Indent ledger updated");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    deleteIndentLedger: builder.mutation({
      query: (id) => ({
        url: `/api/IndentLedger/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["IndentLedger"],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Indent ledger deleted");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    // ===============================
    // 🔷 PURCHASE ORDER APIs
    // ===============================

    getPurchaseOrders: builder.query({
      query: (params) => ({
        url: `/api/PurchaseOrder?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["PurchaseOrder"],
    }),

    getPurchaseOrderById: builder.query({
      query: (id) => ({
        url: `/api/PurchaseOrder/${id}`,
        method: "GET",
      }),
      providesTags: ["PurchaseOrder"],
    }),

    createPurchaseOrder: builder.mutation({
      query: (payload) => ({
        url: "/api/PurchaseOrder",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["PurchaseOrder"],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Purchase order created");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    updatePurchaseOrder: builder.mutation({
      query: (payload) => ({
        url: "/api/PurchaseOrder",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["PurchaseOrder"],
    }),

    deletePurchaseOrder: builder.mutation({
      query: (id) => ({
        url: `/api/PurchaseOrder/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["PurchaseOrder"],
    }),

    // ===============================
    // 🔷 PURCHASE ORDER ITEM APIs
    // ===============================

    getPurchaseOrderItems: builder.query({
      query: (params) => ({
        url: `/api/PurchaseOrderItem?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["PurchaseOrderItem"],
    }),

    getPurchaseOrderItemById: builder.query({
      query: (id) => ({
        url: `/api/PurchaseOrderItem/${id}`,
        method: "GET",
      }),
      providesTags: ["PurchaseOrderItem"],
    }),

    createPurchaseOrderItem: builder.mutation({
      query: (payload) => ({
        url: "/api/PurchaseOrderItem",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["PurchaseOrderItem"],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Purchase order item created");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    updatePurchaseOrderItem: builder.mutation({
      query: (payload) => ({
        url: "/api/PurchaseOrderItem",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["PurchaseOrderItem"],
    }),

    deletePurchaseOrderItem: builder.mutation({
      query: (id) => ({
        url: `/api/PurchaseOrderItem/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["PurchaseOrderItem"],
    }),

    sendRfqModal: builder.mutation({
      query: (payload) => ({
        url: "/api/QuotationMaster/send-rfq",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["sendRfqModal"],
    }),

    UpdateRfq: builder.mutation({
      query: (payload) => ({
        url: "/api/QuotationMaster/send-rfq",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["sendRfqModal"],
    }),

    getQuotationDetailsByNumber: builder.query({
      query: (quotationNumber) => ({
        url: `/api/QuotationMaster/GetQuotationDetails?${buildQueryParams({
          quotationNumber,
        })}`,
        method: "GET",
      }),
    }),
  }),
});

export const {
  // Indent Item
  useGetAllIndentItemsQuery,
  useSaveIndentVendorsBySPMutation,
  useCreateIndentBySPMutation,
  useUpdateIndentBySPMutation,
  useGetIndentItemByIdQuery,
  useDeleteIndentItemMutation,

  //View Indent details by id
  useGetIndentsViewDetailsQuery,

  // Indent Master
  useGetIndentMastersQuery,
  useGetIndentMasterByIdQuery,
  useCreateIndentMasterMutation,
  useUpdateIndentMasterMutation,
  useDeleteIndentMasterMutation,

  // Indent Ledger
  useGetIndentLedgersQuery,
  useGetIndentLedgerByIdQuery,
  useCreateIndentLedgerMutation,
  useUpdateIndentLedgerMutation,
  useDeleteIndentLedgerMutation,

  // Purchase Order
  useGetPurchaseOrdersQuery,
  useGetPurchaseOrderByIdQuery,
  useCreatePurchaseOrderMutation,
  useUpdatePurchaseOrderMutation,
  useDeletePurchaseOrderMutation,

  // Purchase Order Item
  useGetPurchaseOrderItemsQuery,
  useGetPurchaseOrderItemByIdQuery,
  useCreatePurchaseOrderItemMutation,
  useUpdatePurchaseOrderItemMutation,
  useDeletePurchaseOrderItemMutation,

  //Rfq modal
  useSendRfqModalMutation,
  useUpdateRfqMutation,

  //quotation details by quotation number
  useGetQuotationDetailsByNumberQuery,
} = inventoryTransactionsApi;
