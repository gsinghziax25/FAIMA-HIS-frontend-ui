import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import persistStorage from "./persistStorage";
import authReducer from "@/features/slices/authSlice";
import geoLocationReducer from "@/features/slices/geoLocationSlice";
import { authApi } from "@/features/api/authApi";
import { usersApi } from "@/features/api/usersApi";
import { serviceCreationApi } from "@/features/api/serviceCreationApi";
import { serviceMasterApi } from "@/features/api/serviceMaster";
import { inventoryTypeApi } from "@/features/api/inventoryApi";
import masterReducer from "@/features/slices/masterSlice";
import userReducer from "@/features/slices/userSlice";
import loginReducer from "@/features/slices/loginSlice";
import socialConnectionsReducer from "@/features/slices/socialConnectionsSlice";
import campaignWizardReducer from "@/features/slices/campaignWizardSlice";
import { rolesApi } from "@/features/api/rolesApi";
import { tenantApi } from "@/features/api/tenantApi";
import { menusApi } from "@/features/api/menusApi";
import { clinicTypeApi } from "@/features/api/clinicTypeApi";
import { geoApi } from "@/features/api/geoApi";
import { financialApi } from "@/features/api/financialApi";
import { invoiceApi } from "@/features/api/invoiceApi";
import { locationApi } from "@/features/api/locationApi";
import { configApi } from "@/features/api/configApi";
import { doctorApi } from "@/features/api/doctorApi";
import { taxApi } from "@/features/api/taxApi";
import { discountApi } from "@/features/api/discountApi";
import { patientApi } from "@/features/api/patientApi";
import { patientArabicApi } from "@/features/api/patientArabicApi";
import { patientDocumentApi } from "@/features/api/patientDocumentApi";
import { patientCoverageApi } from "@/features/api/patientCoverageApi";
import { patientConsentApi } from "@/features/api/patientConsentApi";
import { patientPrintApi } from "@/features/api/patientPrintApi";
import { appointmentApi } from "@/features/api/appointmentApi";
import { vitalApi } from "@/features/api/vitalApi";
import { socialHistoryApi } from "@/features/api/socialHistoryApi";
import { medicineApi } from "@/features/api/medicineApi";
import { formularyApi } from "@/features/api/formularyApi";
import { visitApi } from "@/features/api/visitApi";
import { diagnosisApi } from "@/features/api/diagnosisApi";
import { investigationApi } from "@/features/api/investigationApi";
import { procedureApi } from "@/features/api/procedureApi";
import { opdMasterApi } from "@/features/api/opdMasterApi";
import { leadApi } from "@/features/api/leadApi";
import { paymentsApi } from "@/features/api/paymentsApi";
import { referringDoctorApi } from "@/features/api/referringDoctorApi";
import { insuranceProviderApi } from "@/features/api/insuranceProviderApi";
import { contactApi } from "@/features/api/contactApi";
import { tagApi } from "@/features/api/tagApi";
import { crmApi } from "@/features/api/crmApi";
import { pipelineApi } from "@/features/api/pipelineApi";
import { emailTemplateApi } from "@/features/api/emailTemplateApi";
import { dealApi } from "@/features/api/dealApi";
import { activityApi } from "@/features/api/activityApi";
import { reportApi } from "@/features/api/reportApi";
import { customFieldApi } from "@/features/api/customFieldApi";
import { inventoryTransactionsApi } from "@/features/api/inventoryTransactionsApi";
import { physicalExaminationApi } from "@/features/api/physicalExamination";
import { opdWorkflowApi } from "@/features/api/opdWorkflowApi";
import { departmentApi } from "@/features/api/departmentApi";
import { providerProfileApi } from "@/features/api/providerProfile";
import { aiApi } from "@/features/api/aiApi";
import { financeAccountGroupApi } from "@/features/api/financeAccountGroupApi";
import { financeSimpleMastersApi } from "@/features/api/financeSimpleMastersApi";
import { financeAccountApi } from "@/features/api/financeAccountApi";
import { financeVouchersMastersApi } from "@/features/api/financeVouchersMastersApi";
import { financeVoucherApi } from "@/features/api/financeVoucherApi";
import { financeReportsApi } from "@/features/api/financeReportsApi";
import { financePeriodCloseApi } from "@/features/api/financePeriodCloseApi";
import { financeRecurringJournalApi } from "@/features/api/financeRecurringJournalApi";
import { financeReceivableApi } from "@/features/api/financeReceivableApi";
import { financeBudgetApi } from "@/features/api/financeBudgetApi";
import { financeBankReconciliationApi } from "@/features/api/financeBankReconciliationApi";
import { financeOpeningBalanceApi } from "@/features/api/financeOpeningBalanceApi";
import { financeTargetApi } from "@/features/api/financeTargetApi";
import { financePostingApi } from "@/features/api/financePostingApi";
import { financeFixedAssetApi } from "@/features/api/financeFixedAssetApi";
import { delegationApi } from "@/features/api/delegationApi";
import { ipdApi } from "@/features/api/ipdApi";
import { ipdMedicationApi } from "@/features/api/ipdMedicationApi";
import { ipdNotesIoApi } from "@/features/api/ipdNotesIoApi";
import { ipdConsultationApi } from "@/features/api/ipdConsultationApi";
import { ipdPatientSafetyApi } from "@/features/api/ipdPatientSafetyApi";
import { ipdReferralApi } from "@/features/api/ipdReferralApi";
import { patientProblemApi } from "@/features/api/patientProblemApi";
import { otApi } from "@/features/api/otApi";
import { mrdApi } from "@/features/api/mrdApi";

