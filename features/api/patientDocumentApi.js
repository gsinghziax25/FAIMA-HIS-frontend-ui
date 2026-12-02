import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseApi3";

// Patient documents (HL7 FHIR DocumentReference): ID copy, insurance card, referral letter, consent
// form, other. The server validates type/size/signature, versions ID + insurance documents, issues
// short-lived preview links (never raw blob paths) and soft-deletes with a mandatory reason.
//
// Responses are wrapped as { success, message, data } - transformResponse unwraps `data`.
// NOTE: tags do not cross api slices; refetch() from the component if another slice needs a refresh.
const unwrap = (res) => res?.data ?? res;

export const patientDocumentApi = createApi({
  reducerPath: "patientDocumentApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["PatientDocument"],
  endpoints: (builder) => ({
    // [{ value, requiresExpiry, isVersioned }]
    documentTypes: builder.query({
      query: () => "/api/PatientDocument/types",
      transformResponse: unwrap,
    }),
    // args: { patientId, includeHistory }
    patientDocuments: builder.query({
      query: ({ patientId, includeHistory = false }) =>
        `/api/PatientDocument/patient/${patientId}?includeHistory=${includeHistory ? "true" : "false"}`,
      transformResponse: unwrap,
      providesTags: (result, error, { patientId }) => [
        { type: "PatientDocument", id: patientId },
      ],
    }),
    // args: { patientId, documentType, file, expiryDate?, notes? }
    uploadPatientDocument: builder.mutation({
      query: ({ patientId, documentType, file, expiryDate, notes }) => {
        const body = new FormData();
        body.append("patientId", patientId);
        body.append("documentType", documentType);
        if (expiryDate) body.append("expiryDate", expiryDate);
        if (notes) body.append("notes", notes);
        body.append("file", file);
        return { url: "/api/PatientDocument", method: "POST", body };
      },
      transformResponse: unwrap,
      invalidatesTags: (result, error, { patientId }) => [
        { type: "PatientDocument", id: patientId },
      ],
    }),
    // args: { id, patientId, reason }  (reason: min 5 characters, enforced by the server)
    deletePatientDocument: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/PatientDocument/${id}?reason=${encodeURIComponent(reason ?? "")}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { patientId }) => [
        { type: "PatientDocument", id: patientId },
      ],
    }),
  }),
});

export const {
  useDocumentTypesQuery,
  usePatientDocumentsQuery,
  useUploadPatientDocumentMutation,
  useDeletePatientDocumentMutation,
} = patientDocumentApi;
