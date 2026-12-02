import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi12";

const paymentRequests = new WeakMap();

export function prepareMoyasarPayment(payload) {
  const request = {};
  paymentRequests.set(request, payload);
  return request;
}

export const paymentsApi = createApi({
  reducerPath: "paymentsApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["PaymentInitiate"],
  endpoints: (builder) => ({
    moyasarPayments: builder.mutation({
      extraOptions: { skipErrorNotification: true },
      async queryFn(request, _api, _options, baseQuery) {
        const body = paymentRequests.get(request);
        paymentRequests.delete(request);
        if (!body)
          return {
            error: { status: "CUSTOM_ERROR", error: "Missing payment request" },
          };

        const result = await baseQuery({
          url: "/api/payment/moyasar/payments",
          method: "POST",
          body,
        });
        if (
          result.error ||
          result.data?.success === false ||
          Number(result.data?.status) >= 400
        ) {
          const message = result.error?.data?.message ?? result.data?.message;
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: "Gateway payment request failed",
              data: typeof message === "string" ? { message } : undefined,
            },
          };
        }

        const payment = result.data?.data ?? result.data;
        return {
          data: {
            id: payment?.id ?? payment?.paymentId,
            status: payment?.status,
            callbackUrl:
              payment?.callbackUrl ??
              payment?.callback_url ??
              result.data?.callbackUrl ??
              result.data?.callback_url,
            transactionUrl:
              payment?.source?.transactionUrl ??
              payment?.source?.transaction_url ??
              payment?.transactionUrl ??
              payment?.transaction_url,
          },
        };
      },
      invalidatesTags: ["PaymentInitiate"],
    }),

    paymentInitiate: builder.mutation({
      extraOptions: { skipErrorNotification: true },
      query: (formData) => ({
        url: "/api/payments/initiate",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["PaymentInitiate"],
    }),
  }),
});

export const { useMoyasarPaymentsMutation, usePaymentInitiateMutation } =
  paymentsApi;
