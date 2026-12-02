import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi5";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const invoiceApi = createApi({
  reducerPath: "invoiceApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["invoice", "patientInvoice"],
  endpoints: (builder) => ({
    invoice: builder.query({
      query: (params) => ({
        url: `/api/Invoice?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceById: builder.query({
      query: ({ id }) => ({
        url: `/api/Invoice/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    // Resolves which Invoice Type applies for a department (via the DepartmentInvoiceTypeMapping
    // admin config) so the billing-desk user never has to pick a classification themselves —
    // see invoiceCreation/create/page.jsx's submit handler.
    resolveDepartmentInvoiceType: builder.query({
      query: ({ tenantId, entityId, departmentId }) => ({
        url: `/api/DepartmentInvoiceTypeMapping/resolve?tenantId=${tenantId}&entityId=${entityId}${
          departmentId ? `&departmentId=${departmentId}` : ""
        }`,
        method: "GET",
      }),
    }),

    // Manual "Generate Voucher" action — posts this invoice to Finance as a real GL voucher
    // (HIS.FinanceAPI's auto-posting engine) and records the returned voucher id on the
    // invoice. Safe to call more than once; invalidates "invoice" so invoiceById re-fetches
    // financeVoucherId immediately after.
    generateInvoiceVoucher: builder.mutation({
      query: (id) => ({
        url: `/api/Invoice/${id}/generate-voucher`,
        method: "POST",
      }),
      invalidatesTags: ["invoice"],
    }),
    invoiceCalculateById: builder.query({
      query: ({ id }) => ({
        url: `/api/Invoice/InvoiceCalculate?invoiceId=${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceCreate: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/Invoice/CreateinvoiceBySP",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
    }),
    invoiceUpdate: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/Invoice`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/Invoice/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceFormat: builder.query({
      query: () => ({
        url: "/api/InvoiceFormat",
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceFormatById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceFormat/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceFormatPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoiceFormat",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceFormatPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceFormat`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceFormatDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceFormat/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoicePaymentDetail: builder.query({
      query: () => ({
        url: "/api/InvoicePaymentDetail",
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoicePaymentDetailById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoicePaymentDetail/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoicePaymentDetailPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoicePaymentDetail",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoicePaymentDetailPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoicePaymentDetail`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoicePaymentDetailDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoicePaymentDetail/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceReturn: builder.query({
      query: (params) => ({
        url: `/api/InvoiceReturn?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceReturn/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoiceReturn/Create",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceReturn`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceReturn/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnCreate: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceReturn/Create`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnCalculate: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceReturn/ReturnCalculate?invoiceReturnId=${id}`,
        method: "GET",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnConfirm: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceReturn/Confirm?invoiceReturnId=${id}`,
        method: "POST",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnDownload: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceReturn/Download-InvoiceReturn?invoiceReturnId=${id}`,
        method: "GET",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnGetInfo: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceReturn/GetInfo/${id}`,
        method: "GET",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceReturnPaymentDetail: builder.query({
      query: () => ({
        url: "/api/InvoiceReturnPaymentDetail",
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnPaymentDetailById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceReturnPaymentDetail/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnPaymentDetailPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoiceReturnPaymentDetail",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnPaymentDetailPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceReturnPaymentDetail`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnPaymentDetailDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceReturnPaymentDetail/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceReturnService: builder.query({
      query: () => ({
        url: "/api/InvoiceReturnService",
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceReturnService/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServicePost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoiceReturnService/CreateInvoiceReturnServiceBySP",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServicePut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceReturnService`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceReturnService/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceReturnServiceCommission: builder.query({
      query: () => ({
        url: "/api/InvoiceReturnServiceCommission",
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceCommissionById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceReturnServiceCommission/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceCommissionPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoiceReturnServiceCommission",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceCommissionPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceReturnServiceCommission`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceCommissionDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceReturnServiceCommission/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceReturnServiceDiscount: builder.query({
      query: () => ({
        url: "/api/InvoiceReturnServiceDiscount",
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceDiscountById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceReturnServiceDiscount/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceDiscountPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoiceReturnServiceDiscount",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceDiscountPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceReturnServiceDiscount`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceDiscountDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceReturnServiceDiscount/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceReturnServiceTax: builder.query({
      query: () => ({
        url: "/api/InvoiceReturnServiceTax",
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceTaxById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceReturnServiceTax/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceTaxPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoiceReturnServiceTax",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceTaxPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceReturnServiceTax`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceReturnServiceTaxDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceReturnServiceTax/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceSequence: builder.query({
      query: () => ({
        url: "/api/InvoiceSequence",
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceSequenceById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceSequence/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceSequencePost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoiceSequence",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceSequencePut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceSequence`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceSequenceDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceSequence/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceService: builder.query({
      query: () => ({
        url: "/api/InvoiceService",
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceServiceInfo: builder.query({
      query: ({ id }) => ({
        url: `/api/Invoice/GetInfo?invoiceId=${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceService/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServicePost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoiceService",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServicePut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceService`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceService/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceServiceCommission: builder.query({
      query: () => ({
        url: "/api/InvoiceServiceCommission",
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceCommissionById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceServiceCommission/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceCommissionPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoiceServiceCommission",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceCommissionPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceServiceCommission`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceCommissionDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceServiceCommission/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceServiceDiscount: builder.query({
      query: () => ({
        url: "/api/InvoiceServiceDiscount",
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceDiscountById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceServiceDiscount/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceDiscountPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoiceServiceDiscount",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceDiscountPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceServiceDiscount`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceDiscountDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceServiceDiscount/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceServiceTax: builder.query({
      query: () => ({
        url: "/api/InvoiceServiceTax",
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceTaxById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceServiceTax/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceTaxPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoiceServiceTax",
        method: "POST",
        body: payload, // ✅ Wrap in dto object
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceTaxPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceServiceTax`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceServiceTaxDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceServiceTax/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoiceType: builder.query({
      query: (params) => ({
        url: `/api/InvoiceType?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceTypeById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceType/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceTypePost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InvoiceType",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceTypePut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InvoiceType`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceTypeDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InvoiceType/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    voucherType: builder.query({
      query: (params) => ({
        url: `/api/VoucherType?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    voucherTypeById: builder.query({
      query: ({ id }) => ({
        url: `/api/VoucherType/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    voucherTypePost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/VoucherType",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    voucherTypePut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/VoucherType`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    voucherTypeDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/VoucherType/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    downloadInvoice: builder.query({
      query: ({ id }) => ({
        url: `/api/Invoice/Download-Invoice?InvoiceId=${id}`, // ✅ capital I, query param
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    serviceCreate: builder.mutation({
      query: (payload) => ({
        url: "/api/InvoiceService/CreateInvoiceServiceBySP",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
    }),

    createInvoiceReturn: builder.mutation({
      query: (payload) => ({
        url: "/api/InvoiceReturnReason",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
    }),
    updateInvoiceReturn: builder.mutation({
      query: (payload) => ({
        url: "/api/InvoiceReturnReason",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["invoice"],
    }),

    invoiceReturnReason: builder.query({
      query: () => ({
        url: "/api/InvoiceReturnReason",
        method: "GET",
      }),
      providesTags: ["invoice"],
    }),
    invoiceReturnReasonById: builder.query({
      query: ({ id }) => ({
        url: `/api/InvoiceReturnReason/${id}`,
        method: "GET",
      }),
    }),

    patientInvoice: builder.query({
      query: ({ id }) => ({
        url: `/api/Invoice/GetInfo?invoiceId=${id}`,
        method: "GET",
      }),
      providesTags: (result, error, arg) => [
        "invoice",
        { type: "patientInvoice", id: arg?.id },
      ],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
  }),
});

export const {
  useCreateInvoiceReturnMutation,
  useUpdateInvoiceReturnMutation,
  useInvoiceReturnReasonQuery,
  useInvoiceReturnReasonByIdQuery,
  useInvoiceReturnQuery,
  useInvoiceQuery,
  useInvoiceByIdQuery,
  useGenerateInvoiceVoucherMutation,
  useLazyResolveDepartmentInvoiceTypeQuery,
  useInvoiceCalculateByIdQuery,
  useLazyInvoiceCalculateByIdQuery,
  useInvoiceCreateMutation,
  usePatientInvoiceQuery,
  useServiceCreateMutation,
  useInvoiceUpdateMutation,
  useInvoiceDeleteMutation,
  useInvoiceServiceDeleteMutation,
  useDownloadInvoiceQuery,

  useInvoiceFormatQuery,
  useInvoiceFormatByIdQuery,
  useInvoiceFormatPostMutation,
  useInvoiceFormatPutMutation,
  useInvoiceFormatDeleteMutation,

  useInvoicePaymentDetailQuery,
  useInvoicePaymentDetailByIdQuery,
  useInvoicePaymentDetailPostMutation,
  useInvoicePaymentDetailPutMutation,
  useInvoicePaymentDetailDeleteMutation,

  useInvoiceReturnByIdQuery,
  useInvoiceReturnPostMutation,
  useInvoiceReturnPutMutation,
  useInvoiceReturnDeleteMutation,
  useInvoiceReturnCalculateQuery,
  useInvoiceReturnConfirmMutation,
  useInvoiceReturnCreateMutation,
  useInvoiceReturnDownloadQuery,
  useInvoiceReturnGetInfoQuery,

  useInvoiceReturnPaymentDetailQuery,
  useInvoiceReturnPaymentDetailByIdQuery,
  useInvoiceReturnPaymentDetailPostMutation,
  useInvoiceReturnPaymentDetailPutMutation,
  useInvoiceReturnPaymentDetailDeleteMutation,

  useInvoiceReturnServiceQuery,
  useInvoiceReturnServiceByIdQuery,
  useInvoiceReturnServicePostMutation,
  useInvoiceReturnServicePutMutation,
  useInvoiceReturnServiceDeleteMutation,

  useInvoiceReturnServiceCommissionQuery,
  useInvoiceReturnServiceCommissionByIdQuery,
  useInvoiceReturnServiceCommissionPostMutation,
  useInvoiceReturnServiceCommissionPutMutation,
  useInvoiceReturnServiceCommissionDeleteMutation,

  useInvoiceReturnServiceDiscountQuery,
  useInvoiceReturnServiceDiscountByIdQuery,
  useInvoiceReturnServiceDiscountPostMutation,
  useInvoiceReturnServiceDiscountPutMutation,
  useInvoiceReturnServiceDiscountDeleteMutation,

  useInvoiceReturnServiceTaxQuery,
  useInvoiceReturnServiceTaxByIdQuery,
  useInvoiceReturnServiceTaxPostMutation,
  useInvoiceReturnServiceTaxPutMutation,
  useInvoiceReturnServiceTaxDeleteMutation,

  useInvoiceSequenceQuery,
  useInvoiceSequenceByIdQuery,
  useInvoiceSequencePostMutation,
  useInvoiceSequencePutMutation,
  useInvoiceSequenceDeleteMutation,

  useInvoiceServiceQuery,
  useInvoiceServiceInfoQuery,
  useLazyInvoiceServiceInfoQuery,
  useInvoiceServiceByIdQuery,
  useInvoiceServicePostMutation,
  useInvoiceServicePutMutation,

  useInvoiceServiceCommissionQuery,
  useInvoiceServiceCommissionByIdQuery,
  useInvoiceServiceCommissionPostMutation,
  useInvoiceServiceCommissionPutMutation,
  useInvoiceServiceCommissionDeleteMutation,

  useInvoiceServiceDiscountQuery,
  useInvoiceServiceDiscountByIdQuery,
  useInvoiceServiceDiscountPostMutation,
  useInvoiceServiceDiscountPutMutation,
  useInvoiceServiceDiscountDeleteMutation,

  useInvoiceServiceTaxQuery,
  useInvoiceServiceTaxByIdQuery,
  useInvoiceServiceTaxPostMutation,
  useInvoiceServiceTaxPutMutation,
  useInvoiceServiceTaxDeleteMutation,

  useInvoiceTypeQuery,
  useInvoiceTypeByIdQuery,
  useInvoiceTypePostMutation,
  useInvoiceTypePutMutation,
  useInvoiceTypeDeleteMutation,

  useVoucherTypeQuery,
  useVoucherTypeByIdQuery,
  useVoucherTypePostMutation,
  useVoucherTypePutMutation,
  useVoucherTypeDeleteMutation,
} = invoiceApi;
