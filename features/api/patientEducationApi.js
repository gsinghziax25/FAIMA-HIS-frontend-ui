import { opdWorkflowApi } from "./opdWorkflowApi";
import { buildQueryParams } from "./baseApi";

// Patient-education material library (master) + encounter-record update/delete.
//
// Injected into opdWorkflowApi (not a separate createApi slice) on purpose: the
// encounter records share the "PatientEducation" / "VisitSummary" tags with the
// existing teaching-log hooks, and RTK Query tag invalidation does not cross
// api slices — so attaching/editing/deleting here refreshes the saved list and
// the AVS preview automatically.
export const patientEducationApi = opdWorkflowApi
  .enhanceEndpoints({ addTagTypes: ["PatientEducationMaterial"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // ---- Library: doctor-station search (active materials only, max 50) ----
      searchEducationMaterials: builder.query({
        query: ({ term, category, language, icd10Code, drug } = {}) => {
          const params = new URLSearchParams();
          if (term?.trim()) params.append("term", term.trim());
          if (category) params.append("category", category);
          if (language) params.append("language", language);
          if (icd10Code) params.append("icd10Code", icd10Code);
          if (drug) params.append("drug", drug);
          return {
            url: `/api/OPD_PatientEducationMaterial/search?${params.toString()}`,
            method: "GET",
          };
        },
        providesTags: ["PatientEducationMaterial"],
      }),

      // ---- Library: master CRUD ----
      getEducationMaterialList: builder.query({
        query: (params) => ({
          url: `/api/OPD_PatientEducationMaterial?${buildQueryParams(params)}`,
          method: "GET",
        }),
        providesTags: ["PatientEducationMaterial"],
      }),
      getEducationMaterialById: builder.query({
        query: ({ id }) => ({
          url: `/api/OPD_PatientEducationMaterial/${id}`,
          method: "GET",
        }),
        providesTags: ["PatientEducationMaterial"],
      }),
      addEducationMaterial: builder.mutation({
        query: (payload) => ({
          url: "/api/OPD_PatientEducationMaterial",
          method: "POST",
          body: payload,
        }),
        invalidatesTags: ["PatientEducationMaterial"],
      }),
      updateEducationMaterial: builder.mutation({
        query: (payload) => ({
          url: "/api/OPD_PatientEducationMaterial",
          method: "PUT",
          body: payload,
        }),
        invalidatesTags: ["PatientEducationMaterial"],
      }),
      deleteEducationMaterial: builder.mutation({
        query: (id) => ({
          url: `/api/OPD_PatientEducationMaterial/${id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["PatientEducationMaterial"],
      }),

      // ---- Encounter records (OPD_PatientEducation) ----
      // Attach a library material to the visit (409 when already attached).
      attachEducationMaterial: builder.mutation({
        query: (payload) => ({
          url: "/api/OPD_PatientEducation",
          method: "POST",
          body: payload,
        }),
        invalidatesTags: ["PatientEducation", "VisitSummary"],
      }),
      updatePatientEducation: builder.mutation({
        query: (payload) => ({
          url: "/api/OPD_PatientEducation",
          method: "PUT",
          body: payload,
        }),
        invalidatesTags: ["PatientEducation", "VisitSummary"],
      }),
      deletePatientEducation: builder.mutation({
        query: (id) => ({
          url: `/api/OPD_PatientEducation/${id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["PatientEducation", "VisitSummary"],
      }),
    }),
  });

export const {
  useSearchEducationMaterialsQuery,
  useGetEducationMaterialListQuery,
  useGetEducationMaterialByIdQuery,
  useLazyGetEducationMaterialByIdQuery,
  useAddEducationMaterialMutation,
  useUpdateEducationMaterialMutation,
  useDeleteEducationMaterialMutation,
  useAttachEducationMaterialMutation,
  useUpdatePatientEducationMutation,
  useDeletePatientEducationMutation,
} = patientEducationApi;
