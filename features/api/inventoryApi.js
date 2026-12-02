import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi7";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const inventoryTypeApi = createApi({
  reducerPath: "inventoryApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "inventoryType",
    "InventoryItems",
    "inventoryServiceItem",
    "LowStockItem",
  ],
  endpoints: (builder) => ({
    getAllInventoryCategory: builder.query({
      query: (params) => ({
        url: `/api/ItemCategory?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryCategory: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemCategory`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryCategory: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemCategory`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryCategoryById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemCategory/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryCategory: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemCategory/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    ///////////////////////////////// For Inventory Group Item API ////////////////////////////////
    getAllInventoryGroup: builder.query({
      query: (params) => ({
        url: `/api/ItemGroup?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryGroup: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemGroup`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryGroup: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemGroup`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryGroupById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemGroup/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryGroup: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemGroup/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    ///////////////////////////////// For Inventory HSN code Group Item API ////////////////////////////////
    getAllInventoryHSNCode: builder.query({
      query: (params) => ({
        url: `/api/ItemHSNCode?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryHSNCode: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemHSNCode`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryHSNCode: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemHSNCode`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryHSNCodeById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemHSNCode/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryHSNCode: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemHSNCode/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    ///////////////////////////////// For Inventory Item Batch API ////////////////////////////////

    getAllInventoryItemBatch: builder.query({
      query: (params) => ({
        url: `/api/ItemBatch?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryItemBatch: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemBatch`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryItemBatch: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemBatch`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryItemBatchById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemBatch/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryItemBatch: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemBatch/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getAllInventoryItems: builder.query({
      query: (params) => ({
        url: `api/ItemMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["InventoryItems"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryItems: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemMaster`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["InventoryItems"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryItems: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["InventoryItems"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryItemsById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemMaster/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      providesTags: ["InventoryItems"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryItems: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemMaster/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["InventoryItems"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    // ===================== INVENTORY SERVICE ITEM =====================

    getInventoryServiceItems: builder.query({
      query: () => ({
        url: "/api/InventoryServiceItem",
        method: "GET",
      }),
      providesTags: ["inventoryServiceItem"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    getInventoryServiceItemById: builder.query({
      query: ({ id }) => ({
        url: `/api/InventoryServiceItem/${id}`,
        method: "GET",
      }),
      providesTags: ["inventoryServiceItem"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    getInventoryServiceItemsBySubService: builder.query({
      query: ({ subServiceId }) => ({
        url: `/api/InventoryServiceItem/by-subservice/${subServiceId}`,
        method: "GET",
      }),
      providesTags: ["inventoryServiceItem"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    addInventoryServiceItem: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InventoryServiceItem",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryServiceItem"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Service item added");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    editInventoryServiceItem: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/InventoryServiceItem",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryServiceItem"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Service item updated");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    deleteInventoryServiceItem: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InventoryServiceItem/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["inventoryServiceItem"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Service item deleted");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    ///////////////////////////////// For Inventory ItemVendor  API ////////////////////////////////

    getAllInventoryItemVendor: builder.query({
      query: (params) => ({
        url: `/api/ItemVSVendor?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryItemVendor: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemVSVendor`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryItemVendor: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemVSVendor`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryItemVendor: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemVSVendor/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryItemVendorById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemVSVendor/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    ///////////////////////////////// For Inventory VendorMaster  API ////////////////////////////////
    getAllInventoryVendorMaster: builder.query({
      query: (params) => ({
        url: `/api/VendorMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryVendorMaster: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/VendorMaster`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryVendorMaster: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/VendorMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryVendor: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/InventoryVendorMaster/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryVendorMasterById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/VendorMaster/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getAllInventoryVendorMasterListAll: builder.query({
      query: () => ({
        url: "/api/InventoryVendorMaster/list-all",
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getAllInventoryVendorMasterByid: builder.query({
      query: () => ({
        url: "/api/InventoryVendorMaster/By-id",
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getAllInventoryVendorMasterSearch: builder.query({
      query: () => ({
        url: "/api/InventoryVendorMaster/search",
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    ///////////////////////////////// For Inventory PurchaseOrder  API ////////////////////////////////

    getAllInventoryPurchaseOrder: builder.query({
      query: () => ({
        url: "/api/InventoryPurchaseOrder",
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryPurchaseOrder: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InventoryPurchaseOrder`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryPurchaseOrder: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InventoryPurchaseOrder`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryPurchaseOrderById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/InventoryPurchaseOrder/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryPurchaseOrder: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/InventoryPurchaseOrder/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    ///////////////////////////////// For Inventory PurchaseOrderItem  API ////////////////////////////////

    getAllInventoryPurchaseOrderItem: builder.query({
      query: () => ({
        url: "/api/InventoryPurchaseOrderItem",
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryPurchaseOrderItem: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InventoryPurchaseOrderItem`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryPurchaseOrderItem: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/InventoryPurchaseOrderItem`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryPurchaseOrderItemById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/InventoryPurchaseOrderItem/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryPurchaseOrderItem: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/InventoryPurchaseOrderItem/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    ///////////////////////////////// For Inventory ReturnType  API ////////////////////////////////

    getAllInventoryReturnType: builder.query({
      query: () => ({
        url: "/api/ItemReturnType",
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryReturnType: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemReturnType`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryReturnType: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemReturnType`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryReturnTypeById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemReturnType/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryReturnType: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemReturnType/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    ///////////////////////////////// For Inventory Schedule  API ////////////////////////////////

    getAllInventorySchedule: builder.query({
      query: () => ({
        url: "/api/ItemSchedule",
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventorySchedule: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemSchedule`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventorySchedule: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemSchedule`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryScheduleById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemSchedule/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventorySchedule: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemSchedule/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    ///////////////////////////////// For Inventory Section  API ////////////////////////////////

    getAllInventorySection: builder.query({
      query: () => ({
        url: "/api/ItemSection",
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventorySection: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemSection`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventorySection: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemSection`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventorySectionById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemSection/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventorySection: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemSection/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    ///////////////////////////////// For Inventory Stock  API ////////////////////////////////

    getAllInventoryStock: builder.query({
      query: (params) => ({
        url: `/api/ItemStock?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryStock: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemStock`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryStock: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemStock`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryStockById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemStock/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryStock: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemStock/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    //////////////////////////////// For Inventory Unit API ////////////////////////////////

    getAllInventoryUnit: builder.query({
      query: (params) => ({
        url: `/api/ItemUnit?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryUnit: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemUnit`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryUnit: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemUnit`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryUnitById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemUnit/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryUnit: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemUnit/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    //////////////////////////////// For Inventory Stock Type API ////////////////////////////////

    getAllInventoryStockType: builder.query({
      query: () => ({
        url: "/api/ItemStockType",
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryStockType: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemStockType`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryStockType: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemStockType`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryStockTypeById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemStockType/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryStockType: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemStockType/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    //////////////////////////////// For Inventory Storage Condition API ////////////////////////////////

    getAllInventoryStorageCondition: builder.query({
      query: () => ({
        url: "/api/ItemStorageCondition",
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryStorageCondition: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemStorageCondition`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryStorageCondition: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemStorageCondition`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryStorageConditionById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemStorageCondition/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryStorageCondition: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemStorageCondition/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    //////////////////////////////// For Inventory Type API ////////////////////////////////

    getAllInventoryType: builder.query({
      query: () => ({
        url: "/api/ItemType",
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    createInventoryType: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemType`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    updateInventoryType: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ItemType`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getInventoryTypeById: builder.query({
      query: ({ payload, id }) => ({
        url: `/api/ItemType/${id}`,
        method: "GET",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    deleteInventoryType: builder.mutation({
      query: ({ payload, id }) => ({
        url: `/api/ItemType/${id}`,
        method: "DELETE",
        id: id,
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    /////////////////////////////// For Inventory VendorTypeMaster API ////////////////////////////////

    getAllInventoryVendorTypeMaster: builder.query({
      query: (params) => ({
        url: `/api/VendorTypeMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    getInventoryVendorTypeMasterById: builder.query({
      query: ({ id }) => ({
        url: `/api/VendorTypeMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    getLowStockItems: builder.query({
      query: (params) => ({
        url: "/api/ItemMaster/low-stock",
        method: "GET",
      }),
      providesTags: ["LowStockItem"],
    }),

    createInventoryVendorTypeMaster: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/VendorTypeMaster`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Vendor type created");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    updateInventoryVendorTypeMaster: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/VendorTypeMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Vendor type updated");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    deleteInventoryVendorTypeMaster: builder.mutation({
      query: ({ id }) => ({
        url: `/api/VendorTypeMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["inventoryType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Vendor type deleted");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),
  }),
});

// ===================== EXPORT HOOKS =====================

export const {
  useGetAllInventoryCategoryQuery,
  useCreateInventoryCategoryMutation,
  useUpdateInventoryCategoryMutation,
  useDeleteInventoryCategoryMutation,
  useGetInventoryCategoryByIdQuery,
  ///////////////////////////////// For Inventory Group Item API ////////////////////////////////
  useGetAllInventoryGroupQuery,
  useCreateInventoryGroupMutation,
  useUpdateInventoryGroupMutation,
  useDeleteInventoryGroupMutation,
  useGetInventoryGroupByIdQuery,
  ///////////////////////////////// For Inventory HSN code Group Item API ////////////////////////////////
  useGetAllInventoryHSNCodeQuery,
  useCreateInventoryHSNCodeMutation,
  useUpdateInventoryHSNCodeMutation,
  useDeleteInventoryHSNCodeMutation,
  useGetInventoryHSNCodeByIdQuery,
  ///////////////////////////////// For Inventory Item Batch API ////////////////////////////////
  useGetAllInventoryItemBatchQuery,
  useCreateInventoryItemBatchMutation,
  useUpdateInventoryItemBatchMutation,
  useDeleteInventoryItemBatchMutation,
  useGetInventoryItemBatchByIdQuery,
  ///////////////////////////////// For Inventory Items  API ////////////////////////////////
  useGetAllInventoryItemsQuery,
  useLazyGetAllInventoryItemsQuery,
  useCreateInventoryItemsMutation,
  useUpdateInventoryItemsMutation,
  useDeleteInventoryItemsMutation,
  useGetInventoryItemsByIdQuery,

  // Inventory Service Items
  useGetInventoryServiceItemsQuery,
  useGetInventoryServiceItemByIdQuery,
  useGetInventoryServiceItemsBySubServiceQuery,
  useAddInventoryServiceItemMutation,
  useEditInventoryServiceItemMutation,
  useDeleteInventoryServiceItemMutation,

  ///////////////////////////////// For Inventory ItemVendor  API ////////////////////////////////
  useGetAllInventoryItemVendorQuery,
  useCreateInventoryItemVendorMutation,
  useUpdateInventoryItemVendorMutation,
  useDeleteInventoryItemVendorMutation,
  useGetInventoryItemVendorByIdQuery,

  ///////////////////////////////// For Inventory VendorMaster  API ////////////////////////////////
  useGetAllInventoryVendorMasterQuery,
  useCreateInventoryVendorMasterMutation,
  useUpdateInventoryVendorMasterMutation,
  useDeleteInventoryVendorMutation,
  useGetInventoryVendorMasterByIdQuery,
  useGetAllInventoryVendorMasterListAllQuery,
  useGetAllInventoryVendorMasterByidQuery,
  useGetAllInventoryVendorMasterSearchQuery,

  ///////////////////////////////// For Inventory PurchaseOrder  API ////////////////////////////////
  useGetAllInventoryPurchaseOrderQuery,
  useCreateInventoryPurchaseOrderMutation,
  useUpdateInventoryPurchaseOrderMutation,
  useDeleteInventoryPurchaseOrderMutation,
  useGetInventoryPurchaseOrderByIdQuery,

  ///////////////////////////////// For Inventory PurchaseOrderItem  API ////////////////////////////////
  useGetAllInventoryPurchaseOrderItemQuery,
  useCreateInventoryPurchaseOrderItemMutation,
  useUpdateInventoryPurchaseOrderItemMutation,
  useDeleteInventoryPurchaseOrderItemMutation,
  useGetInventoryPurchaseOrderItemByIdQuery,

  ///////////////////////////////// For Inventory ReturnType  API ////////////////////////////////
  useGetAllInventoryReturnTypeQuery,
  useCreateInventoryReturnTypeMutation,
  useUpdateInventoryReturnTypeMutation,
  useDeleteInventoryReturnTypeMutation,
  useGetInventoryReturnTypeByIdQuery,

  ///////////////////////////////// For Inventory Schedule  API ////////////////////////////////
  useGetAllInventoryScheduleQuery,
  useCreateInventoryScheduleMutation,
  useUpdateInventoryScheduleMutation,
  useDeleteInventoryScheduleMutation,
  useGetInventoryScheduleByIdQuery,

  ///////////////////////////////// For Inventory Section  API ////////////////////////////////
  useGetAllInventorySectionQuery,
  useCreateInventorySectionMutation,
  useUpdateInventorySectionMutation,
  useDeleteInventorySectionMutation,
  useGetInventorySectionByIdQuery,

  ///////////////////////////////// For Inventory Stock  API ////////////////////////////////

  useGetAllInventoryStockQuery,
  useCreateInventoryStockMutation,
  useUpdateInventoryStockMutation,
  useDeleteInventoryStockMutation,
  useGetInventoryStockByIdQuery,

  ///////////////////////////////// For Inventory Unit  API ////////////////////////////////
  useGetAllInventoryUnitQuery,
  useCreateInventoryUnitMutation,
  useUpdateInventoryUnitMutation,
  useDeleteInventoryUnitMutation,
  useGetInventoryUnitByIdQuery,

  ///////////////////////////////// For Inventory Stock Type  API ////////////////////////////////

  useCreateInventoryStockTypeMutation,
  useGetAllInventoryStockTypeQuery,
  useUpdateInventoryStockTypeMutation,
  useDeleteInventoryStockTypeMutation,
  useGetInventoryStockTypeByIdQuery,

  ///////////////////////////////// For Inventory Storage Condition  API ////////////////////////////////

  useGetAllInventoryStorageConditionQuery,
  useCreateInventoryStorageConditionMutation,
  useUpdateInventoryStorageConditionMutation,
  useDeleteInventoryStorageConditionMutation,
  useGetInventoryStorageConditionByIdQuery,

  ///////////////////////////////// For Inventory Type  API ////////////////////////////////

  useGetAllInventoryTypeQuery,
  useCreateInventoryTypeMutation,
  useUpdateInventoryTypeMutation,
  useDeleteInventoryTypeMutation,
  useGetInventoryTypeByIdQuery,

  /////////////////////////////// For Inventory VendorTypeMaster API ////////////////////////////////

  useGetAllInventoryVendorTypeMasterQuery,
  useGetInventoryVendorTypeMasterByIdQuery,
  useCreateInventoryVendorTypeMasterMutation,
  useUpdateInventoryVendorTypeMasterMutation,
  useDeleteInventoryVendorTypeMasterMutation,

  //Low Stock Items
  useGetLowStockItemsQuery,
} = inventoryTypeApi;
