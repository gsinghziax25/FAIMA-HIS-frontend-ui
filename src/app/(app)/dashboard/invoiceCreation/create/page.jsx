"use client";
import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GoArrowLeft } from "react-icons/go";
import { GiExitDoor } from "react-icons/gi";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GoDownload } from "react-icons/go";
import { useForm } from "react-hook-form";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InvoiceHeader from "@/components/invoice/Invoiceheader";
import PatientDetails from "@/components/invoice/Patientdetails";
import ServiceTable from "@/components/invoice/Servicetable";
import InvoiceTotals from "@/components/invoice/Invoicetotals";
import NotesSection from "@/components/invoice/Notessection";
import ServiceModal from "@/components/invoice/Servicemodal";
import PaymentDialog from "@/components/billing/PaymentDialog";
import PaymentMethodDialog from "@/components/billing/PaymentMethodDialog";
import { useInvoiceData } from "@/components/invoice/Userinvoice";
import {
  useInvoiceCreateMutation,
  useInvoiceServiceDeleteMutation,
  useInvoiceUpdateMutation,
  usePatientInvoiceQuery,
  useServiceCreateMutation,
} from "@/features/api/invoiceApi";
import { handleApiSuccess } from "@/utils/apiErrorHandler";
import { handleApiError } from "@/utils/alertServices";
import {
  DEFAULT_SERVICE_FORM,
  calculateTotals,
  createInvoicePayload,
  createServiceFormFromRow,
  createServicePayloadList,
  getDownloadedServices,
  getInvoiceNumber,
  getPatientFromInvoiceInfo,
  mapAdditionalTaxes,
  normalizeInvoiceServiceRow,
} from "./constants";
import { showAlert } from "@/utils/sweetalert";
import {
  usePatientAddressesQuery,
  usePatientByIdQuery,
} from "@/features/api/patientApi";
import { useServicesDataByAppointmentQuery } from "@/features/api/serviceMaster";
import { useProviderByIdQuery } from "@/features/api/appointmentApi";
import { useLazyResolveDepartmentInvoiceTypeQuery } from "@/features/api/invoiceApi";
import { useT } from "@/lib/i18n/useT";

const getDefaultServiceForm = () => ({ ...DEFAULT_SERVICE_FORM, taxes: [] });
const getStoredUser = () => {
  if (typeof window === "undefined") return null;
  const rawData = localStorage.getItem("hisuser");
  return rawData ? JSON.parse(rawData) : null;
};
const getStoredAppointmentResponse = () => {
  if (typeof window === "undefined") return {};

  const storedAppointment = window.sessionStorage.getItem(
    "appointmentResponse"
  );

  if (!storedAppointment) return {};

  try {
    const parsedAppointment = JSON.parse(storedAppointment);
    return parsedAppointment && typeof parsedAppointment === "object"
      ? parsedAppointment
      : {};
  } catch (error) {
    console.warn("Invalid appointmentResponse in sessionStorage", error);
    return {};
  }
};

