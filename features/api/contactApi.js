import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi6";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const contactApi = createApi({
    reducerPath: "contactApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["Contact", "Account"],
    endpoints: (builder) => ({

        // ================= Contacts =================

        contacts: builder.query({
            query: () => ({
                url: "/api/Contact",
                method: "GET",
            }),
            providesTags: ["Contact"],
        }),

        contactById: builder.query({
            query: ({ id }) => ({
                url: `/api/Contact/${id}`,
                method: "GET",
            }),
            providesTags: ["Contact"],
        }),

        contactsByAccount: builder.query({
            query: ({ accountId }) => ({
                url: `/api/Contact/by-account/${accountId}`,
                method: "GET",
            }),
            providesTags: ["Contact"],
        }),

        contactsByLead: builder.query({
            query: ({ leadId }) => ({
                url: `/api/Contact/by-lead/${leadId}`,
                method: "GET",
            }),
            providesTags: ["Contact"],
        }),

        createContact: builder.mutation({
            query: (payload) => ({
                url: "/api/Contact",
                method: "POST",
                body: payload,
                headers: {
                    "Content-Type": "application/json",
                },
            }),
            invalidatesTags: ["Contact"],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    await queryFulfilled;
                    handleApiSuccess({
                        en: "Contact created successfully!",
                        ar: "تم إنشاء جهة الاتصال بنجاح!",
                    });
                } catch (error) {
                    handleApiError(error);
                }
            },
        }),

        updateContact: builder.mutation({
            query: (payload) => ({
                url: "/api/Contact",
                method: "PUT",
                body: payload,
                headers: {
                    "Content-Type": "application/json",
                },
            }),
            invalidatesTags: ["Contact"],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    await queryFulfilled;
                    handleApiSuccess({
                        en: "Contact updated successfully!",
                        ar: "تم تحديث جهة الاتصال بنجاح!",
                    });
                } catch (error) {
                    handleApiError(error);
                }
            },
        }),

        deleteContact: builder.mutation({
            query: ({ id }) => ({
                url: `/api/Contact/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Contact"],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    await queryFulfilled;
                    handleApiSuccess({
                        en: "Contact deleted successfully!",
                        ar: "تم حذف جهة الاتصال بنجاح!",
                    });
                } catch (error) {
                    handleApiError(error);
                }
            },
        }),


        // ================= Account =================

        accounts: builder.query({
            query: () => ({
                url: "/api/Account",
                method: "GET",
            }),
            providesTags: ["Account"],
        }),

        accountById: builder.query({
            query: ({ id }) => ({
                url: `/api/Account/${id}`,
                method: "GET",
            }),
            providesTags: ["Account"],
        }),

        accountsByOwner: builder.query({
            query: ({ ownerId }) => ({
                url: `/api/Account/by-owner/${ownerId}`,
                method: "GET",
            }),
            providesTags: ["Account"],
        }),

        createAccount: builder.mutation({
            query: (payload) => ({
                url: "/api/Account",
                method: "POST",
                body: payload,
                headers: {
                    "Content-Type": "application/json",
                },
            }),
            invalidatesTags: ["Account"],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    await queryFulfilled;
                    handleApiSuccess({
                        en: "Account created successfully!",
                        ar: "تم إنشاء الحساب بنجاح!",
                    });
                } catch (error) {
                    handleApiError(error);
                }
            },
        }),

        updateAccount: builder.mutation({
            query: (payload) => ({
                url: "/api/Account",
                method: "PUT",
                body: payload,
                headers: {
                    "Content-Type": "application/json",
                },
            }),
            invalidatesTags: ["Account"],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    await queryFulfilled;
                    handleApiSuccess({
                        en: "Account updated successfully!",
                        ar: "تم تحديث الحساب بنجاح!",
                    });
                } catch (error) {
                    handleApiError(error);
                }
            },
        }),

        deleteAccount: builder.mutation({
            query: ({ id }) => ({
                url: `/api/Account/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Account"],
            async onQueryStarted(arg, { queryFulfilled }) {
                try {
                    await queryFulfilled;
                    handleApiSuccess({
                        en: "Account deleted successfully!",
                        ar: "تم حذف الحساب بنجاح!",
                    });
                } catch (error) {
                    handleApiError(error);
                }
            },
        }),

    }),
});

export const {
    useContactsQuery,
    useContactByIdQuery,
    useContactsByAccountQuery,
    useContactsByLeadQuery,
    useCreateContactMutation,
    useUpdateContactMutation,
    useDeleteContactMutation,

    useAccountsQuery,
    useAccountByIdQuery,
    useAccountsByOwnerQuery,
    useCreateAccountMutation,
    useUpdateAccountMutation,
    useDeleteAccountMutation,
} = contactApi;