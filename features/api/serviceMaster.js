import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi3";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const serviceMasterApi = createApi({
  reducerPath: "serviceMasterApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["serviceMaster"],
  endpoints: (builder) => ({
    serviceMaster: builder.query({
      query: (params) => ({
        url: `/api/ServiceMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    serviceMasterById: builder.query({
      query: ({ id }) => ({
        url: `/api/ServiceMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    serviceMasterPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ServiceMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "Service created successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    serviceMasterPUT: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ServiceMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "Service updated successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    serviceMasterDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/ServiceMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "Service deleted successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    serviceMasterBySpecialityId: builder.query({
      query: (specialityId) => ({
        url: `/api/ServiceMaster/Speciality/${specialityId}`,
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    subServiceMaster: builder.query({
      query: (params) => ({
        url: `/api/SubServiceMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getSubServiceMasterList: builder.query({
      query: ({ search = "", pageNumber = 1, pageSize = 10 }) => {
        const params = new URLSearchParams({
          PageNumber: pageNumber.toString(),
          PageSize: pageSize.toString(),
        });

        if (search?.trim()) {
          params.append("SearchTerm", search.trim());
        }

        return `/api/SubServiceMaster?${params.toString()}`;
      },
    }),
    subServiceMasterById: builder.query({
      query: ({ id }) => ({
        url: `/api/SubServiceMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    subServiceByServiceId: builder.query({
      query: (serviceId) => ({
        url: `/api/SubServiceMaster/ServiceById/${serviceId}`,
        skipErrorToast: true, //prevent error on screen
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // Optional: handle data here
        } catch (error) {
          // Optional: handle error here
        }
      },
    }),

    subServicePost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/SubServiceMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    subServicePUT: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/SubServiceMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    specialityMaster: builder.query({
      // query: (params) => ({
      //   url: `/api/SpecialityMaster${buildQueryParams(params)}`,
      //   method: "GET",
      // }),
      query: (params = {}) => {
        const qs = buildQueryParams(params);
        return {
          url: `/api/SpecialityMaster${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    getSpecialityList: builder.query({
      query: ({ search = "", pageNumber = 1, pageSize = 10 }) => {
        const params = new URLSearchParams({
          PageNumber: pageNumber.toString(),
          PageSize: pageSize.toString(),
        });

        if (search?.trim()) {
          params.append("SearchTerm", search);
        }

        return `/api/SpecialityMaster?${params.toString()}`;
      },
      providesTags: ["serviceMaster"],
    }),
    specialityMasterById: builder.query({
      query: ({ id }) => ({
        url: `/api/SpecialityMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    specialityMasterPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/SpecialityMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "Speciality created successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    specialityMasterPUT: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/SpecialityMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "Speciality updated successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),
    specialtyMasterByProviderId: builder.query({
      query: ({ providerId }) => ({
        url: `api/SpecialityMaster/by-ProviderId/${providerId}`,
        method: "GET",
      }),
    }),
    specialityTimingSlotBySpeciality: builder.query({
      query: ({ specialityId }) => ({
        url: `/api/SpecialityTimingSlot/BySpeciality/${specialityId}`,
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
    }),

    specialityTimingSlotDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/SpecialityTimingSlot/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "Timing slot deleted successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),
    resourceMapper: builder.query({
      query: (params) => ({
        url: `/api/ResourceMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    resourceMapperById: builder.query({
      query: ({ id }) => ({
        url: `/api/ResourceMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    resourceMapperPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ResourceMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Resource created successfully!",
            ar: "تم إنشاء المورد بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    resourceMapperPut: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ResourceMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Resource updated successfully!",
            ar: "تم تحديث المورد بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    resourceMapping: builder.query({
      query: () => ({
        url: "/api/ResourceTypeMaster",
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    resourceTypeById: builder.query({
      query: ({ id }) => ({
        url: `/api/ResourceTypeMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    createResourceType: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ResourceTypeMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Resource type created successfully!",
            ar: "تم إنشاء نوع المورد بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    updateResourceType: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ResourceTypeMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Resource type updated successfully!",
            ar: "تم تحديث نوع المورد بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    resourceMapperType: builder.query({
      query: () => ({
        url: "/api/ResourceTypeMaster",
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    resourceMappingById: builder.query({
      query: ({ id }) => ({
        url: `/api/ResourceTypeMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    serviceResourceMappingGet: builder.query({
      query: (params) => ({
        url: `/api/ServiceResourceMapping?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    serviceResourceMappingById: builder.query({
      query: ({ id }) => ({
        url: `/api/ServiceResourceMapping/${id}`,
        method: "GET",
      }),
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    serviceResourceMappingPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ServiceResourceMapping",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Service resource mapping created successfully!",
            ar: "تم إنشاء تعيين موارد الخدمة بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    serviceResourceMappingPut: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ServiceResourceMapping",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Service resource mapping updated successfully!",
            ar: "تم تحديث تعيين موارد الخدمة بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),
    serviceResourceMappingBysubServiceId: builder.query({
      query: ({ subServiceId }) => ({
        url: `/api/ServiceResourceMapping/BySubService/${subServiceId}`,
        method: "GET",
      }),
      transformResponse: (response) => {
        return response.data;
      },
      providesTags: ["serviceMaster"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    // servicesDataByAppointment: builder.query({
    //   query: ({ subServiceId }) => ({
    //     url: `/api/SubServiceMaster/SubServiceById/${subServiceId}`,
    //     method: "GET",
    //   }),
    //   transformResponse: (response) => {
    //     return response.data;
    //   },
    //   providesTags: ["serviceMaster"],
    //   async onQueryStarted(arg, { queryFulfilled }) {
    //     try {
    //       const data = await queryFulfilled;
    //     } catch {}
    //   },
    // }),

    servicesDataByAppointment: builder.query({
      query: ({ subServiceId }) =>
        `/api/SubServiceMaster/SubServiceById/${subServiceId}`,
    }),
  }),
});

export const {
  useServicesDataByAppointmentQuery,
  useServiceMasterQuery,
  useLazyServiceMasterQuery,
  useServiceMasterByIdQuery,
  useServiceMasterPostMutation,
  useServiceMasterPUTMutation,
  useServiceMasterDeleteMutation,
  useServiceMasterBySpecialityIdQuery,
  useSubServiceMasterQuery,
  useLazyGetSubServiceMasterListQuery,
  useSubServiceMasterByIdQuery,
  useLazySubServiceMasterQuery,
  useSubServicePostMutation,
  useSubServicePUTMutation,
  useSubServiceByServiceIdQuery,

  useSpecialityMasterQuery,
  useLazyGetSpecialityListQuery,
  useSpecialityMasterByIdQuery,
  useSpecialityTimingSlotBySpecialityQuery,
  useSpecialityTimingSlotDeleteMutation,
  useServiceResourceMappingGetQuery,
  useServiceResourceMappingByIdQuery,
  useServiceResourceMappingPostMutation,
  useServiceResourceMappingPutMutation,
  useServiceResourceMappingBysubServiceIdQuery,

  useSpecialityMasterPostMutation,
  useSpecialityMasterPUTMutation,
  useResourceMapperQuery,
  useResourceMapperByIdQuery,
  useResourceMapperPostMutation,
  useResourceMapperPutMutation,
  useResourceTypeByIdQuery,
  useCreateResourceTypeMutation,
  useUpdateResourceTypeMutation,
  useResourceMapperTypeQuery,
  useResourceMappingQuery,
  useResourceMappingByIdQuery,
  useSpecialtyMasterByProviderIdQuery,
} = serviceMasterApi;
