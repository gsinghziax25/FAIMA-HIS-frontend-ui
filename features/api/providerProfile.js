import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi2";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const providerProfileApi = createApi({
    reducerPath: "providerProfile",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["ProviderProfile", "ProviderPatientMapping", "ProviderNurseMapping"],
    endpoints: (builder) => ({
        //Provider Profile
        createProviderProfile: builder.mutation({
            query: (payload) => ({
                url: "/api/OPD_ProviderProfile",
                method: "POST",
                body: payload,
            }),
            invalidatesTags: ["ProviderProfile"],
        }),

        getProviderProfiles: builder.query({
            query: () => ({
                url: "/api/OPD_ProviderProfile",
                method: "GET",
            }),
            providesTags: ["ProviderProfile"],
        }),

        updateProviderProfile: builder.mutation({
            query: (payload) => ({
                url: "/api/OPD_ProviderProfile",
                method: "PUT",
                body: payload,
            }),
            invalidatesTags: ["ProviderProfile"],
        }),

        getProviderProfileById: builder.query({
            query: (id) => ({
                url: `/api/OPD_ProviderProfile/${id}`,
                method: "GET",
            }),
            providesTags: ["ProviderProfile"],
        }),

        deleteProviderProfile: builder.mutation({
            query: (id) => ({
                url: `/api/OPD_ProviderProfile/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["ProviderProfile"],
        }),

        getProviderProfileByUserId: builder.query({
            query: (userId) => ({
                url: `/api/OPD_ProviderProfile/by-user/${userId}`,
                method: "GET",
            }),
            extraOptions: { silentStatuses: [404] },
            providesTags: ["ProviderProfile"],
        }),

        getProviderProfilesByDepartment: builder.query({
            query: (departmentId) => ({
                url: `/api/OPD_ProviderProfile/by-department/${departmentId}`,
                method: "GET",
            }),
            providesTags: ["ProviderProfile"],
        }),

        getProviderProfilesByType: builder.query({
            query: ({ providerType, tenantId }) => ({
                url: `/api/OPD_ProviderProfile/by-type/${providerType}/${tenantId}`,
                method: "GET",
            }),
            providesTags: ["ProviderProfile"],
        }),

        getProviderPatients: builder.query({
            query: (providerProfileId) => ({
                url: `/api/OPD_ProviderProfile/${providerProfileId}/patients`,
                method: "GET",
            }),
            providesTags: ["ProviderProfile"],
        }),

        // Provider Patient Mapping
        getProviderPatientMappings: builder.query({
            query: (params) => ({
                url: `/api/OPD_ProviderPatientMapping?${buildQueryParams(params)}`,
                method: "GET",
            }),
            providesTags: ["ProviderPatientMapping"],
        }),

        createProviderPatientMapping: builder.mutation({
            query: (payload) => ({
                url: "/api/OPD_ProviderPatientMapping",
                method: "POST",
                body: payload,
            }),
            invalidatesTags: ["ProviderPatientMapping"],
        }),

        updateProviderPatientMapping: builder.mutation({
            query: (payload) => ({
                url: "/api/OPD_ProviderPatientMapping",
                method: "PUT",
                body: payload,
            }),
            invalidatesTags: ["ProviderPatientMapping"],
        }),

        getProviderPatientMappingById: builder.query({
            query: (id) => ({
                url: `/api/OPD_ProviderPatientMapping/${id}`,
                method: "GET",
            }),
            providesTags: ["ProviderPatientMapping"],
        }),

        deleteProviderPatientMapping: builder.mutation({
            query: (id) => ({
                url: `/api/OPD_ProviderPatientMapping/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["ProviderPatientMapping"],
        }),

        getPatientsByProvider: builder.query({
            query: (providerId) => ({
                url: `/api/OPD_ProviderPatientMapping/provider/${providerId}/patients`,
                method: "GET",
            }),
            providesTags: ["ProviderPatientMapping"],
        }),

        getProvidersByPatient: builder.query({
            query: (patientId) => ({
                url: `/api/OPD_ProviderPatientMapping/patient/${patientId}/providers`,
                method: "GET",
            }),
            providesTags: ["ProviderPatientMapping"],
        }),

        getPrimaryProviderByPatient: builder.query({
            query: (patientId) => ({
                url: `/api/OPD_ProviderPatientMapping/patient/${patientId}/primary-provider`,
                method: "GET",
            }),
            providesTags: ["ProviderPatientMapping"],
        }),

        checkProviderPatientMapping: builder.query({
            query: ({ providerId, patientId }) => ({
                url: `/api/OPD_ProviderPatientMapping/check/${providerId}/${patientId}`,
                method: "GET",
            }),
            providesTags: ["ProviderPatientMapping"],
        }),

        assignProviderToPatient: builder.mutation({
            query: (payload) => ({
                url: "/api/OPD_ProviderPatientMapping/assign",
                method: "POST",
                body: payload,
            }),
            invalidatesTags: ["ProviderPatientMapping"],
        }),

        unassignProviderFromPatient: builder.mutation({
            query: (payload) => ({
                url: "/api/OPD_ProviderPatientMapping/unassign",
                method: "POST",
                body: payload,
            }),
            invalidatesTags: ["ProviderPatientMapping"],
        }),

        // Provider Nurse Mapping
        getProviderNurseMappings: builder.query({
            query: (params) => ({
                url: params
                    ? `/api/ProviderNurseMapping?${buildQueryParams(params)}`
                    : "/api/ProviderNurseMapping",
                method: "GET",
            }),
            providesTags: ["ProviderNurseMapping"],
        }),

        createProviderNurseMapping: builder.mutation({
            query: (payload) => ({
                url: "/api/ProviderNurseMapping",
                method: "POST",
                body: payload,
            }),
            invalidatesTags: ["ProviderNurseMapping"],
        }),

        updateProviderNurseMapping: builder.mutation({
            query: (payload) => ({
                url: "/api/ProviderNurseMapping",
                method: "PUT",
                body: payload,
            }),
            invalidatesTags: ["ProviderNurseMapping"],
        }),

        getProviderNurseMappingById: builder.query({
            query: (id) => ({
                url: `/api/ProviderNurseMapping/${id}`,
                method: "GET",
            }),
            providesTags: ["ProviderNurseMapping"],
        }),

        deleteProviderNurseMapping: builder.mutation({
            query: (id) => ({
                url: `/api/ProviderNurseMapping/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["ProviderNurseMapping"],
        }),

        assignNursesToDoctor: builder.mutation({
            query: (payload) => ({
                url: "/api/ProviderNurseMapping/doctor-nurses",
                method: "POST",
                body: payload,
            }),
            invalidatesTags: ["ProviderNurseMapping"],
        }),

        getNursesByDoctor: builder.query({
            query: (doctorId) => ({
                url: `/api/ProviderNurseMapping/doctor/${doctorId}/nurses`,
                method: "GET",
            }),
            providesTags: ["ProviderNurseMapping"],
        }),
    }),
});

export const {
    // Provider Profile
    useGetProviderProfilesQuery,
    useCreateProviderProfileMutation,
    useUpdateProviderProfileMutation,
    useGetProviderProfileByIdQuery,
    useLazyGetProviderProfileByIdQuery,
    useDeleteProviderProfileMutation,
    useGetProviderProfileByUserIdQuery,
    useGetProviderProfilesByDepartmentQuery,
    useGetProviderProfilesByTypeQuery,
    useGetProviderPatientsQuery,

    // Provider Patient Mapping
    useGetProviderPatientMappingsQuery,
    useCreateProviderPatientMappingMutation,
    useUpdateProviderPatientMappingMutation,
    useGetProviderPatientMappingByIdQuery,
    useDeleteProviderPatientMappingMutation,
    useGetPatientsByProviderQuery,
    useGetProvidersByPatientQuery,
    useGetPrimaryProviderByPatientQuery,
    useCheckProviderPatientMappingQuery,
    useAssignProviderToPatientMutation,
    useUnassignProviderFromPatientMutation,

    // // Provider Nurse Mapping
    // useGetProviderNurseMappingsQuery,
    // useCreateProviderNurseMappingMutation,
    // useUpdateProviderNurseMappingMutation,
    // useGetProviderNurseMappingByIdQuery,
    // useDeleteProviderNurseMappingMutation,
    // useAssignNursesToDoctorMutation,
    // useGetNursesByDoctorQuery,
    // useLazyGetNursesByDoctorQuery,
} = providerProfileApi;
