import {
  useInvoiceCreateMutation,
  useInvoiceServiceTaxPostMutation,
  useInvoiceUpdateMutation,
  useInvoiceServiceCommissionPostMutation,
  useInvoiceServiceDiscountPostMutation,
  useInvoiceServicePostMutation,
} from "@/features/api/invoiceApi";
import { handleApiSuccess } from "@/utils/apiErrorHandler";
import { handleApiError } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { useLazyPatientActiveCoverageQuery } from "@/features/api/patientCoverageApi";

export const useInvoiceHooks = ({
  form3Ref,
  selectedPatient,
  services,
  apiData,
  setValidationErrors,
  router,
  additionalTaxes,
  id,
}) => {
  const t: any = useT("billing");
  const [addInvoice, { isLoading: isCreating }] = useInvoiceCreateMutation();
  const [updateInvoice, { isLoading: isUpdating }] = useInvoiceUpdateMutation();
  const [createServiceTax] = useInvoiceServiceTaxPostMutation();
  const [createInvoiceService] = useInvoiceServicePostMutation();
  const [createServiceCommission] = useInvoiceServiceCommissionPostMutation();
  const [createServiceDiscount] = useInvoiceServiceDiscountPostMutation();
  const [fetchActiveCoverage] = useLazyPatientActiveCoverageQuery();

  const calculateTotals = () => {
    const subtotal = services.reduce((sum, service) => {
      const rate = parseFloat(service.rate) || 0;
      const quantity = parseInt(service.quantity) || 1;
      return sum + rate * quantity;
    }, 0);

    const totalDiscount = services.reduce((sum, service) => {
      const rate = parseFloat(service.rate) || 0;
      const quantity = parseInt(service.quantity) || 1;
      const discount = parseFloat(service.discount) || 0;
      const serviceSubtotal = rate * quantity;
      return sum + serviceSubtotal * (discount / 100);
    }, 0);

    const taxableAmount = subtotal - totalDiscount;

    // Calculate service-level taxes (taxes applied to individual services)
    const totalServiceTax = services.reduce((sum, service) => {
      const rate = parseFloat(service.rate) || 0;
      const quantity = parseInt(service.quantity) || 1;
      const discount = parseFloat(service.discount) || 0;
      const serviceSubtotal = rate * quantity;
      const serviceDiscount = serviceSubtotal * (discount / 100);
      const serviceTaxable = serviceSubtotal - serviceDiscount;

      // Calculate tax for each tax applied to this service
      const serviceTaxTotal = (service.taxes || []).reduce((taxSum, tax) => {
        const taxRate = parseFloat(tax.rate) || 0;
        return taxSum + serviceTaxable * (taxRate / 100);
      }, 0);

      return sum + serviceTaxTotal;
    }, 0);

    // Calculate additional taxes on the taxable amount (invoice-level taxes)
    const totalAdditionalTax = (additionalTaxes || []).reduce((sum, tax) => {
      const taxRate = parseFloat(tax.rate) || 0;
      return sum + taxableAmount * (taxRate / 100);
    }, 0);

    const totalTax = totalServiceTax + totalAdditionalTax;
    const netAmount = taxableAmount + totalTax;

    return {
      subtotal: subtotal.toFixed(2),
      totalDiscount: totalDiscount.toFixed(2),
      totalServiceTax: totalServiceTax.toFixed(2),
      totalAdditionalTax: totalAdditionalTax.toFixed(2),
      totalTax: totalTax.toFixed(2),
      taxableAmount: taxableAmount.toFixed(2),
      netAmount: netAmount.toFixed(2),
    };
  };

  const validateForm = (rawValues) => {
    const requiredFields = [
      // { name: "invoiceNo", label: "Invoice No" },
      { name: "date", label: t("invoiceComponentsA.invoiceHooks.date") },
    ];

    let errorsObj = {};

    requiredFields.forEach((field) => {
      if (!rawValues[field.name] || rawValues[field.name].trim() === "") {
        errorsObj[field.name] = t("invoiceComponentsA.invoiceHooks.fieldRequired", {
          field: field.label,
        });
      }
    });

    if (!selectedPatient) {
      errorsObj.patient = t("invoiceComponentsA.invoiceHooks.selectPatient");
    }

    if (services.length === 0) {
      errorsObj.services = t("invoiceComponentsA.invoiceHooks.addService");
    }

    return errorsObj;
  };

  const handelSubmitDetail = async (e) => {
    e.preventDefault();

    const formData = new FormData(form3Ref.current);
    const rawValues = Object.fromEntries(formData.entries());

    console.log("form data:", rawValues);

    // Validate form
    const errorsObj = validateForm(rawValues);
    if (Object.keys(errorsObj).length > 0) {
      setValidationErrors(errorsObj);
      if (errorsObj.invoiceNo) {
        handleApiError({ message: errorsObj.invoiceNo });
      }
      if (errorsObj.services) {
        handleApiError({ message: errorsObj.services });
      }
      if (errorsObj.patient) {
        handleApiError({ message: errorsObj.patient });
      }
      return;
    } else {
      setValidationErrors({});
    }

    // Resolve patient ID: selectedPatient may be a UUID (id) or a display name
    const patientID =
      apiData.patientInfo.find(
        (item) => item.id === selectedPatient || item.name === selectedPatient
      )?.id ||
      (rawValues.patientName && rawValues.patientName.length === 36
        ? rawValues.patientName
        : undefined);

    const date = new Date(rawValues.date);
    const invoiceDate = date.toISOString();
    const currentDate = new Date();
    const currentdateISO = currentDate.toISOString();

    const totals = calculateTotals();

    const rawData =
      typeof window !== "undefined" ? localStorage.getItem("hisuser") : null;
    const localoUser = rawData ? JSON.parse(rawData) : null;

    const servicePayloadList = services.map((service) => {
      const rate = parseFloat(service.rate) || 0;
      const quantity = parseInt(service.quantity) || 1;
      const discount = parseFloat(service.discount) || 0;

      const serviceSubtotal = rate * quantity;
      const discountAmount = serviceSubtotal * (discount / 100);
      const taxableAmount = serviceSubtotal - discountAmount;

      const serviceTaxTotal = (service.taxes || []).reduce(
        (sum, tax) => sum + taxableAmount * ((parseFloat(tax.rate) || 0) / 100),
        0
      );

      return {
        subServiceId: service.serviceId,
        providerId: service?.providerId,
        commissionId: service?.commissionId,

        quantity,
        serviceAmount: rate,

        totalInvoiceServiceValue: parseFloat(serviceSubtotal.toFixed(2)),

        totalValue: parseFloat((taxableAmount + serviceTaxTotal).toFixed(2)),

        discountAmount: parseFloat(discountAmount.toFixed(2)),

        taxAmount: parseFloat(serviceTaxTotal.toFixed(2)),

        remarks: service.description || "",

        invoiceServiceTaxableValue: parseFloat(taxableAmount.toFixed(2)),
      };
    });
    // Get patient address
    const patientAddressData = apiData.patientAddress?.data.find(
      (item) => item.patientId === patientID
    );

    // Resolve patient display name for payerName field
    const patientDisplayName =
      apiData.patientInfo.find((item) => item.id === patientID)?.name ||
      selectedPatient ||
      "";

    // Payer hand-off: a NEW invoice for a patient with a currently valid primary coverage is billed to
    // that payer (Invoice.PayerType 1 insurance / 2 corporate / 3 government, PayerName = payer).
    // Any failure (no coverage, API down) silently keeps the self-pay default. Edits never change the payer.
    let payerType = 0;
    let payerName = patientDisplayName;
    if (!id && patientID) {
      try {
        const cov = await fetchActiveCoverage(patientID, true).unwrap();
        const primary = cov?.data?.primary;
        if (primary?.payerName) {
          payerType = cov.data.invoicePayerType || 1;
          payerName = primary.payerName;
        }
      } catch {
        /* keep self-pay */
      }
    }

    // Build the payload according to the API structure
    const payload = {
      createdBy:
        localoUser?.userData?.user?.id ||
        "00000000-0000-0000-0000-000000000000",

      createdOn: currentdateISO,
      ...(id && { invoiceNo: rawValues?.invoiceNo }),

      invoiceDate,
      patientId: patientID,

      add1: patientAddressData?.address1 || "",
      add2: patientAddressData?.address2 || "",
      add3: patientAddressData?.address3 || "",
      add4: patientAddressData?.address4 || "",
      add5: patientAddressData?.address5 || "",

      tenantId: localoUser?.userData?.user?.tenantId,
      entityId: localoUser?.userData?.user?.selectedEntityId,

      invoiceFormatId: apiData.invoiceFormat?.data?.[0]?.id,
      invoiceTypeId: apiData.invoiceFormat?.data?.[0]?.invoiceTypeId,

      isActive: true,
      isDelete: false,

      totalServiceValue: parseFloat(totals.subtotal),
      totalInvoiceValue: parseFloat(totals.netAmount),

      payerType,
      payerName,

      taxMasterId: apiData.tax?.data?.[0]?.id,
      financialId: apiData.financialId?.data?.[0]?.id,
      voucherTypeId: apiData.voucherType?.data?.[0]?.id,

      totalDiscountValue: parseFloat(totals.totalDiscount),
      totalTaxableValue: parseFloat(totals.taxableAmount),
      totalTaxValue: parseFloat(totals.totalTax),

      remarks: rawValues?.remarks || "",
      status: 0,

      ...servicePayloadList,
    };

    // Add modifyBy and modifyOn for update
    if (id) {
      payload.id = id;
      payload.modifyBy = localoUser?.userData?.user?.id;
      payload.modifyOn = currentdateISO;
    }

    try {
      let invoiceResult;

      if (id) {
        // Update existing invoice
        invoiceResult = await updateInvoice({ payload }).unwrap();
        handleApiSuccess(t("invoiceComponentsA.invoiceHooks.updated"));
      } else {
        // Create new invoice
        invoiceResult = await addInvoice({ payload }).unwrap();
        handleApiSuccess(t("invoiceComponentsA.invoiceHooks.created"));
      }

      const invoiceId = invoiceResult?.data?.id || invoiceResult?.id;

      if (invoiceId) {
        // ========================================
        // 1. CREATE INVOICE SERVICES
        // ========================================
        const createdInvoiceServices = [];

        for (const service of services) {
          console.log(service, "service234");
          const rate = parseFloat(service.rate) || 0;
          const quantity = parseInt(service.quantity) || 1;
          const discount = parseFloat(service.discount) || 0;
          const commissionData = parseFloat(service.commission) || 0;

          // Get commission type from service, or detect it intelligently
          let commissionType = service.commissionType;

          // Fallback: If commissionType is not set, try to detect it
          // If commission value is very high (> 100), it's likely a fixed amount, not a percentage
          if (commissionType === undefined || commissionType === null) {
            if (commissionData > 100) {
              commissionType = 1; // Fixed amount
              console.warn(
                `⚠️ Commission type not set. Auto-detected as FIXED (value=${commissionData})`
              );
            } else {
              commissionType = 0; // Percentage
              console.warn(
                `⚠️ Commission type not set. Auto-detected as PERCENTAGE (value=${commissionData}%)`
              );
            }
          }

          const serviceSubtotal = rate * quantity;
          const discountAmount = serviceSubtotal * (discount / 100);
          const taxableAmount = serviceSubtotal - discountAmount;

          // Calculate commission based on type
          let calculatedCommission = 0;
          if (commissionData > 0) {
            if (commissionType === 1) {
              // Fixed commission
              calculatedCommission = commissionData;
            } else {
              // Percentage commission
              calculatedCommission = serviceSubtotal * (commissionData / 100);
            }
          }

          // Calculate total tax for this service
          const serviceTaxTotal = (service.taxes || []).reduce((sum, tax) => {
            return sum + taxableAmount * (tax.rate / 100);
          }, 0);

          const serviceTotal = taxableAmount + serviceTaxTotal;

          const invoiceServicePayload = {
            createdBy: localoUser?.userData?.user?.id,
            createdOn: currentdateISO,
            invoiceId: invoiceId,
            subServiceId: service.serviceId,
            providerId: service?.providerId,
            commissionId: service?.commissionId,

            quantity: quantity,
            serviceAmount: rate,
            totalInvoiceServiceValue: parseFloat(serviceSubtotal.toFixed(2)),
            totalValue: parseFloat(serviceTotal.toFixed(2)),
            discountAmount: parseFloat(discountAmount.toFixed(2)),
            commissionAmount: parseFloat(calculatedCommission.toFixed(2)),
            taxAmount: parseFloat(serviceTaxTotal.toFixed(2)),
            remarks: service.description || "",
            voucherTypeId: apiData.voucherType?.data?.[0]?.id,
            isActive: true,
            isDelete: false,
            tenantId: localoUser?.userData?.user?.tenantId,
            entityId: localoUser?.userData?.user?.selectedEntityId,
            invoiceServiceTaxableValue: parseFloat(taxableAmount.toFixed(2)),
          };

          try {
            const invoiceServiceResult = await createInvoiceService({
              payload: invoiceServicePayload,
            }).unwrap();

            // Store the created invoice service ID for creating related records
            if (invoiceServiceResult?.data?.id) {
              createdInvoiceServices.push({
                id: invoiceServiceResult.data.id,
                originalService: service,
                taxableAmount: taxableAmount,
                providerId: service.providerId, // Store providerId for commission/discount
                commissionData: commissionData, // Store the raw commission data
                commissionType: commissionType, // Store the commission type
              });
            }
          } catch (error) {
            console.error("Failed to create invoice service:", error);
            handleApiError(error);
          }
        }

        // ========================================
        // 2. CREATE SERVICE COMMISSIONS
        // ========================================
        for (const invoiceService of createdInvoiceServices) {
          const service = invoiceService.originalService;

          // Get commission data from the stored service
          let commissionData = invoiceService.commissionData || 0;
          let commissionType = invoiceService.commissionType; // 0 = percentage, 1 = fixed

          // Fallback detection if type is missing
          if (commissionType === undefined || commissionType === null) {
            if (commissionData > 100) {
              commissionType = 1; // Fixed amount
              console.warn(
                `⚠️ Commission type missing! Auto-detected as FIXED (value=${commissionData})`
              );
            } else {
              commissionType = 0; // Percentage
              console.warn(
                `⚠️ Commission type missing! Auto-detected as PERCENTAGE (value=${commissionData}%)`
              );
            }
          }

          // Check if there's any commission to process
          const hasCommission = parseFloat(commissionData) > 0;

          if (hasCommission) {
            const rate = parseFloat(service.rate) || 0;
            const quantity = parseInt(service.quantity) || 1;
            const serviceSubtotal = rate * quantity;

            let commissionRate = 0;
            let commissionAmount = 0;

            if (commissionType === 1) {
              // Fixed commission - use the value directly
              commissionAmount = parseFloat(commissionData);
              commissionRate = 0; // No rate for fixed commission
            } else {
              // Percentage commission - calculate based on rate
              commissionRate = parseFloat(commissionData);
              commissionAmount = serviceSubtotal * (commissionRate / 100);
            }

            const commissionPayload = {
              createdBy: localoUser?.userData?.user?.id,
              createdOn: currentdateISO,
              invoiceId: invoiceId,
              invoiceServiceId: invoiceService.id,
              serviceCommissionMappingId: null, // Set this if you have mapping IDs
              providerId: invoiceService.providerId,
              commissionRate: commissionRate,
              invoiceServiceAmount: parseFloat(serviceSubtotal.toFixed(2)),
              invoiceServiceCommissionAmount: parseFloat(
                commissionAmount.toFixed(2)
              ),
              voucherTypeId: apiData.voucherType?.data?.[0]?.id,
              isActive: true,
              isDelete: false,
              tenantId: localoUser?.userData?.user?.tenantId,
              entityId: localoUser?.userData?.user?.selectedEntityId,
            };

            try {
              await createServiceCommission({
                payload: commissionPayload,
              }).unwrap();
            } catch (error) {
              console.error("Failed to create service commission:", error);
            }
          } else {
            console.log(`⏭️ Skipping commission (commission is 0 or not set)`);
          }
        }

        // ========================================
        // 3. CREATE SERVICE DISCOUNTS
        // ========================================
        for (const invoiceService of createdInvoiceServices) {
          const service = invoiceService.originalService;
          const discount = parseFloat(service.discount) || 0;

          if (discount > 0) {
            const rate = parseFloat(service.rate) || 0;
            const quantity = parseInt(service.quantity) || 1;
            const serviceSubtotal = rate * quantity;
            const discountAmount = serviceSubtotal * (discount / 100);

            const discountPayload = {
              createdBy: localoUser?.userData?.user?.id,
              createdOn: currentdateISO,
              invoiceId: invoiceId,
              invoiceServiceId: invoiceService.id,
              serviceDiscountMappingId: null, // Set this if you have mapping IDs
              providerId: invoiceService.providerId,
              discountRate: discount,
              invoiceServiceAmount: parseFloat(serviceSubtotal.toFixed(2)),
              invoiceServiceDiscountAmount: parseFloat(
                discountAmount.toFixed(2)
              ),
              voucherTypeId: apiData.voucherType?.data?.[0]?.id,
              isActive: true,
              isDelete: false,
              tenantId: localoUser?.userData?.user?.tenantId,
              entityId: localoUser?.userData?.user?.selectedEntityId,
            };

            try {
              await createServiceDiscount({
                payload: discountPayload,
              }).unwrap();
            } catch (error) {
              console.error("Failed to create service discount:", error);
            }
          } else {
            console.log(`⏭️ Skipping discount (discount is 0 or not set)`);
          }
        }

        // ========================================
        // 4. CREATE SERVICE-LEVEL TAXES
        // ========================================
        for (const invoiceService of createdInvoiceServices) {
          const service = invoiceService.originalService;
          const serviceTaxableAmount = invoiceService.taxableAmount;

          if (service.taxes && service.taxes.length > 0) {
            for (const tax of service.taxes) {
              const taxAmount = serviceTaxableAmount * (tax.rate / 100);

              const taxPayload = {
                createdBy: localoUser?.userData?.user?.id,
                createdOn: currentdateISO,
                invoiceId: invoiceId,
                invoiceServiceId: invoiceService.id,
                taxMasterId: tax.id,
                taxRate: parseFloat(tax.rate),
                invoiceServiceAmount: parseFloat(
                  serviceTaxableAmount.toFixed(2)
                ),
                invoiceServiceTaxAmount: parseFloat(taxAmount.toFixed(2)),
                voucherTypeId: apiData.voucherType?.data?.[0]?.id,
                isActive: true,
                isDelete: false,
                tenantId: localoUser?.userData?.user?.tenantId,
                entityId: localoUser?.userData?.user?.selectedEntityId,
              };

              try {
                await createServiceTax({ payload: taxPayload }).unwrap();
              } catch (error) {
                console.error("Failed to create service tax:", error);
              }
            }
          } else {
            console.log(`⏭️ No taxes to create for this service`);
          }
        }

        // ========================================
        // 5. CREATE ADDITIONAL (INVOICE-LEVEL) TAXES
        // ========================================

        if (additionalTaxes && additionalTaxes.length > 0) {
          const invoiceTaxableAmount = parseFloat(totals.taxableAmount);

          for (const tax of additionalTaxes) {
            const taxAmount = invoiceTaxableAmount * (tax.rate / 100);

            const taxPayload = {
              createdBy: localoUser?.userData?.user?.id,
              createdOn: currentdateISO,
              invoiceId: invoiceId,
              invoiceServiceId: null, // NULL for invoice-level taxes
              taxMasterId: tax.id,
              taxRate: parseFloat(tax.rate),
              invoiceServiceAmount: parseFloat(invoiceTaxableAmount.toFixed(2)),
              invoiceServiceTaxAmount: parseFloat(taxAmount.toFixed(2)),
              voucherTypeId: apiData.voucherType?.data?.[0]?.id,
              isActive: true,
              isDelete: false,
              tenantId: localoUser?.userData?.user?.tenantId,
              entityId: localoUser?.userData?.user?.selectedEntityId,
            };

            try {
              await createServiceTax({ payload: taxPayload }).unwrap();
            } catch (error) {
              console.error("Failed to create additional tax:", error);
            }
          }
        } else {
          console.log("⏭️ No additional taxes to create");
        }
      } else {
        console.error(
          "❌ Invoice ID not found in response, cannot create related records"
        );
      }

      // Navigate back to invoice list
      router.push("/dashboard/invoiceCreation");
    } catch (error) {
      console.error("Invoice save error:", error);
      handleApiError(error);
    }
  };

  return {
    handelSubmitDetail,
    calculateTotals,
    isCreating,
    isUpdating,
    isSaving: isCreating || isUpdating,
  };
};
