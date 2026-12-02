"use client";

import { useCallback, useRef, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GoArrowLeft, GoDownload } from "react-icons/go";
import { GiExitDoor } from "react-icons/gi";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PatientReturnDetails from "@/components/invoice/PatientReturnInvoice";
import ServiceReturnTable from "@/components/invoice/ServicesReturnTable";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { usePatientsQuery } from "@/features/api/patientApi";
import {
  useInvoiceQuery,
  useInvoiceByIdQuery,
  useInvoiceReturnPostMutation,
  useInvoiceReturnPutMutation,
  useInvoiceReturnGetInfoQuery,
  useInvoiceServiceInfoQuery,
  useInvoiceReturnQuery,
  useInvoiceReturnReasonQuery,
  useInvoiceReturnServicePostMutation,
} from "@/features/api/invoiceApi";
import { FaCheck } from "react-icons/fa";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const InvoiceReturnCreatePage = () => {
  const { data: invoiceReturnList } = useInvoiceReturnReasonQuery({});
  const router = useRouter();
  const t = useT("billing");
  const { lang } = useLocaleFormat();
  const searchParams = useSearchParams();
  const invoiceReturnId = searchParams.get("invoiceReturnId");
  const form3Ref = useRef(null);

  // API Queries
  const { data: patientsData } = usePatientsQuery({});
  const { data: invoicesData } = useInvoiceQuery({});
  const { data: returnsData } = useInvoiceReturnQuery({});
  const [invoiceReturnPost, { isLoading: isCreating }] =
    useInvoiceReturnPostMutation();
  const [invoiceReturnPut, { isLoading: isUpdating }] =
    useInvoiceReturnPutMutation();

  const [serviceReturnPost, { isLoading: isCreatingReturnService }] =
    useInvoiceReturnServicePostMutation();

  // States
  const [isSaving, setIsSaving] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState("");
  console.log(selectedInvoiceId, "selectedInvoiceId");
  const [invoiceReturnNo, setInvoiceReturnNo] = useState("");
  const [invoiceReturnDate, setInvoiceReturnDate] = useState<any>(
    new Date().toISOString().split("T")[0]
  );
  const [selectedPatient, setSelectedPatient] = useState("");
  const [returnReason, setReturnReason] = useState<any>(null);
  const [remarks, setRemarks] = useState("");
  const [validationErrors, setValidationErrors] = useState<any>({});
  const [selectedServices, setSelectedServices] = useState<any[]>([]);

  const mappedInvoiceReasons = useMemo(() => {
    return (
      invoiceReturnList?.data
        ?.filter((item: any) => item.isActive === true)
        ?.map((item: any) => ({
          label:
            item.invoiceReturnReasonDisplayName ||
            item.invoiceReturnReasonName ||
            "-",
          value: item.id,
        })) || []
    );
  }, [invoiceReturnList]);

  const reasonOptions = useMemo(() => {
    if (
      !returnReason ||
      mappedInvoiceReasons.some(
        (item: any) => String(item.value) === String(returnReason)
      )
    ) {
      return mappedInvoiceReasons;
    }

    return [
      ...mappedInvoiceReasons,
      {
        label: String(returnReason),
        value: returnReason,
      },
    ];
  }, [mappedInvoiceReasons, returnReason]);

  // Fetch selected invoice details
  const {
    data: selectedInvoiceData,
    isLoading: isLoadingInvoice,
    isFetching: isFetchingInvoice,
  } = useInvoiceByIdQuery(
    { id: selectedInvoiceId },
    { skip: !selectedInvoiceId }
  );

  // Fetch invoice services for selected invoice
  const {
    data: invoiceServicesData,
    isLoading: isLoadingServices,
    isFetching: isFetchingServices,
  } = useInvoiceServiceInfoQuery(
    { id: selectedInvoiceId },
    { skip: !selectedInvoiceId }
  );

  console.log(invoiceServicesData, "invoiceServicesData1284591274");

  const invoiceServiceRows = useMemo(() => {
    const invoiceData = invoiceServicesData?.data;
    const services = Array.isArray(invoiceData)
      ? invoiceData
      : invoiceData?.services ||
        invoiceData?.invoiceServices ||
        invoiceData?.invoiceService ||
        [];

    return Array.isArray(services)
      ? services.map((service, index) => ({
          ...service,
          id:
            service?.id ||
            service?.invoiceServiceId ||
            `${selectedInvoiceId}-${index}`,
          invoiceServiceId: service?.invoiceServiceId || service?.id || "",
          serviceName:
            service?.serviceName ||
            service?.subServiceName ||
            service?.name ||
            "-",
          departmentName: service?.departmentName || service?.department || "-",
          quantity: Number(service?.quantity || 1),
          rate: Number(
            service?.rate ||
              service?.serviceAmount ||
              service?.invoiceServiceAmount ||
              0
          ),
          discountPercent: Number(
            service?.discountPercent ||
              service?.discountRate ||
              service?.discount?.[0]?.discountRate ||
              (Number(service?.discount?.[0]?.invoiceServiceAmount) > 0
                ? (Number(
                    service?.discount?.[0]?.invoiceServiceDiscountAmount
                  ) /
                    Number(service?.discount?.[0]?.invoiceServiceAmount)) *
                  100
                : 0) ||
              0
          ),
          taxPercent:
            Number(service?.taxPercent || service?.taxRate || service?.tax) ||
            (Array.isArray(service?.taxes)
              ? service.taxes.reduce(
                  (sum, tax) => sum + (Number(tax?.taxRate) || 0),
                  0
                )
              : 0),
          taxes: Array.isArray(service?.taxes) ? service.taxes : [],
        }))
      : [];
  }, [invoiceServicesData, selectedInvoiceId]);

  // Fetch existing invoice return (for edit mode)
  const { data: existingReturnData, isLoading: isLoadingReturn } =
    useInvoiceReturnGetInfoQuery(
      { id: invoiceReturnId },
      { skip: !invoiceReturnId }
    );
  console.log(existingReturnData, "existingReturnDataapidata");

  const normalizeReasonText = (value) =>
    String(value ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

  const getReturnReasonValue = (returnData) => {
    const reasonKeys = [
      "invoiceReturnReasonId",
      "returnReasonId",
      "returnReason",
      "reason",
      "invoiceReturnReason",
      "returnType",
      "invoiceReturnType",
      "invoiceReturnTypeName",
    ];

    const normalizedReturnData = returnData ?? {};
    const savedReason = reasonKeys.reduce((value, reasonKey) => {
      if (value) return value;

      const matchedKey = Object.keys(normalizedReturnData).find(
        (key) => key.toLowerCase() === reasonKey.toLowerCase()
      );
      const candidate = matchedKey ? normalizedReturnData[matchedKey] : "";

      return candidate || value;
    }, "");

    if (
      savedReason &&
      typeof savedReason === "object" &&
      !Array.isArray(savedReason)
    ) {
      return (
        savedReason.value ||
        savedReason.id ||
        savedReason.invoiceReturnReasonId ||
        savedReason.label ||
        savedReason.invoiceReturnReasonDisplayName ||
        savedReason.invoiceReturnReasonName ||
        savedReason.name ||
        savedReason.description ||
        ""
      );
    }

    return savedReason;
  };

  const resolveReturnReason = useCallback(
    (returnData) => {
      const savedReason = getReturnReasonValue(returnData);

      if (!savedReason) return null;

      const matchedReason = mappedInvoiceReasons.find(
        (item) =>
          normalizeReasonText(item.value) ===
            normalizeReasonText(savedReason) ||
          normalizeReasonText(item.label) === normalizeReasonText(savedReason)
      );

      return matchedReason?.value || savedReason;
    },
    [mappedInvoiceReasons]
  );

  // Prepare invoice options for dropdown
  const invoiceOptions = useMemo(() => {
    const returnedInvoiceIds = new Set(
      (returnsData?.data || [])
        .map((ret) => String(ret.invoiceId || ""))
        .filter(Boolean)
    );

    return (invoicesData?.data || [])
      .filter((inv) => {
        if (String(inv.id) === String(selectedInvoiceId)) {
          return true;
        }
        return !returnedInvoiceIds.has(String(inv.id));
      })
      .map((inv) => ({
        label: `${inv.invoiceNo} - ${inv.payerName} (${new Date(inv.invoiceDate).toLocaleDateString(dateLocale(lang))})`,
        value: inv.id,
      }));
  }, [invoicesData, returnsData, selectedInvoiceId, lang]);

  // Get patient details from selected invoice
  const patientDetails = useMemo(() => {
    if (!selectedInvoiceData?.data) return null;
    const invoice = selectedInvoiceData.data;
    const patient = patientsData?.data?.find((p) => p.id === invoice.patientId);
    return {
      patientId: invoice.patientId,
      patientName: patient
        ? `${patient.patientName || ""} ${patient.patientMiddleName || ""} ${patient.patientLastName || ""}`
            .replace(/\s+/g, " ")
            .trim()
        : "",
      uhid: patient?.id || "",
      visitType: "OPD", // You might need to get this from somewhere
      payerType: invoice.payerType,
      payerName: invoice.payerName,
    };
  }, [selectedInvoiceData, patientsData]);

  // Load existing return data in edit mode
  useEffect(() => {
    if (existingReturnData?.data && invoiceReturnId) {
      const returnData = existingReturnData.data;
      console.log(existingReturnData, "existingReturnData");
      console.log(returnData, "returnData");
      console.log("DEBUG - returnData from API:", returnData);
      setSelectedInvoiceId(returnData.invoiceId);
      setInvoiceReturnNo(returnData.invoiceReturnNo);
      setInvoiceReturnDate(
        new Date(returnData.invoiceReturnDate).toISOString().split("T")[0]
      );
      setReturnReason(resolveReturnReason(returnData));
      setRemarks(returnData.remarks || "");
      // Load selected services if you have them in the response
      // You'll need to fetch InvoiceReturnService by invoiceReturnId
    }
  }, [existingReturnData, invoiceReturnId, resolveReturnReason]);

  // Calculate totals from selected services
  const calculations = useMemo(() => {
    let subtotal = 0;
    let totalDiscount = 0;
    let totalTax = 0;
    let totalServiceTax = 0;

    selectedServices.forEach((service) => {
      const returnQty = service.returnQty || 0;
      const rate = service.rate || 0;
      const serviceAmount = returnQty * rate;

      // Calculate discount
      const discountPercent = service.discountPercent || 0;
      const discountAmount = (serviceAmount * discountPercent) / 100;

      // Calculate taxable amount
      const taxableAmount = serviceAmount - discountAmount;

      // Calculate tax
      const taxPercent = service.taxPercent || 0;
      const taxAmount = (taxableAmount * taxPercent) / 100;

      subtotal += serviceAmount;
      totalDiscount += discountAmount;
      totalTax += taxAmount;
    });

    const totalServiceValue = subtotal;
    const totalTaxableValue = subtotal - totalDiscount;
    const grandTotal = totalTaxableValue + totalTax;

    return {
      totalServiceValue,
      totalDiscountValue: totalDiscount,
      totalTaxableValue,
      totalTaxValue: totalTax,
      totalInvoiceReturnValue: grandTotal,
    };
  }, [selectedServices]);

  // Validation
  const validate = () => {
    const errors: any = {};

    if (!selectedInvoiceId) {
      errors.invoice = t("invoiceReturn.create.errors.invoiceRequired");
    }
    // if (!invoiceReturnNo) {
    //   errors.invoiceReturnNo = "Invoice Return No is required";
    // }
    if (!invoiceReturnDate) {
      errors.invoiceReturnDate = t("invoiceReturn.create.errors.dateRequired");
    }
    if (selectedServices.length === 0) {
      errors.services = t("invoiceReturn.create.errors.servicesRequired");
    }
    if (!returnReason) {
      errors.returnReason = t("invoiceReturn.create.errors.reasonRequired");
    }

    // Check if all selected services have return quantity > 0
    const invalidServices = selectedServices.filter(
      (s) => !s.returnQty || s.returnQty <= 0
    );
    if (invalidServices.length > 0) {
      errors.returnQty = t("invoiceReturn.create.errors.returnQtyRequired");
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit handler
  const handleSubmit = async (e, status = 1) => {
    e.preventDefault();

    if (!invoiceReturnId && !validate()) {
      return;
    }

    setIsSaving(true);

    try {
      const invoice = selectedInvoiceData?.data;
      if (!invoice) {
        setValidationErrors((prev) => ({
          ...prev,
          invoice: t("invoiceReturn.create.errors.invoiceNotLoaded"),
        }));
        return;
      }

      const rawUser = localStorage.getItem("hisuser");
      const storedUser = rawUser ? JSON.parse(rawUser) : null;
      const currentUser =
        storedUser?.userData?.user ?? storedUser?.user ?? null;
      console.log(currentUser, "currentUser");
      const createdOn = new Date().toISOString();

      const payload = {
        invoiceId: selectedInvoiceId,
        invoiceReturnNo,
        invoiceReturnDate: new Date(invoiceReturnDate).toISOString(),
        patientId: invoice.patientId,
        add1: invoice.add1 || "",
        add2: invoice.add2 || "",
        add3: invoice.add3 || "",
        add4: invoice.add4 || "",
        add5: invoice.add5 || "",
        taxMasterId: invoice.taxMasterId,
        totalServiceValue: calculations?.totalServiceValue,
        totalDiscountValue: calculations.totalDiscountValue,
        totalTaxableValue: calculations.totalTaxableValue,
        totalTaxValue: calculations.totalTaxValue,
        totalInvoiceReturnValue: calculations.totalInvoiceReturnValue,
        returnReason,
        remarks: remarks || "",
        payerType: invoice.payerType,
        payerName: invoice.payerName,
        financialId: invoice.financialId,
        invoiceReturnTypeId: invoice.invoiceTypeId, // Assuming same type
        invoiceReturnFormatId: invoice.invoiceFormatId, // Assuming same format
        status,
        voucherTypeId: invoice.voucherTypeId,
        tenantId: invoice.tenantId,
        entityId: invoice.entityId,
        isActive: true,
        isDelete: false,
        invoiceReturnReasonId: returnReason,
      };

      const result = invoiceReturnId
        ? await invoiceReturnPut({
            payload: { ...payload, id: invoiceReturnId },
          }).unwrap()
        : await invoiceReturnPost({ payload }).unwrap();

      if (!invoiceReturnId) {
        const resultData = result?.data ?? result;
        const createdInvoiceReturnId =
          (typeof resultData === "string" ? resultData : null) ||
          resultData?.id ||
          resultData?.invoiceReturnId ||
          resultData?.invoiceReturn?.id ||
          resultData?.data?.id ||
          resultData?.[0]?.id ||
          resultData?.[0]?.invoiceReturnId ||
          result?.invoiceReturnId;

        if (!createdInvoiceReturnId) {
          throw new Error(
            "Invoice return was created, but invoiceReturnId was not returned."
          );
        }

        const servicePayload = selectedServices.map((service) => {
          const quantity = Number(service.returnQty || service.quantity) || 1;
          const serviceAmount =
            Number(service.rate || service.serviceAmount) || 0;
          const totalServiceValue = serviceAmount * quantity;
          const discountRows = Array.isArray(service.discount)
            ? service.discount
            : [];
          const commissionRows = Array.isArray(service.commissions)
            ? service.commissions
            : [];
          const taxRows = Array.isArray(service.taxes) ? service.taxes : [];
          const discountAmount =
            Number(service.discountAmount) ||
            discountRows.reduce(
              (sum, item) =>
                sum + (Number(item.invoiceServiceDiscountAmount) || 0),
              0
            );
          const commissionAmount =
            Number(service.commissionAmount) ||
            commissionRows.reduce(
              (sum, item) =>
                sum + (Number(item.invoiceServiceCommissionAmount) || 0),
              0
            );
          const taxAmount =
            Number(service.taxAmount) ||
            taxRows.reduce(
              (sum, item) => sum + (Number(item.invoiceServiceTaxAmount) || 0),
              0
            );
          const taxableValue = totalServiceValue - discountAmount;

          return {
            invoiceServiceId: service.invoiceServiceId || service.id,
            invoiceReturnId: createdInvoiceReturnId,
            subServiceId:
              service.invoiceSubServiceId ||
              service.subServiceId ||
              service.serviceId,
            quantity,
            serviceAmount,
            totalInvoiceReturnServiceValue: totalServiceValue,
            totalValue: taxableValue + taxAmount + commissionAmount,
            invoiceServiceDiscountId:
              service.invoiceServiceDiscountId || discountRows[0]?.id || null,
            discountAmount,
            invoiceServiceCommissionId:
              service.invoiceServiceCommissionId ||
              commissionRows[0]?.id ||
              null,
            commissionAmount,
            invoiceServiceTaxId:
              service.invoiceServiceTaxId || taxRows[0]?.id || null,
            taxAmount,
            invoiceReturnServiceTaxableValue: taxableValue,
            remarks: service.remarks || service.description || "",
            voucherTypeId: service.voucherTypeId || invoice.voucherTypeId,
            userId: currentUser?.id || currentUser?.nameid,
            providerId:
              service.providerId || commissionRows[0]?.providerId || null,
          };
        });

        await serviceReturnPost({ payload: servicePayload }).unwrap();
      }

      // if (result?.success === false) {
      //   alert(result?.message || "Failed to save invoice return");
      //   return;
      // }

      // alert(
      //   invoiceReturnId
      //     ? "Invoice return updated successfully!"
      //     : "Invoice return created successfully!"
      // );

      router.push("/dashboard/invoiceReturn");
    } catch (error) {
      console.error("Error saving invoice return:", error);
      alert(
        t("invoiceReturn.create.errorAlert", {
          message:
            error?.data?.message ||
            error?.data?.title ||
            t("invoiceReturn.create.errors.saveFailed"),
        })
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Save through the same flow as submit, but keep the return as a draft.
  const handleSaveDraft = (e) => {
    handleSubmit(e, 0);
  };

  // Loading state
  if (isLoadingInvoice || isLoadingServices || isLoadingReturn) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full flex items-center justify-center">
        <div className="text-center">
          <AiOutlineLoading3Quarters className="animate-spin w-12 h-12 mx-auto text-primary" />
          <p className="mt-4 text-gray-600">
            {t("invoiceReturn.create.loading")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/invoiceReturn"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1 rtl:rotate-180 w-5 h-5" />
          {t("common.back")}
        </Link>

        <Link
          href="/dashboard"
          className="my-5 flex items-center gap-2 group duration-300 hover:text-(--primary-red)"
        >
          <GiExitDoor className="transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1 rtl:-scale-x-100 w-5 h-5" />
          {t("invoiceReturn.nav.exit")}
        </Link>
      </div>

      <h1 className="text-3xl font-semibold text-[#1E3553] mb-6">
        {invoiceReturnId
          ? t("invoiceReturn.create.titleEdit")
          : t("invoiceReturn.create.titleCreate")}
      </h1>

      <Card className="border-2 border-primary shadow-lg pt-6">
        <form ref={form3Ref} onSubmit={handleSubmit}>
          <CardHeader className="rounded-t-lg overflow-hidden border-b border-gray-300">
            <div className="flex justify-between items-center">
              <img src="/images/logo.png" alt="Logo" />

              <div className="space-y-2">
                {/* Select Invoice Dropdown */}
                <div className="flex items-center gap-2">
                  <p className="text-xs whitespace-nowrap">
                    {t("invoiceReturn.create.selectInvoice")}
                  </p>
                  <div className="w-96">
                    <CustomSelect
                      name="invoice"
                      options={invoiceOptions}
                      value={selectedInvoiceId}
                      onChange={(val) => {
                        setSelectedInvoiceId(val);
                        setSelectedServices([]); // Reset services when invoice changes
                      }}
                      placeholder={t("invoiceReturn.create.selectInvoicePlaceholder")}
                      disabled={!!invoiceReturnId} // Disable in edit mode
                      label={undefined}
                      register={undefined}
                      required={undefined}
                      error={undefined}
                      setValue={undefined}
                    />
                  </div>
                </div>
                {validationErrors.invoice && (
                  <span className="text-red-500 text-xs ms-2">
                    {validationErrors.invoice}
                  </span>
                )}

                {/* Invoice Return No */}
                <div className="flex items-center gap-2">
                  {invoiceReturnNo && (
                    <>
                      <p className="text-xs whitespace-nowrap">
                        {t("invoiceReturn.create.returnNo")}
                      </p>
                      <Input
                        name="invoiceReturnNo"
                        className="border text-sm rounded-sm border-gray-300 bg-(--main-bg) w-96"
                        placeholder={t("invoiceReturn.create.returnNoPlaceholder")}
                        type="text"
                        value={invoiceReturnNo}
                        disabled
                        onChange={(e) => setInvoiceReturnNo(e.target.value)}
                      />
                    </>
                  )}
                </div>
                {validationErrors.invoiceReturnNo && (
                  <span className="text-red-500 text-xs ms-2">
                    {validationErrors.invoiceReturnNo}
                  </span>
                )}

                {/* Return Date */}
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs whitespace-nowrap">
                    {t("invoiceReturn.create.returnDate")}
                  </p>
                  <Input
                    type="date"
                    name="invoiceReturnDate"
                    className="border text-sm rounded-sm border-gray-300 bg-(--main-bg) w-96"
                    value={invoiceReturnDate}
                    onChange={(e) => setInvoiceReturnDate(e.target.value)}
                  />
                </div>
                {validationErrors.invoiceReturnDate && (
                  <span className="text-red-500 text-xs ms-2">
                    {validationErrors.invoiceReturnDate}
                  </span>
                )}
              </div>
            </div>
          </CardHeader>

          {/* Patient Details */}
          <PatientReturnDetails
            patientInfo={patientsData?.data || []}
            selectedPatient={selectedPatient}
            setSelectedPatient={setSelectedPatient}
            patientDetails={patientDetails}
            selectedInvoiceId={selectedInvoiceId}
          />

          {/* Services Table */}
          <ServiceReturnTable
            invoiceReturnId={invoiceReturnId}
            services={invoiceServiceRows}
            selectedServices={selectedServices}
            setSelectedServices={setSelectedServices}
            isLoading={isFetchingServices}
            calculations={calculations}
          />

          {validationErrors.services && (
            <p className="text-red-500 text-sm px-6 mb-4">
              {validationErrors.services}
            </p>
          )}
          {validationErrors.returnQty && (
            <p className="text-red-500 text-sm px-6 mb-4">
              {validationErrors.returnQty}
            </p>
          )}

          {/* Return Reason and Remarks */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-6 mb-6">
            <div className="col-span-1">
              <CustomSelect
                label={t("invoiceReturn.create.returnReasonLabel")}
                name="returnReason"
                options={reasonOptions}
                value={returnReason}
                onChange={(val) => setReturnReason(val)}
                placeholder={t("invoiceReturn.create.returnReasonPlaceholder")}
                register={undefined}
                required={undefined}
                error={undefined}
                setValue={undefined}
              />
              {validationErrors.returnReason && (
                <span className="text-red-500 text-xs">
                  {validationErrors.returnReason}
                </span>
              )}
            </div>

            <div className="col-span-2">
              <p className="mb-1 font-medium">{t("invoiceReturn.create.remarks")}</p>
              <textarea
                className="w-full h-40 p-4 border text-sm rounded-sm border-gray-300 bg-(--main-bg)"
                placeholder={t("invoiceReturn.create.remarksPlaceholder")}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-4 mb-4 mt-6">
            <Button
              type="button"
              onClick={handleSaveDraft}
              variant="outline"
              className={undefined}
              size={undefined}
              fullWidth={undefined}
              loading={undefined}
              icon={undefined}
            >
              <GoDownload className="w-5 h-5 me-2" />
              {t("invoiceReturn.create.saveDraft")}
            </Button>

            <Button
              type="submit"
              variant="danger"
              disabled={
                isSaving || isCreating || isUpdating || isCreatingReturnService
              }
            >
              {isSaving ||
              isCreating ||
              isUpdating ||
              isCreatingReturnService ? (
                <>
                  <AiOutlineLoading3Quarters className="animate-spin w-5 h-5 me-2" />
                  {invoiceReturnId
                    ? t("invoiceReturn.create.updating")
                    : t("invoiceReturn.create.submitting")}
                </>
              ) : invoiceReturnId ? (
                <>
                  <FaCheck className="w-4 h-4 me-0 text-white-500" />
                  {t("invoiceReturn.create.markCompleted")}
                </>
              ) : (
                t("invoiceReturn.create.submitForApproval")
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default InvoiceReturnCreatePage;
