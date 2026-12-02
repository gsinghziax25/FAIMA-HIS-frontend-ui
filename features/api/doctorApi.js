import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi3";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const doctorApi = createApi({
  reducerPath: "doctorApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Doctors", "Doctors Availability"],
  endpoints: (builder) => ({
    doctors: builder.query({
      query: (params) => ({
        url: `/api/ProviderMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Doctors"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    doctorById: builder.query({
      query: ({ id }) => ({
        url: `/api/ProviderMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["Doctors"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    doctorBySubServiceId: builder.query({
      query: ({ subServiceId, pageNumber, pageSize, search }) => ({
        url: `/api/ProviderMaster/By-SubServiceId/${subServiceId}`,
        params: {
          PageNumber: pageNumber,
          PageSize: pageSize,
          SearchTerm: search?.trim() || undefined,
        },
        method: "GET",
        skipErrorToast: true,
      }),
      providesTags: ["Doctors"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    doctorAvailabilityMasterGet: builder.query({
      query: (params) => ({
        url: `/api/ProviderAvailabilityMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Doctors Availability"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log(data);
        } catch (error) {
          console.error(error);
        }
      },
    }),
    doctorAvailabilityMasterById: builder.query({
      query: ({ editDoctorConfigId }) => ({
        url: `/api/ProviderAvailabilityMaster/${editDoctorConfigId}`,
        method: "GET",
      }),
      providesTags: ["Doctors Availability"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    doctorAvailabilityMaster: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ProviderAvailabilityMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Doctors Availability"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Provider availability created successfully!",
            ar: "تم إنشاء توفر المزود بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    doctorAvailabilityMasterPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ProviderAvailabilityMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Doctors Availability"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Provider availability updated successfully!",
            ar: "تم تحديث توفر المزود بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    setDoctorAvailability: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ProviderAvailabilityMaster/set-Availability",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Doctors Availability"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Provider availability set successfully!",
            ar: "تم تعيين توفر المزود بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    doctorAvailabilityGetAll: builder.query({
      query: () => ({
        url: "/api/ProviderAvailabilityMaster/GetAll",
        method: "GET",
      }),
      providesTags: ["Doctors Availability"],
    }),

    doctorAvailabilityBySubService: builder.query({
      query: (subServiceId) => ({
        url: `/api/ProviderAvailabilityMaster/by-subservice/${subServiceId}`,
        method: "GET",
      }),
      transformResponse: (response) => response.data,
      providesTags: ["Doctors Availability"],
    }),

    providerAvailabilityBySubService: builder.query({
      query: ({ providerId, subServiceId }) => ({
        url: "/api/ProviderAvailabilityMaster/GetAll",
        method: "GET",
        skipErrorToast: true,
        params: {
          providerId,
          subServiceId,
        },
      }),
    }),

    doctorWithAvailability: builder.query({
      query: ({ providerId, subServiceId }) => ({
        url: "/api/ProviderAvailabilityMaster/GetAll",
        method: "GET",
        skipErrorToast: true,
        params: {
          providerId,
          subServiceId,
        },
      }),
    }),

    getProviderAvailability: builder.query({
      query: ({ providerId, subServiceId, day }) => ({
        url: `/api/ProviderAvailabilityMaster/provider-availability/${providerId}/dayofweek/${day}`,
        method: "GET",
        params: {
          subServiceId,
        },
      }),
      providesTags: ["Doctors Availability"],
    }),

    getProviderAvailabilityByDate: builder.query({
      query: ({ providerId, subServiceId, date }) => ({
        url: `/api/ProviderAvailabilityMaster/provider-availability-by-date/${providerId}/SubService/${subServiceId}/Date/${date}`,
        method: "GET",
      }),
      providesTags: ["Doctors Availability"],
    }),

    // Same as above, for callers (e.g. OPD follow-up booking) with no
    // sub-service in context — returns the provider's real availability for
    // the date across all sub-services.
    getProviderAvailabilityByDateAnySubService: builder.query({
      query: ({ providerId, date }) => ({
        url: `/api/ProviderAvailabilityMaster/provider-availability-by-date/${providerId}/Date/${date}`,
        method: "GET",
      }),
      providesTags: ["Doctors Availability"],
    }),

    doctorType: builder.query({
      query: (params) => ({
        url: `/api/ProviderTypeMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Doctors"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    doctorTypeById: builder.query({
      query: ({ id }) => ({
        url: `/api/ProviderTypeMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["Doctors"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    doctorTypePost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ProviderTypeMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Doctors"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Provider type created successfully!",
            ar: "تم إنشاء نوع المزود بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    doctorTypePut: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ProviderTypeMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Doctors"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Provider type updated successfully!",
            ar: "تم تحديث نوع المزود بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    createDoctor: builder.mutation({
      query: (doctorData) => ({
        url: "/api/ProviderMaster",
        method: "POST",
        body: doctorData,
      }),
      invalidatesTags: ["Doctors"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            ar: "تمت إضافة الطبيب بنجاح!",
            en: "Provider created successfully!",
          });
        } catch {}
      },
      transformErrorResponse: (response) =>
        handleApiError(
          response,
          "Failed to create provider",
          "فشل في إضافة الطبيب"
        ),
    }),

    updateDoctor: builder.mutation({
      query: ({ data }) => ({
        url: `/api/ProviderMaster`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Doctors"],
      async onQueryStarted({ id, data }, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            ar: "تم تحديث الطبيب بنجاح!",
            en: "Provider updated successfully!",
          });
        } catch {}
      },
      transformErrorResponse: (response) =>
        handleApiError(
          response,
          "Failed to update provider",
          "فشل في تحديث الطبيب"
        ),
    }),

    deleteDoctor: builder.mutation({
      query: ({ id }) => ({
        url: `/api/ProviderMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Doctors"],
      async onQueryStarted(id, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            ar: "تم حذف الطبيب بنجاح!",
            en: "Provider deleted successfully!",
          });
        } catch {}
      },
      transformErrorResponse: (response) =>
        handleApiError(
          response,
          "Failed to delete provider",
          "فشل في حذف الطبيب"
        ),
    }),

    toggleDoctorStatus: builder.mutation({
      query: (id) => ({
        url: `/api/ProviderMaster/Toggle/${id}`,
        method: "POST",
      }),
      invalidatesTags: ["Doctors"],
      async onQueryStarted(id, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            ar: "تم تغيير حالة الطبيب بنجاح!",
            en: "Provider status updated successfully!",
          });
        } catch (error) {
          handleApiError(
            error,
            "Failed to toggle provider status",
            "فشل في تغيير حالة الطبيب"
          );
        }
      },
    }),

    getProviderMasterList: builder.query({
      query: ({
        search = "",
        pageNumber = 1,
        pageSize = 10,
        providerType,
        isActive,
      }) => {
        const params = new URLSearchParams({
          PageNumber: pageNumber.toString(),
          PageSize: pageSize.toString(),
        });

        if (search?.trim()) {
          params.append("SearchTerm", search.trim());
        }

        if (providerType) params.append("ProviderType", providerType);
        if (typeof isActive === "boolean")
          params.append("IsActive", String(isActive));

        return `/api/ProviderMaster?${params.toString()}`;
      },
    }),
    getNurses: builder.query({
      query: (params = {}) => ({
        url: `/api/ProviderMaster/nurses?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Doctors"],
    }),
    getDoctors: builder.query({
      query: (params = {}) => ({
        url: `/api/ProviderMaster/doctors?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Doctors"],
    }),
  }),
});

export const {
  useDoctorsQuery,
  useLazyDoctorsQuery,
  useDoctorByIdQuery,
  useDoctorBySubServiceIdQuery,
  useLazyDoctorBySubServiceIdQuery,
  useDoctorTypeQuery,
  useDoctorTypeByIdQuery,
  useDoctorTypePostMutation,
  useDoctorTypePutMutation,
  useDoctorAvailabilityMasterGetQuery,
  useDoctorAvailabilityMasterByIdQuery,
  useDoctorAvailabilityMasterMutation,
  useDoctorAvailabilityMasterPutMutation,
  useCreateDoctorMutation,
  useUpdateDoctorMutation,
  useDeleteDoctorMutation,
  useToggleDoctorStatusMutation,
  useSetDoctorAvailabilityMutation,
  useDoctorAvailabilityGetAllQuery,
  useGetProviderAvailabilityQuery,
  useGetProviderAvailabilityByDateQuery,
  useGetProviderAvailabilityByDateAnySubServiceQuery,
  // useProviderAvailabilityBySubServiceQuery,
  useLazyProviderAvailabilityBySubServiceQuery,
  useDoctorWithAvailabilityQuery,
  useLazyGetProviderMasterListQuery,

  useDoctorAvailabilityBySubServiceQuery,

  // nurses
  useGetNursesQuery,
  useLazyGetNursesQuery,

  // doctors
  useGetDoctorsQuery,
  useLazyGetDoctorsQuery,
} = doctorApi;
