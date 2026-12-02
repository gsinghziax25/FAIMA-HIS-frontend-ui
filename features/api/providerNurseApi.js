import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseApi3";
import { buildQueryParams } from "./baseApi";

export const providerNurseApi = createApi({
    reducerPath: "providerNurseApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["ProviderNurseMapping"],

    endpoints: (builder) => ({
        // Get Provider Nurse Mappings
        getProviderNurseMappings: builder.query({
            query: (params) => ({
                url: params
                    ? `/api/ProviderNurseMapping?${buildQueryParams(params)}`
                    : "/api/ProviderNurseMapping",
                method: "GET",
            }),
            providesTags: ["ProviderNurseMapping"],
        }),

        // Create Provider Nurse Mapping
        createProviderNurseMapping: builder.mutation({
            query: (payload) => ({
                url: "/api/ProviderNurseMapping",
                method: "POST",
                body: payload,
            }),
            invalidatesTags: ["ProviderNurseMapping"],
        }),

        // Update Provider Nurse Mapping
        updateProviderNurseMapping: builder.mutation({
            query: (payload) => ({
                url: "/api/ProviderNurseMapping",
                method: "PUT",
                body: payload,
            }),
            invalidatesTags: ["ProviderNurseMapping"],
        }),

        // Get Provider Nurse Mapping By ID
        getProviderNurseMappingById: builder.query({
            query: (id) => ({
                url: `/api/ProviderNurseMapping/${id}`,
                method: "GET",
            }),
            providesTags: ["ProviderNurseMapping"],
        }),

        // Delete Provider Nurse Mapping
        deleteProviderNurseMapping: builder.mutation({
            query: (id) => ({
                url: `/api/ProviderNurseMapping/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["ProviderNurseMapping"],
        }),

        // Assign Nurses To Doctor
        assignNursesToDoctor: builder.mutation({
            query: (payload) => ({
                url: "/api/ProviderNurseMapping/doctor-nurses",
                method: "POST",
                body: payload,
            }),
            invalidatesTags: ["ProviderNurseMapping"],
        }),

        // Get Nurses By Doctor
        getNursesByDoctor: builder.query({
            query: (doctorId) => ({
                url: `/api/ProviderNurseMapping/doctor/${doctorId}/nurses`,
                method: "GET",
            }),
            providesTags: ["ProviderNurseMapping"],
        }),


        // ==========================================
        // Nurse Module Mapping Endpoints
        // ==========================================

        // Get Nurse Module Mappings
        getNurseModuleMappings: builder.query({
            query: (params) => ({
                url: params
                    ? `/api/NurseModuleMapping?${buildQueryParams(params)}`
                    : "/api/NurseModuleMapping",
                method: "GET",
            }),
            providesTags: ["ProviderNurseMapping"],
        }),

        // Create Nurse Module Mapping
        createNurseModuleMapping: builder.mutation({
            query: (payload) => ({
                url: "/api/NurseModuleMapping",
                method: "POST",
                body: payload,
            }),
            invalidatesTags: ["ProviderNurseMapping"],
        }),

        // Update Nurse Module Mapping
        updateNurseModuleMapping: builder.mutation({
            query: (payload) => ({
                url: "/api/NurseModuleMapping",
                method: "PUT",
                body: payload,
            }),
            invalidatesTags: ["ProviderNurseMapping"],
        }),

        // Get Nurse Module Mapping By ID
        getNurseModuleMappingById: builder.query({
            query: (id) => ({
                url: `/api/NurseModuleMapping/${id}`,
                method: "GET",
            }),
            providesTags: ["ProviderNurseMapping"],
        }),

        // Delete Nurse Module Mapping
        deleteNurseModuleMapping: builder.mutation({
            query: (id) => ({
                url: `/api/NurseModuleMapping/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["ProviderNurseMapping"],
        }),

        // Assign Nurses To Location
        assignNursesToLocation: builder.mutation({
            query: (payload) => ({
                url: "/api/NurseModuleMapping/location-nurses",
                method: "POST",
                body: payload,
            }),
            invalidatesTags: ["ProviderNurseMapping"],
        }),

        // Get Nurses By Location And Module Type
        getNursesByLocationAndModule: builder.query({
            query: ({ moduleType, locationId }) => ({
                url: `/api/NurseModuleMapping/location/${moduleType}/${locationId}/nurses`,
                method: "GET",
            }),
            providesTags: ["ProviderNurseMapping"],
        }),

        // Get Locations By Provider
        getProviderNurseLocations: builder.query({
            query: (providerId) => ({
                url: `/api/NurseModuleMapping/provider/${providerId}/locations`,
                method: "GET",
            }),
            providesTags: ["ProviderNurseMapping"],
        }),
    }),
});

export const {
    useGetProviderNurseMappingsQuery,
    useCreateProviderNurseMappingMutation,
    useUpdateProviderNurseMappingMutation,
    useGetProviderNurseMappingByIdQuery,
    useDeleteProviderNurseMappingMutation,
    useAssignNursesToDoctorMutation,
    useGetNursesByDoctorQuery,
    useLazyGetNursesByDoctorQuery,


    // Nurse Module Mapping
    useGetNurseModuleMappingsQuery,
    useCreateNurseModuleMappingMutation,
    useUpdateNurseModuleMappingMutation,
    useGetNurseModuleMappingByIdQuery,
    useDeleteNurseModuleMappingMutation,
    useAssignNursesToLocationMutation,
    useGetNursesByLocationAndModuleQuery,
    useLazyGetNursesByLocationAndModuleQuery,
    useGetProviderNurseLocationsQuery,
    useLazyGetProviderNurseLocationsQuery,
} = providerNurseApi;