const InvoiceCreatePage = () => {
  const t = useT("billing");
  const [savedPayment, setSavedPayment] = useState(null);
  const [cardStep, setCardStep] = useState(null);
  const appointmentResponse = savedPayment
    ? savedPayment.appointmentResponse
    : getStoredAppointmentResponse();
  console.log(
    appointmentResponse?.subServiceId,
    "appointmentResponsesdhgrtjytkj5"
  );
  const appointmentProviderId = appointmentResponse?.providerId;
  const { data: providerRes } = useProviderByIdQuery(appointmentProviderId, {
    skip: !appointmentProviderId,
  });
  const appointmentPatientId = appointmentResponse?.patientId;
  const { data: appointmentPatientData } = usePatientByIdQuery(
    appointmentPatientId,
    {
      skip: !appointmentPatientId,
    }
  );

  const { data: allPatientAddress } = usePatientAddressesQuery({}); //allpatientsAddress

  const { data: appointmentServiceResponse } =
    useServicesDataByAppointmentQuery(
      { subServiceId: appointmentResponse?.subServiceId },
      {
        skip: !appointmentResponse?.subServiceId,
      }
    );

  const servicesDataByAppointment =
    appointmentServiceResponse?.data ?? appointmentServiceResponse;

  console.log(servicesDataByAppointment, "servicesDataByAppointment");

  const finalPatientAddressData = allPatientAddress?.data?.find(
    (patient) => patient?.patientId === appointmentPatientId
  );

  const finalPatientData = appointmentPatientData?.data;

  console.log(finalPatientData, "finalPatientData");

  const isAppointmentBooked =
    savedPayment?.appointment ??
    sessionStorage.getItem("isAppointmentBooked") === "true";
  console.log(isAppointmentBooked);
  const searchParams = useSearchParams();
  const walkInFlowId = searchParams.get("walkIn");
  const [notes, setNotes] = useState("");
  const invoiceId = searchParams.get("invoiceId");
  const invoiceNo = searchParams.get("invoiceNo");
  const [deleteServiceById] = useInvoiceServiceDeleteMutation();
  const {
    data: patientInvoiceInfo,
    isLoading: patientInvoiceLoading,
    isFetching: patientInvoiceFetching,
  } = usePatientInvoiceQuery(
    { id: invoiceId },
    { skip: !invoiceId, refetchOnMountOrArgChange: true }
  );
  const router = useRouter();
  const form3Ref = useRef(null);
  const hydratedInvoiceRef = useRef(null);

  const id = invoiceId;

  const [selectedPatient, setSelectedPatient] = useState("");
  useEffect(() => {
    if (isAppointmentBooked && !invoiceId && finalPatientData?.id) {
      setSelectedPatient({
        ...finalPatientData,
        name: [
          finalPatientData.patientName,
          finalPatientData.patientMiddleName,
          finalPatientData.patientLastName,
        ]
          .filter(Boolean)
          .join(" "),
      });
    }
  }, [isAppointmentBooked, invoiceId, finalPatientData]);
  const [selectedFinancialYear, setSelectedFinancialYear] = useState("");
  const [selectedInvoiceType, setSelectedInvoiceType] = useState("");
  const [selectedVoucher, setSelectedVoucher] = useState("");
  const [invoiceFormatId, setInvoiceFormatId] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  const handleInvoiceTypeChange = (typeId) => {
    setSelectedInvoiceType(typeId);
    setValidationErrors((prev) => ({
      ...prev,
      invoiceType: "",
      invoiceFormat: "",
    }));
    if (typeId && apiData.invoiceFormat?.data) {
      const matchedFormat = apiData.invoiceFormat.data.find(
        (f) =>
          f.isActive !== false && String(f.invoiceTypeId) === String(typeId)
      );
      setInvoiceFormatId(matchedFormat ? matchedFormat.id : "");
    } else {
      setInvoiceFormatId("");
    }
  };

  const [resolveInvoiceType] = useLazyResolveDepartmentInvoiceTypeQuery();
  const invoiceTypeResolvedRef = useRef(false);

  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [additionalTaxes, setAdditionalTaxes] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const paymentInvoiceId =
    savedPayment?.invoiceId || searchParams.get("paymentInvoiceId");
  const [serviceForm, setServiceForm] = useState(getDefaultServiceForm);

  const [services, setServices] = useState([]);
  const isEditMode = Boolean(invoiceId);

  // Invoice Type / Invoice Format are deliberately not user-facing fields — the billing-desk
  // user has no finance/accounting background to pick a classification correctly. Resolved
  // silently here via the DepartmentInvoiceTypeMapping config (an admin sets the default;
  // once a real Provider->Department link exists elsewhere in the system, this same call can
  // start passing a real departmentId for per-department resolution instead of always
  // falling back to the single configured default).
  useEffect(() => {
    if (isEditMode || invoiceTypeResolvedRef.current) return;
    const localUser = getStoredUser();
    const tenantId = localUser?.userData?.user?.tenantId;
    const entityId = localUser?.userData?.user?.selectedEntityId;
    if (!tenantId || !entityId) return;

    invoiceTypeResolvedRef.current = true;
    resolveInvoiceType({ tenantId, entityId, departmentId: null })
      .unwrap()
      .then((res) => {
        const resolvedId = res?.data?.invoiceTypeId;
        if (resolvedId) handleInvoiceTypeChange(resolvedId);
      })
      .catch(() => {
        // No default configured yet — the existing invoiceFormat-derived fallback effect
        // below still applies, so invoice creation isn't blocked either way.
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditMode]);

  const { register } = useForm();

  const apiData = useInvoiceData(id);

  const [addInvoice, { isLoading: isCreating }] = useInvoiceCreateMutation();
  const [updateInvoice, { isLoading: isUpdateInvoice }] =
    useInvoiceUpdateMutation();

  const [servicePost] = useServiceCreateMutation();

  const isSaving = isCreating || isSubmitting;

  const handelSubmitDetail = async (e) => {
    e.preventDefault();
    if (paymentInvoiceId || isSaving) return;

    // Invoice Type / Invoice Format are resolved automatically (see the
    // resolveInvoiceType effect above) rather than picked by the user, so they're no
    // longer validated here as required fields.
    setIsSubmitting(true);

    try {
      const pendingWalkIn = walkInFlowId
        ? JSON.parse(sessionStorage.getItem("pendingWalkIn") || "null")
        : null;
      if (
        walkInFlowId &&
        (pendingWalkIn?.flowId !== walkInFlowId ||
          selectedPatient?.id !== pendingWalkIn?.payload?.patientId)
      ) {
        throw new Error(
          "Please select the walk-in patient before saving the invoice."
        );
      }
      // if (!selectedPatient?.id) {
      //   throw { message: "Please select a patient before saving." };
      // }

      // if (!services.length) {
      //   throw { message: "Please add at least one service." };
      // }

      const currentdateISO = new Date().toISOString();
      const totals = calculateTotals(services, additionalTaxes);

      const rawData = localStorage.getItem("hisuser");
      const localoUser = rawData ? JSON.parse(rawData) : null;
      const servicePayloadList = createServicePayloadList(
        services,
        apiData,
        servicesDataByAppointment,
        providerRes
      );
      console.log(providerRes, "providerRes");
      const finalInvoiceNo = getInvoiceNumber({
        invoiceNo,
        patientInvoiceInfo,
        apiData,
      });
      const payload = createInvoicePayload({
        isEditMode,
        finalPatientAddressData,
        appointmentResponse,
        finalPatientData,
        apiData,
        currentdateISO,
        invoiceId,
        invoiceNo: finalInvoiceNo,
        notes,
        selectedPatient,
        totals,
        user: localoUser,
        financialId: selectedFinancialYear,
        invoiceTypeId: selectedInvoiceType,
        voucherId: selectedVoucher,
        invoiceFormatId: invoiceFormatId,
      });

      let createdInvoiceId;
      if (isEditMode) {
        await updateInvoice({ payload }).unwrap();

        await servicePost(
          servicePayloadList.map((item) => ({
            ...item,
            ...(item.InvoiceServiceId && {
              InvoiceServiceId: item.InvoiceServiceId,
            }),
            invoiceId,
            invoiceNo: finalInvoiceNo,
          }))
        ).unwrap();
      } else {
        const invoiceResponse = await addInvoice({ payload }).unwrap();
        createdInvoiceId =
          invoiceResponse?.data?.id || invoiceResponse?.id || "";

        await servicePost(
          servicePayloadList.map((item) => ({
            ...item,
            invoiceId: createdInvoiceId,
          }))
        ).unwrap();
      }

      handleApiSuccess(
        isEditMode
          ? t("invoiceCreation.create.toast.updated")
          : t("invoiceCreation.create.toast.created")
      );

      if (pendingWalkIn) {
        sessionStorage.setItem(
          "pendingWalkIn",
          JSON.stringify({
            ...pendingWalkIn,
            invoiceSaved: true,
          })
        );
      }
      const shouldReturnToAppointmentList = isAppointmentBooked;
      sessionStorage.removeItem("isAppointmentBooked");
      sessionStorage.removeItem("appointmentResponse");

      if (createdInvoiceId) {
        setSavedPayment({
          invoiceId: createdInvoiceId,
          walkIn: pendingWalkIn ? walkInFlowId : null,
          appointment: shouldReturnToAppointmentList,
          appointmentResponse,
        });
        return;
      }

      router.push(
        pendingWalkIn
          ? `/dashboard/appointmentCreation?tab=walkin&walkIn=${walkInFlowId}`
          : shouldReturnToAppointmentList
          ? "/dashboard/appointmentCreation"
          : "/dashboard/invoiceCreation"
      );
    } catch (error) {
      console.error("Invoice Error:", {
        message: error?.message,
        status: error?.status,
        data: error?.data,
        full: error,
      });
      handleApiError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Populate form in edit mode
  useEffect(() => {
    const hydrationKey = invoiceId || id || "";

    if (
      isEditMode &&
      apiData.invoiceDetails &&
      !apiData.isLoading &&
      !patientInvoiceLoading &&
      !patientInvoiceFetching
    ) {
      if (hydratedInvoiceRef.current === hydrationKey) {
        return;
      }

      const invoice = apiData.invoiceDetails;

      if (form3Ref.current) {
        const invoiceNoInput =
          form3Ref.current.querySelector('[name="invoiceNo"]');
        const dateInput = form3Ref.current.querySelector('[name="date"]');
        if (invoiceNoInput) invoiceNoInput.value = invoice.invoiceNo || "";
        if (dateInput && invoice.invoiceDate) {
          const date = new Date(invoice.invoiceDate);
          dateInput.value = date.toISOString().split("T")[0];
        }
      }

      const patient =
        getPatientFromInvoiceInfo(patientInvoiceInfo) ||
        apiData.patientInfo.find((p) => p.id === invoice.patientId);
      if (patient) setSelectedPatient(patient);
      if (invoice.financialId) {
        setSelectedFinancialYear(invoice.financialId);
      }
      if (invoice.invoiceTypeId) {
        setSelectedInvoiceType(invoice.invoiceTypeId);
      }
      if (invoice.voucherId || invoice.voucherTypeId) {
        setSelectedVoucher(invoice.voucherId || invoice.voucherTypeId);
      }
      if (invoice.invoiceFormatId || invoice.invoiceFormatId) {
        setInvoiceFormatId(invoice.invoiceFormatId || invoice.invoiceFormatId);
      }
      if (apiData.invoiceServiceTaxes?.length > 0) {
        setAdditionalTaxes(mapAdditionalTaxes(apiData));
      }

      // Populate services from downloadInvoiceData
      const downloadedServices = getDownloadedServices(
        patientInvoiceInfo,
        apiData
      );

      if (downloadedServices.length > 0) {
        const mappedServices = downloadedServices.map((s) =>
          normalizeInvoiceServiceRow(s, apiData)
        );
        setServices(mappedServices);
        hydratedInvoiceRef.current = hydrationKey;
      }
    } else if (!isEditMode) {
      hydratedInvoiceRef.current = null;
    }
  }, [
    isEditMode,
    invoiceId,
    id,
    patientInvoiceInfo,
    apiData,
    apiData.invoiceDetails,
    apiData.downloadInvoiceData,
    apiData.isLoading,
    apiData.invoiceByIdLoading,
    apiData.downloadInvoiceLoading,
    patientInvoiceLoading,
    patientInvoiceFetching,
  ]);

  // Populate default values in create mode when data is loaded
  useEffect(() => {
    if (!isEditMode && !apiData.isLoading) {
      if (!selectedFinancialYear && apiData.financialId?.data) {
        const activeFin = apiData.financialId.data.find(
          (f) => f.isActive === true
        );
        const defaultFin =
          activeFin?.id || apiData.financialId.data[0]?.id || "";
        setSelectedFinancialYear(defaultFin);
      }
      if (!selectedInvoiceType && apiData.invoiceFormat?.data) {
        const defaultType = apiData.invoiceFormat.data[0]?.invoiceTypeId || "";
        setSelectedInvoiceType(defaultType);
        if (!invoiceFormatId) {
          const matchedFormat = apiData.invoiceFormat.data.find(
            (f) => String(f.invoiceTypeId) === String(defaultType)
          );
          setInvoiceFormatId(matchedFormat?.id || "");
        }
      }
      if (!selectedVoucher && apiData.voucherType?.data) {
        const defaultVoucher = apiData.voucherType.data[0]?.id || "";
        setSelectedVoucher(defaultVoucher);
      }
    }
  }, [
    isEditMode,
    apiData.isLoading,
    apiData.financialId,
    apiData.invoiceFormat,
    apiData.voucherType,
    selectedFinancialYear,
    selectedInvoiceType,
    selectedVoucher,
    invoiceFormatId,
  ]);

  const totals = calculateTotals(services, additionalTaxes);

  const handleAddService = () => {
    setEditingService(null);
    setServiceForm(getDefaultServiceForm());
    setShowModal(true);
  };

  const handleEditService = (service) => {
    setEditingService(service);
    setServiceForm(createServiceFormFromRow(service, apiData));
    setShowModal(true);
  };

  const handleDeleteService = async (id) => {
    const serviceToDelete = services.find((s) => s.id === id);
    console.log(serviceToDelete, "serviceToDelete");
    const backendId = serviceToDelete?.invoiceServiceId;
    console.log(backendId, "backendId");

    if (backendId) {
      try {
        const response = await deleteServiceById({ id: backendId }).unwrap();
        setServices(services.filter((service) => service.id !== id));
        showAlert(
          "success",
          response?.message || t("invoiceCreation.create.toast.serviceDeleted")
        );
      } catch (error) {
        showAlert(
          "error",
          error?.data?.message ||
            t("invoiceCreation.create.toast.serviceDeleteFailed")
        );
      }
    } else {
      setServices(services.filter((service) => service.id !== id));
      showAlert("success", t("invoiceCreation.create.toast.serviceRemoved"));
    }
  };

  const handlePrint = () => {
    // Navigate to invoice view for printing
    router.push(`/dashboard/invoiceView?InvoiceId=${id}`);
  };

  const handleDownload = () => {
    // Navigate to invoice view for downloading
    router.push(`/dashboard/invoiceView?InvoiceId=${id}&download=true`);
  };

  // Show loading state while critical data is loading
  const isEditDataLoading =
    isEditMode &&
    (apiData.isLoading || patientInvoiceLoading || patientInvoiceFetching);

  if (apiData.isLoading || isEditDataLoading) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full flex items-center justify-center">
        <div className="text-center">
          <AiOutlineLoading3Quarters className="animate-spin w-12 h-12 mx-auto text-primary" />
          <p className="mt-4 text-gray-600">
            {t("invoiceCreation.create.loading")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        hidden={cardStep === "payment"}
        className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full"
      >
        <div className="flex flex-wrap gap-3 justify-between items-center mb-3">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/invoiceCreation"
              className="group flex items-center gap-1.5 text-sm text-gray-500 duration-200 hover:text-(--primary-red)"
            >
              <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1 rtl:rotate-180 w-4 h-4" />
              {t("invoiceCreation.create.breadcrumb")}
            </Link>
            <span className="text-gray-300">/</span>
            <h1 className="text-lg font-bold text-[#1E3553] leading-none">
              {isEditMode
                ? t("invoiceCreation.create.titleEdit")
                : t("invoiceCreation.create.titleCreate")}
            </h1>
            {/* <span className="inline-flex items-center rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold px-2.5 py-1">
            {isEditMode
              ? t("invoiceCreation.create.badgeEditing")
              : t("invoiceCreation.create.badgeDraft")}
          </span> */}
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 text-sm text-gray-500 group duration-200 hover:text-(--primary-red) me-1"
            >
              <GiExitDoor className="transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1 w-4 h-4" />
              {t("invoiceCreation.create.exit")}
            </Link>
            {isEditMode && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handlePrint}
                  disabled={false}
                >
                  <GoDownload className="w-4 h-4" /> {t("common.print")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleDownload}
                  disabled={false}
                >
                  <GoDownload className="w-4 h-4" />{" "}
                  {t("invoiceCreation.create.download")}
                </Button>
              </>
            )}
            {!isEditMode && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => router.push("/dashboard/invoiceCreation")}
                fullWidth={undefined}
                loading={undefined}
                icon={undefined}
              >
                {t("common.cancel")}
              </Button>
            )}
            <Button
              type="submit"
              form="invoice-form"
              variant="danger"
              size="sm"
              disabled={
                isSaving ||
                Boolean(paymentInvoiceId) ||
                !services?.length ||
                !selectedPatient
              }
            >
              {isSaving ? (
                <>
                  <AiOutlineLoading3Quarters className="animate-spin w-4 h-4" />
                  {isEditMode
                    ? t("invoiceCreation.create.updating")
                    : t("common.saving")}
                </>
              ) : (
                <>
                  {isEditMode
                    ? t("invoiceCreation.create.updateInvoice")
                    : t("invoiceCreation.create.saveInvoice")}
                </>
              )}
            </Button>
          </div>
        </div>

        <div>
          <Card className="border border-gray-200 shadow-sm rounded-xl pt-0 pb-0 gap-0 overflow-hidden">
            <form
              id="invoice-form"
              ref={form3Ref}
              onSubmit={handelSubmitDetail}
            >
              <InvoiceHeader
                validationErrors={validationErrors}
                isEditMode={isEditMode}
                invoiceNo={
                  patientInvoiceInfo?.data?.invoiceNo ||
                  apiData.invoiceDetails?.invoiceNo
                }
                financialYear={selectedFinancialYear}
                setFinancialYear={setSelectedFinancialYear}
              />
              <PatientDetails
                finalPatientData={finalPatientData}
                finalPatientAddressData={finalPatientAddressData}
                isEditMode={isEditMode}
                selectedPatient={{
                  ...selectedPatient,
                  patientAddress: apiData.patientAddress,
                }}
                setSelectedPatient={setSelectedPatient}
                register={register}
                patientInvoiceInfo={patientInvoiceInfo}
                isAppointmentBooked={isAppointmentBooked}
              />

              <ServiceTable
                providerRes={providerRes}
                appointmentResponse={appointmentResponse}
                isAppointmentBooked={isAppointmentBooked}
                services={services}
                onAddService={handleAddService}
                onEditService={handleEditService}
                onDeleteService={handleDeleteService}
                patientInvoiceInfo={patientInvoiceInfo}
                isEditMode={isEditMode}
                setServices={setServices}
                servicesDataByAppointment={servicesDataByAppointment}
              />

              {/* <PaymentDetails /> */}

              <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-gray-200 border-t border-gray-200">
                <NotesSection
                  isEditMode={isEditMode}
                  notes={notes}
                  setNotes={setNotes}
                  patientInvoiceInfo={patientInvoiceInfo}
                />
                <InvoiceTotals
                  totals={totals}
                  additionalTaxes={additionalTaxes}
                  onAdditionalTaxesChange={setAdditionalTaxes}
                  taxOptions={apiData.TaxOptions}
                />
              </div>
            </form>
          </Card>
          {paymentInvoiceId && cardStep !== "payment" && (
            <PaymentMethodDialog
              invoiceId={paymentInvoiceId}
              onChooseCard={() => setCardStep("payment")}
              initialMethod={cardStep === "selection" ? "Card" : "Cash"}
              walkIn={
                savedPayment ? savedPayment.walkIn : searchParams.get("walkIn")
              }
              appointment={
                savedPayment?.appointment ??
                searchParams.get("appointment") === "true"
              }
            />
          )}
          {showModal && (
            <ServiceModal
              showModal={showModal}
              setShowModal={setShowModal}
              editingService={editingService}
              serviceForm={serviceForm}
              setServiceForm={setServiceForm}
              services={services}
              setServices={setServices}
              apiData={apiData}
            />
          )}
        </div>
      </div>
      {paymentInvoiceId && cardStep === "payment" && (
        <PaymentDialog
          invoiceId={paymentInvoiceId}
          initialMode="Card"
          open
          onClose={() => setCardStep("selection")}
        />
      )}
    </>
  );
};

export default InvoiceCreatePage;
