import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi10";
import { buildQueryParams } from "./baseApi";

export const labMasterApi = createApi({
  reducerPath: "labMasterApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Lab"],
  endpoints: (builder) => ({
    // Lab_TestCategoryMaster
    getLabTestCategoryMaster: builder.query({
      query: (params) => ({
        url: `/api/Lab_TestCategoryMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    getByIDLabTestCategoryMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/Lab_TestCategoryMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabTestCategoryMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_TestCategoryMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    updateLabTestCategoryMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_TestCategoryMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabTestCategoryMaster: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_TestCategoryMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_SpecimenTypeMaster
    getLabSpecimenTypeMaster: builder.query({
      query: (params) => ({
        url: `/api/Lab_SpecimenTypeMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    getByIDLabSpecimenTypeMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/Lab_SpecimenTypeMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabSpecimenTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_SpecimenTypeMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    updateLabSpecimenTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_SpecimenTypeMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabSpecimenTypeMaster: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_SpecimenTypeMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_AnalyzerMaster
    getLabAnalyzerMaster: builder.query({
      query: (params) => ({
        url: `/api/Lab_AnalyzerMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    getByIDLabAnalyzerMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/Lab_AnalyzerMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabAnalyzerMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_AnalyzerMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    updateLabAnalyzerMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_AnalyzerMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabAnalyzerMaster: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_AnalyzerMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_TestMaster
    getLabTestMaster: builder.query({
      query: (params) => ({
        url: `/api/Lab_TestMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    getByIDLabTestMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/Lab_TestMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    // Chargemaster maintenance — sets price + CPT/HCPCS for many tests in one call.
    bulkUpdateLabPricing: builder.mutation({
      query: (payload) => ({ url: "/api/lab/pricing/bulk", method: "PUT", body: payload }),
      invalidatesTags: ["Lab"],
    }),
    addLabTestMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_TestMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    updateLabTestMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_TestMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabTestMaster: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_TestMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_CriticalAlert (read-only here — writes go through labWorkflowApi's
    // notifyCritical/acknowledgeCriticalAlert workflow actions)
    getLabCriticalAlert: builder.query({
      query: (params) => ({
        url: `/api/Lab_CriticalAlert?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    getByIDLabCriticalAlert: builder.query({
      query: ({ id }) => ({
        url: `/api/Lab_CriticalAlert/${id}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),

    // Lab_TestPanelMember (foundation — true panel/profile membership)
    getLabTestPanelMembersByPanel: builder.query({
      query: (panelTestId) => ({
        url: `/api/Lab_TestPanelMember/panel/${panelTestId}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabTestPanelMember: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_TestPanelMember",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabTestPanelMember: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_TestPanelMember/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_PersonnelCompetency (foundation — CLIA personnel/competency records)
    getLabPersonnelCompetency: builder.query({
      query: (params) => ({
        url: `/api/Lab_PersonnelCompetency?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    getByIDLabPersonnelCompetency: builder.query({
      query: ({ id }) => ({
        url: `/api/Lab_PersonnelCompetency/${id}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabPersonnelCompetency: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_PersonnelCompetency",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    updateLabPersonnelCompetency: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_PersonnelCompetency",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabPersonnelCompetency: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_PersonnelCompetency/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_AuditLog (foundation — read-only, field-level audit trail)
    getLabAuditLogByRecord: builder.query({
      query: ({ entityName, recordId }) => ({
        url: `/api/Lab_AuditLog/record/${entityName}/${recordId}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),

    // Lab_QC_ReagentLot (qc-rules)
    getLabQCReagentLot: builder.query({
      query: (params) => ({
        url: `/api/Lab_QC_ReagentLot?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabQCReagentLot: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_QC_ReagentLot",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    updateLabQCReagentLot: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_QC_ReagentLot",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabQCReagentLot: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_QC_ReagentLot/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),
    getLabQCReagentLotExpiring: builder.query({
      query: (days) => ({
        url: `/api/Lab_QC_ReagentLot/expiring?days=${days ?? 30}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),

    // Lab_QC_ReagentLotUsage (inventory-link — lot-to-result traceability, read-only)
    getLabQCReagentLotUsage: builder.query({
      query: (params) => ({
        url: `/api/Lab_QC_ReagentLotUsage?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),

    // Lab_QC_Rule (qc-rules — Westgard rule config per test)
    getLabQCRule: builder.query({
      query: (params) => ({
        url: `/api/Lab_QC_Rule?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabQCRule: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_QC_Rule",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabQCRule: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_QC_Rule/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_QC_Sample (qc-rules — QC control-result entry, runs Westgard evaluation)
    getLabQCSample: builder.query({
      query: (params) => ({
        url: `/api/Lab_QC_Sample?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    enterLabQCSample: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_QC_Sample/enter",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_QC_Violation (qc-rules — list + resolve)
    getLabQCViolation: builder.query({
      query: (params) => ({
        url: `/api/Lab_QC_Violation?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    resolveLabQCViolation: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_QC_Violation/resolve",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_ReflexRule (qc-rules)
    getLabReflexRule: builder.query({
      query: (params) => ({
        url: `/api/Lab_ReflexRule?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabReflexRule: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_ReflexRule",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabReflexRule: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_ReflexRule/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_AutoverifyRule (qc-rules)
    getLabAutoverifyRule: builder.query({
      query: (params) => ({
        url: `/api/Lab_AutoverifyRule?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabAutoverifyRule: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_AutoverifyRule",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabAutoverifyRule: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_AutoverifyRule/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_Interface_InstrumentTestMap (interface-engine)
    getLabInterfaceInstrumentTestMap: builder.query({
      query: (params) => ({
        url: `/api/Lab_Interface_InstrumentTestMap?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabInterfaceInstrumentTestMap: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Interface_InstrumentTestMap",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabInterfaceInstrumentTestMap: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_Interface_InstrumentTestMap/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_Interface_MessageLog (interface-engine, read-only from the UI)
    getLabInterfaceMessageLog: builder.query({
      query: (params) => ({
        url: `/api/Lab_Interface_MessageLog?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),

    // Lab_Micro_Culture (microbiology)
    getLabMicroCulture: builder.query({
      query: (params) => ({
        url: `/api/Lab_Micro_Culture?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    createLabMicroCulture: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Micro_Culture/create",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    recordLabMicroGramStain: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Micro_Culture/gram-stain",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    recordLabMicroGrowth: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Micro_Culture/growth",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    addLabMicroOrganism: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Micro_Culture/organism",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    addLabMicroSusceptibility: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Micro_Culture/susceptibility",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    finalizeLabMicroCulture: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Micro_Culture/finalize",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_Micro_Organism (microbiology, read-only from the UI — written via Lab_Micro_Culture actions)
    getLabMicroOrganism: builder.query({
      query: (params) => ({
        url: `/api/Lab_Micro_Organism?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),

    // Lab_Micro_Susceptibility (microbiology, read-only from the UI — written via Lab_Micro_Culture actions)
    getLabMicroSusceptibility: builder.query({
      query: (params) => ({
        url: `/api/Lab_Micro_Susceptibility?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),

    // Lab_Micro_Breakpoint (microbiology — CLSI-style reference master)
    getLabMicroBreakpoint: builder.query({
      query: (params) => ({
        url: `/api/Lab_Micro_Breakpoint?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabMicroBreakpoint: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Micro_Breakpoint",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabMicroBreakpoint: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_Micro_Breakpoint/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_QMS_Calibration (formal-qms — instrument calibration records)
    getLabQMSCalibration: builder.query({
      query: (params) => ({
        url: `/api/Lab_QMS_Calibration?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabQMSCalibration: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_QMS_Calibration",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabQMSCalibration: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_QMS_Calibration/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_QMS_ProficiencyTest (formal-qms — EQA/PT records)
    getLabQMSProficiencyTest: builder.query({
      query: (params) => ({
        url: `/api/Lab_QMS_ProficiencyTest?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabQMSProficiencyTest: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_QMS_ProficiencyTest",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabQMSProficiencyTest: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_QMS_ProficiencyTest/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_QMS_NonConformity (formal-qms — CAPA, Open/InProgress/Closed lifecycle)
    getLabQMSNonConformity: builder.query({
      query: (params) => ({
        url: `/api/Lab_QMS_NonConformity?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabQMSNonConformity: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_QMS_NonConformity",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    updateLabQMSNonConformity: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_QMS_NonConformity",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_BloodBank_Unit (blood-bank — donor unit inventory)
    getLabBloodBankUnit: builder.query({
      query: (params) => ({
        url: `/api/Lab_BloodBank_Unit?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabBloodBankUnit: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_BloodBank_Unit",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    updateLabBloodBankUnit: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_BloodBank_Unit",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabBloodBankUnit: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_BloodBank_Unit/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_BloodBank_AntibodyScreen (blood-bank, read-only from the UI — written via workflow actions)
    getLabBloodBankAntibodyScreen: builder.query({
      query: (params) => ({
        url: `/api/Lab_BloodBank_AntibodyScreen?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),

    // Lab_BloodBank_Crossmatch (blood-bank, read-only from the UI — written via workflow actions)
    getLabBloodBankCrossmatch: builder.query({
      query: (params) => ({
        url: `/api/Lab_BloodBank_Crossmatch?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),

    // Lab_BloodBank_Transfusion (blood-bank, read-only from the UI — written via workflow actions)
    getLabBloodBankTransfusion: builder.query({
      query: (params) => ({
        url: `/api/Lab_BloodBank_Transfusion?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),

    // Lab_AP_Case (anatomic-pathology)
    getLabAPCase: builder.query({
      query: (params) => ({
        url: `/api/Lab_AP_Case?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    createLabAPCase: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_AP_Case/create",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    recordLabAPGrossExam: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_AP_Case/gross-exam",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    addLabAPBlock: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_AP_Case/block",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    addLabAPSlide: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_AP_Case/slide",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    saveLabAPDraftReport: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_AP_Case/report/draft",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    signOutLabAPReport: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_AP_Case/report/sign-out",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    amendLabAPReport: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_AP_Case/report/amend",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    getLabAPBlockBarcodeSvg: builder.query({
      query: (blockId) => ({
        url: `/api/Lab_AP_Case/block/${blockId}/barcode`,
        method: "GET",
        responseHandler: (response) => response.text(),
      }),
    }),
    getLabAPSlideBarcodeSvg: builder.query({
      query: (slideId) => ({
        url: `/api/Lab_AP_Case/slide/${slideId}/barcode`,
        method: "GET",
        responseHandler: (response) => response.text(),
      }),
    }),

    // Lab_AP_GrossExam / Block / Slide / SynopticReport (read-only from the UI)
    getLabAPGrossExam: builder.query({
      query: (params) => ({
        url: `/api/Lab_AP_GrossExam?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    getLabAPBlock: builder.query({
      query: (params) => ({
        url: `/api/Lab_AP_Block?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    getLabAPSlide: builder.query({
      query: (params) => ({
        url: `/api/Lab_AP_Slide?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    getLabAPSynopticReport: builder.query({
      query: (params) => ({
        url: `/api/Lab_AP_SynopticReport?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),

    // Lab_Molecular_Assay (molecular — reference/master)
    getLabMolecularAssay: builder.query({
      query: (params) => ({
        url: `/api/Lab_Molecular_Assay?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabMolecularAssay: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Molecular_Assay",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    updateLabMolecularAssay: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Molecular_Assay",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabMolecularAssay: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_Molecular_Assay/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_Molecular_Run (molecular — run workflow)
    getLabMolecularRun: builder.query({
      query: (params) => ({
        url: `/api/Lab_Molecular_Run?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    createLabMolecularRun: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Molecular_Run/create",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    addLabMolecularRunSample: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Molecular_Run/sample",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    startLabMolecularRun: builder.mutation({
      query: ({ id, startedBy }) => ({
        url: `/api/Lab_Molecular_Run/${id}/start?startedBy=${startedBy}`,
        method: "POST",
      }),
      invalidatesTags: ["Lab"],
    }),
    completeLabMolecularRun: builder.mutation({
      query: ({ id, completedBy }) => ({
        url: `/api/Lab_Molecular_Run/${id}/complete?completedBy=${completedBy}`,
        method: "POST",
      }),
      invalidatesTags: ["Lab"],
    }),
    recordLabMolecularVariant: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Molecular_Run/variant",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    finalizeLabMolecularRunSample: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_Molecular_Run/finalize",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_Molecular_RunSample / Variant (read-only from the UI)
    getLabMolecularRunSample: builder.query({
      query: (params) => ({
        url: `/api/Lab_Molecular_RunSample?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    getLabMolecularVariant: builder.query({
      query: (params) => ({
        url: `/api/Lab_Molecular_Variant?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),

    // Lab_RefLab_Catalog (reference-lab — master)
    getLabRefLabCatalog: builder.query({
      query: (params) => ({
        url: `/api/Lab_RefLab_Catalog?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    addLabRefLabCatalog: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_RefLab_Catalog",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    updateLabRefLabCatalog: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_RefLab_Catalog",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    deleteLabRefLabCatalog: builder.mutation({
      query: (id) => ({
        url: `/api/Lab_RefLab_Catalog/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lab"],
    }),

    // Lab_RefLab_SendOut (reference-lab — workflow)
    getLabRefLabSendOut: builder.query({
      query: (params) => ({
        url: `/api/Lab_RefLab_SendOut?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Lab"],
    }),
    createLabRefLabSendOut: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_RefLab_SendOut/create",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    shipLabRefLabSendOut: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_RefLab_SendOut/ship",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    receiveLabRefLabResult: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_RefLab_SendOut/receive-result",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
    reconcileLabRefLabSendOut: builder.mutation({
      query: (payload) => ({
        url: "/api/Lab_RefLab_SendOut/reconcile",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Lab"],
    }),
  }),
});

export const {
  useGetLabTestCategoryMasterQuery,
  useGetByIDLabTestCategoryMasterQuery,
  useAddLabTestCategoryMasterMutation,
  useUpdateLabTestCategoryMasterMutation,
  useDeleteLabTestCategoryMasterMutation,

  useGetLabSpecimenTypeMasterQuery,
  useGetByIDLabSpecimenTypeMasterQuery,
  useAddLabSpecimenTypeMasterMutation,
  useUpdateLabSpecimenTypeMasterMutation,
  useDeleteLabSpecimenTypeMasterMutation,

  useGetLabAnalyzerMasterQuery,
  useGetByIDLabAnalyzerMasterQuery,
  useAddLabAnalyzerMasterMutation,
  useUpdateLabAnalyzerMasterMutation,
  useDeleteLabAnalyzerMasterMutation,

  useGetLabTestMasterQuery,
  useLazyGetLabTestMasterQuery,
  useGetByIDLabTestMasterQuery,
  useAddLabTestMasterMutation,
  useBulkUpdateLabPricingMutation,
  useUpdateLabTestMasterMutation,
  useDeleteLabTestMasterMutation,

  useGetLabCriticalAlertQuery,
  useGetByIDLabCriticalAlertQuery,

  useGetLabTestPanelMembersByPanelQuery,
  useAddLabTestPanelMemberMutation,
  useDeleteLabTestPanelMemberMutation,

  useGetLabPersonnelCompetencyQuery,
  useGetByIDLabPersonnelCompetencyQuery,
  useAddLabPersonnelCompetencyMutation,
  useUpdateLabPersonnelCompetencyMutation,
  useDeleteLabPersonnelCompetencyMutation,

  useGetLabAuditLogByRecordQuery,

  useGetLabQCReagentLotQuery,
  useAddLabQCReagentLotMutation,
  useUpdateLabQCReagentLotMutation,
  useDeleteLabQCReagentLotMutation,
  useGetLabQCReagentLotExpiringQuery,

  useGetLabQCReagentLotUsageQuery,

  useGetLabQCRuleQuery,
  useAddLabQCRuleMutation,
  useDeleteLabQCRuleMutation,

  useGetLabQCSampleQuery,
  useEnterLabQCSampleMutation,

  useGetLabQCViolationQuery,
  useResolveLabQCViolationMutation,

  useGetLabReflexRuleQuery,
  useAddLabReflexRuleMutation,
  useDeleteLabReflexRuleMutation,

  useGetLabAutoverifyRuleQuery,
  useAddLabAutoverifyRuleMutation,
  useDeleteLabAutoverifyRuleMutation,

  useGetLabInterfaceInstrumentTestMapQuery,
  useAddLabInterfaceInstrumentTestMapMutation,
  useDeleteLabInterfaceInstrumentTestMapMutation,

  useGetLabInterfaceMessageLogQuery,

  useGetLabMicroCultureQuery,
  useCreateLabMicroCultureMutation,
  useRecordLabMicroGramStainMutation,
  useRecordLabMicroGrowthMutation,
  useAddLabMicroOrganismMutation,
  useAddLabMicroSusceptibilityMutation,
  useFinalizeLabMicroCultureMutation,

  useGetLabMicroOrganismQuery,
  useGetLabMicroSusceptibilityQuery,

  useGetLabMicroBreakpointQuery,
  useAddLabMicroBreakpointMutation,
  useDeleteLabMicroBreakpointMutation,

  useGetLabBloodBankUnitQuery,
  useAddLabBloodBankUnitMutation,
  useUpdateLabBloodBankUnitMutation,
  useDeleteLabBloodBankUnitMutation,

  useGetLabBloodBankAntibodyScreenQuery,
  useGetLabBloodBankCrossmatchQuery,
  useGetLabBloodBankTransfusionQuery,

  useGetLabAPCaseQuery,
  useCreateLabAPCaseMutation,
  useRecordLabAPGrossExamMutation,
  useAddLabAPBlockMutation,
  useAddLabAPSlideMutation,
  useSaveLabAPDraftReportMutation,
  useSignOutLabAPReportMutation,
  useAmendLabAPReportMutation,
  useGetLabAPBlockBarcodeSvgQuery,
  useLazyGetLabAPBlockBarcodeSvgQuery,
  useGetLabAPSlideBarcodeSvgQuery,
  useLazyGetLabAPSlideBarcodeSvgQuery,

  useGetLabAPGrossExamQuery,
  useGetLabAPBlockQuery,
  useGetLabAPSlideQuery,
  useGetLabAPSynopticReportQuery,

  useGetLabMolecularAssayQuery,
  useAddLabMolecularAssayMutation,
  useUpdateLabMolecularAssayMutation,
  useDeleteLabMolecularAssayMutation,

  useGetLabMolecularRunQuery,
  useCreateLabMolecularRunMutation,
  useAddLabMolecularRunSampleMutation,
  useStartLabMolecularRunMutation,
  useCompleteLabMolecularRunMutation,
  useRecordLabMolecularVariantMutation,
  useFinalizeLabMolecularRunSampleMutation,

  useGetLabMolecularRunSampleQuery,
  useGetLabMolecularVariantQuery,

  useGetLabRefLabCatalogQuery,
  useAddLabRefLabCatalogMutation,
  useUpdateLabRefLabCatalogMutation,
  useDeleteLabRefLabCatalogMutation,

  useGetLabRefLabSendOutQuery,
  useCreateLabRefLabSendOutMutation,
  useShipLabRefLabSendOutMutation,
  useReceiveLabRefLabResultMutation,
  useReconcileLabRefLabSendOutMutation,

  useGetLabQMSCalibrationQuery,
  useAddLabQMSCalibrationMutation,
  useDeleteLabQMSCalibrationMutation,

  useGetLabQMSProficiencyTestQuery,
  useAddLabQMSProficiencyTestMutation,
  useDeleteLabQMSProficiencyTestMutation,

  useGetLabQMSNonConformityQuery,
  useAddLabQMSNonConformityMutation,
  useUpdateLabQMSNonConformityMutation,
} = labMasterApi;
