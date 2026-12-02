import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseApi3";

export const patientApi = createApi({
  reducerPath: "patientApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Patient", "PatientAddress", "CrmLeads"],
  endpoints: (builder) => ({
    // Patient Master endpoints
    patients: builder.query({
      query: (filters = {}) => {
        const queryParams = new URLSearchParams();

        Object.entries({
          PageNumber: 1,
          PageSize: 10,
          ...filters,
        }).forEach(([key, value]) => {
          if (value === undefined || value === null || value === "") return;

          if (Array.isArray(value)) {
            value.forEach((item) => queryParams.append(key, item));
          } else {
            queryParams.append(key, value);
          }
        });

        return `/api/Patient?${queryParams.toString()}`;
      },
      providesTags: ["Patient"],
    }),
    patientById: builder.query({
      query: (id) => `/api/Patient/${id}`,
      providesTags: ["Patient"],
    }),
    patientPost: builder.mutation({
      query: (body) => ({
        url: "/api/Patient",
        method: "POST",
        body,
        formData: true,
      }),
      invalidatesTags: ["Patient"],
    }),
    // ID types a patient of this residency may hold (the residency category drives the list)
    patientIdTypes: builder.query({
      query: (residencyId) =>
        `/api/Patient/id-types${
          residencyId ? `?residencyId=${residencyId}` : ""
        }`,
    }),
    // Atomic registration: patient + addresses + coverage + consents + documents in one transaction
    patientRegister: builder.mutation({
      query: (body) => ({
        url: "/api/Patient/register",
        method: "POST",
        body,
        formData: true,
      }),
      invalidatesTags: ["Patient", "PatientAddress"],
    }),
    patientPut: builder.mutation({
      query: (body) => ({
        url: "/api/Patient",
        method: "PUT",
        body,
        formData: true,
      }),
      invalidatesTags: ["Patient"],
    }),
    patientDelete: builder.mutation({
      query: (id) => ({
        url: `/api/Patient/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Patient"],
    }),
    updatePatientFlags: builder.mutation({
      query: ({ patientId, isVIP, isConfidential }) => ({
        url: `/api/Patient/${patientId}/flags`,
        method: "PUT",
        body: { isVIP, isConfidential },
      }),
      invalidatesTags: ["Patient"],
    }),
    getpatientImagebyId: builder.query({
      query: (id) => ({
        url: `/api/Patient/image/${id}`,
        method: "GET",
      }),
    }),

    // Patient Address endpoints
    patientAddresses: builder.query({
      query: () => "/api/PatientAddress",
      providesTags: ["PatientAddress"],
    }),
    patientAddressById: builder.query({
      query: (id) => `/api/PatientAddress/${id}`,
      providesTags: ["PatientAddress"],
    }),
    patientAddressByPatientId: builder.query({
      query: (patientId) => `/api/PatientAddress/patient/${patientId}/address`,
      providesTags: ["PatientAddress"],
    }),
    patientAddressPost: builder.mutation({
      query: (body) => ({
        url: "/api/PatientAddress",
        method: "POST",
        body,
      }),
      invalidatesTags: ["PatientAddress"],
    }),
    patientAddressPut: builder.mutation({
      query: (body) => ({
        url: "/api/PatientAddress",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["PatientAddress"],
    }),
    getPatients: builder.query({
      query: ({ search = "", pageNumber = 1, pageSize = 10 }) => {
        const params = new URLSearchParams({
          PageNumber: pageNumber,
          PageSize: pageSize,
        });

        if (search?.trim()) {
          params.append("SearchTerm", search.trim());
        }
        return `/api/Patient?${params.toString()}`;
      },
    }),
    getCrmLeads: builder.query({
      query: ({ phone, name }) => ({
        url: "/api/Patient/crm-leads",
        method: "GET",
        params: { phone, name },
      }),
      providesTags: ["CrmLeads"],
    }),
  }),
});

export const {
  usePatientsQuery,
  usePatientByIdQuery,
  usePatientPostMutation,
  usePatientIdTypesQuery,
  usePatientRegisterMutation,
  usePatientPutMutation,
  usePatientDeleteMutation,
  useUpdatePatientFlagsMutation,
  useGetpatientImagebyIdQuery,
  usePatientAddressesQuery,
  usePatientAddressByIdQuery,
  usePatientAddressByPatientIdQuery,
  usePatientAddressPostMutation,
  usePatientAddressPutMutation,
  useLazyGetPatientsQuery,
  useGetCrmLeadsQuery,
} = patientApi;
