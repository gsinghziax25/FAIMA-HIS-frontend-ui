import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseApi2";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const departmentApi = createApi({
  reducerPath: "departmentApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Department"],
  endpoints: (builder) => ({
    // GET /api/HIS_Department
    departments: builder.query({
      query: ({
        PageNumber = 1,
        PageSize = 10,
        SearchTerm = "",
        FromDate,
        ToDate,
      } = {}) => ({
        url: "/api/HIS_Department",
        method: "GET",
        params: {
          PageNumber,
          PageSize,
          SearchTerm,
          FromDate,
          ToDate,
        },
      }),
      providesTags: ["Department"],
    }),
    getDepartmentsList: builder.query({
      query: ({ search = "", pageNumber = 1, pageSize = 10 }) => {
        const params = new URLSearchParams({
          PageNumber: pageNumber.toString(),
          PageSize: pageSize.toString(),
        });

        if (search?.trim()) {
          params.append("SearchTerm", search);
        }

        return `/api/HIS_Department?${params.toString()}`;
      },
    }),
    // GET /api/HIS_Department/{id}
    departmentById: builder.query({
      query: ({ id }) => ({
        url: `/api/HIS_Department/${id}`,
        method: "GET",
      }),
      providesTags: ["Department"],
    }),

    // GET /api/HIS_Department/active/{tenantId}
    activeDepartments: builder.query({
      query: ({ tenantId }) => ({
        url: `/api/HIS_Department/active/${tenantId}`,
        method: "GET",
      }),
      providesTags: ["Department"],
    }),

    // GET /api/HIS_Department/{departmentId}/providers
    departmentProviders: builder.query({
      query: ({ departmentId }) => ({
        url: `/api/HIS_Department/${departmentId}/providers`,
        method: "GET",
      }),
      providesTags: ["Department"],
    }),

    // POST /api/HIS_Department
    createDepartment: builder.mutation({
      query: (payload) => ({
        url: "/api/HIS_Department",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Department"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Department created successfully!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // PUT /api/HIS_Department
    updateDepartment: builder.mutation({
      query: (payload) => ({
        url: "/api/HIS_Department",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Department"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Department updated successfully!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // DELETE /api/HIS_Department/{id}
    deleteDepartment: builder.mutation({
      query: ({ id }) => ({
        url: `/api/HIS_Department/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Department"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Department deleted successfully!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),
  }),
});

export const {
  useDepartmentsQuery,
  useLazyGetDepartmentsListQuery,
  useDepartmentByIdQuery,
  useActiveDepartmentsQuery,
  useDepartmentProvidersQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
} = departmentApi;