const persistedCampaignWizard = persistReducer(
  { key: "campaignWizard", storage: persistStorage },
  campaignWizardReducer
);

import { edApi } from "@/features/api/edApi";
import { labMasterApi } from "@/features/api/labMasterApi";
import { labWorkflowApi } from "@/features/api/labWorkflowApi";
import { radiologyApi } from "@/features/api/radiologyApi";
import { providerNurseApi } from "@/features/api/providerNurseApi";
export const store = configureStore({
  reducer: {
    auth: authReducer,
    users: userReducer,
    masters: masterReducer,
    geoLocation: geoLocationReducer,
    login: loginReducer,
    socialConnections: socialConnectionsReducer,
    campaignWizard: persistedCampaignWizard,
    [authApi.reducerPath]: authApi.reducer,
    [usersApi.reducerPath]: usersApi.reducer,
    [serviceCreationApi.reducerPath]: serviceCreationApi.reducer,
    [serviceMasterApi.reducerPath]: serviceMasterApi.reducer,
    [rolesApi.reducerPath]: rolesApi.reducer,
    [tenantApi.reducerPath]: tenantApi.reducer,
    [menusApi.reducerPath]: menusApi.reducer,
    [clinicTypeApi.reducerPath]: clinicTypeApi.reducer,
    [geoApi.reducerPath]: geoApi.reducer,
    [financialApi.reducerPath]: financialApi.reducer,
    [invoiceApi.reducerPath]: invoiceApi.reducer,
    [locationApi.reducerPath]: locationApi.reducer,
    [configApi.reducerPath]: configApi.reducer,
    [doctorApi.reducerPath]: doctorApi.reducer,
    [taxApi.reducerPath]: taxApi.reducer,
    [discountApi.reducerPath]: discountApi.reducer,
    [patientApi.reducerPath]: patientApi.reducer,
    [patientArabicApi.reducerPath]: patientArabicApi.reducer,
    [patientDocumentApi.reducerPath]: patientDocumentApi.reducer,
    [patientCoverageApi.reducerPath]: patientCoverageApi.reducer,
    [patientConsentApi.reducerPath]: patientConsentApi.reducer,
    [patientPrintApi.reducerPath]: patientPrintApi.reducer,
    [appointmentApi.reducerPath]: appointmentApi.reducer,
    [vitalApi.reducerPath]: vitalApi.reducer,
    [socialHistoryApi.reducerPath]: socialHistoryApi.reducer,
    [physicalExaminationApi.reducerPath]: physicalExaminationApi.reducer,
    [medicineApi.reducerPath]: medicineApi.reducer,
    [formularyApi.reducerPath]: formularyApi.reducer,
    [visitApi.reducerPath]: visitApi.reducer,
    [diagnosisApi.reducerPath]: diagnosisApi.reducer,
    [investigationApi.reducerPath]: investigationApi.reducer,
    [procedureApi.reducerPath]: procedureApi.reducer,
    [opdMasterApi.reducerPath]: opdMasterApi.reducer,
    [leadApi.reducerPath]: leadApi.reducer,
    [paymentsApi.reducerPath]: paymentsApi.reducer,
    [referringDoctorApi.reducerPath]: referringDoctorApi.reducer,
    [insuranceProviderApi.reducerPath]: insuranceProviderApi.reducer,
    [contactApi.reducerPath]: contactApi.reducer,
    [tagApi.reducerPath]: tagApi.reducer,
    [crmApi.reducerPath]: crmApi.reducer,
    [pipelineApi.reducerPath]: pipelineApi.reducer,
    [emailTemplateApi.reducerPath]: emailTemplateApi.reducer,
    [dealApi.reducerPath]: dealApi.reducer,
    [activityApi.reducerPath]: activityApi.reducer,
    [reportApi.reducerPath]: reportApi.reducer,
    [customFieldApi.reducerPath]: customFieldApi.reducer,
    [inventoryTypeApi.reducerPath]: inventoryTypeApi.reducer,
    [inventoryTransactionsApi.reducerPath]: inventoryTransactionsApi.reducer,
    [opdWorkflowApi.reducerPath]: opdWorkflowApi.reducer,
    [departmentApi.reducerPath]: departmentApi.reducer,
    [providerProfileApi.reducerPath]: providerProfileApi.reducer,
    [aiApi.reducerPath]: aiApi.reducer,
    [financeAccountGroupApi.reducerPath]: financeAccountGroupApi.reducer,
    [financeSimpleMastersApi.reducerPath]: financeSimpleMastersApi.reducer,
    [financeAccountApi.reducerPath]: financeAccountApi.reducer,
    [financeVouchersMastersApi.reducerPath]: financeVouchersMastersApi.reducer,
    [financeVoucherApi.reducerPath]: financeVoucherApi.reducer,
    [financeReportsApi.reducerPath]: financeReportsApi.reducer,
    [financePeriodCloseApi.reducerPath]: financePeriodCloseApi.reducer,
    [financeRecurringJournalApi.reducerPath]:
      financeRecurringJournalApi.reducer,
    [financeReceivableApi.reducerPath]: financeReceivableApi.reducer,
    [financeBudgetApi.reducerPath]: financeBudgetApi.reducer,
    [financeBankReconciliationApi.reducerPath]:
      financeBankReconciliationApi.reducer,
    [financeOpeningBalanceApi.reducerPath]: financeOpeningBalanceApi.reducer,
    [financeTargetApi.reducerPath]: financeTargetApi.reducer,
    [financePostingApi.reducerPath]: financePostingApi.reducer,
    [financeFixedAssetApi.reducerPath]: financeFixedAssetApi.reducer,
    [delegationApi.reducerPath]: delegationApi.reducer,
    [ipdApi.reducerPath]: ipdApi.reducer,
    [ipdMedicationApi.reducerPath]: ipdMedicationApi.reducer,
    [ipdNotesIoApi.reducerPath]: ipdNotesIoApi.reducer,
    [ipdConsultationApi.reducerPath]: ipdConsultationApi.reducer,
    [ipdPatientSafetyApi.reducerPath]: ipdPatientSafetyApi.reducer,
    [ipdReferralApi.reducerPath]: ipdReferralApi.reducer,
    [patientProblemApi.reducerPath]: patientProblemApi.reducer,
    [otApi.reducerPath]: otApi.reducer,
    [mrdApi.reducerPath]: mrdApi.reducer,
    [edApi.reducerPath]: edApi.reducer,
    [labMasterApi.reducerPath]: labMasterApi.reducer,
    [labWorkflowApi.reducerPath]: labWorkflowApi.reducer,
    [radiologyApi.reducerPath]: radiologyApi.reducer,
    [providerNurseApi.reducerPath]: providerNurseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(
      authApi.middleware,
      usersApi.middleware,
      serviceCreationApi.middleware,
      serviceMasterApi.middleware,
      rolesApi.middleware,
      tenantApi.middleware,
      menusApi.middleware,
      clinicTypeApi.middleware,
      geoApi.middleware,
      financialApi.middleware,
      invoiceApi.middleware,
      locationApi.middleware,
      configApi.middleware,
      doctorApi.middleware,
      taxApi.middleware,
      discountApi.middleware,
      patientApi.middleware,
      patientArabicApi.middleware,
      patientDocumentApi.middleware,
      patientCoverageApi.middleware,
      patientConsentApi.middleware,
      patientPrintApi.middleware,
      appointmentApi.middleware,
      vitalApi.middleware,
      socialHistoryApi.middleware,
      physicalExaminationApi.middleware,
      medicineApi.middleware,
      formularyApi.middleware,
      visitApi.middleware,
      diagnosisApi.middleware,
      investigationApi.middleware,
      procedureApi.middleware,
      opdMasterApi.middleware,
      leadApi.middleware,
      paymentsApi.middleware,
      referringDoctorApi.middleware,
      insuranceProviderApi.middleware,
      contactApi.middleware,
      tagApi.middleware,
      crmApi.middleware,
      pipelineApi.middleware,
      emailTemplateApi.middleware,
      dealApi.middleware,
      activityApi.middleware,
      reportApi.middleware,
      customFieldApi.middleware,
      inventoryTypeApi.middleware,
      inventoryTransactionsApi.middleware,
      opdWorkflowApi.middleware,
      departmentApi.middleware,
      providerProfileApi.middleware,
      aiApi.middleware,
      financeAccountGroupApi.middleware,
      financeSimpleMastersApi.middleware,
      financeAccountApi.middleware,
      financeVouchersMastersApi.middleware,
      financeVoucherApi.middleware,
      financeReportsApi.middleware,
      financePeriodCloseApi.middleware,
      financeRecurringJournalApi.middleware,
      financeReceivableApi.middleware,
      financeBudgetApi.middleware,
      financeBankReconciliationApi.middleware,
      financeOpeningBalanceApi.middleware,
      financeTargetApi.middleware,
      financePostingApi.middleware,
      financeFixedAssetApi.middleware,
      delegationApi.middleware,
      ipdApi.middleware,
      ipdMedicationApi.middleware,
      ipdNotesIoApi.middleware,
      ipdConsultationApi.middleware,
      ipdPatientSafetyApi.middleware,
      ipdReferralApi.middleware,
      patientProblemApi.middleware,
      otApi.middleware,
      mrdApi.middleware,
      edApi.middleware,
      labMasterApi.middleware,
      labWorkflowApi.middleware,
      radiologyApi.middleware,
      providerNurseApi.middleware
    ),
});

export const persistor = persistStore(store, {
  manualPersist: typeof window === "undefined",
});

setupListeners(store.dispatch);
