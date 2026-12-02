import { FiEdit } from "react-icons/fi";
import { GoDownload } from "react-icons/go";

const getServiceDiscountAmount = (service) => {
  const rate = parseFloat(service.rate) || 0;
  const quantity = parseInt(service.quantity) || 1;
  const subtotal = rate * quantity;
  const discountAmount = parseFloat(service.discountAmount);

  if (!Number.isNaN(discountAmount) && discountAmount > 0) {
    return discountAmount;
  }

  const discount = parseFloat(service.discount) || 0;
  return subtotal * (discount / 100);
};

export const calculateTotals = (services = [], additionalTaxes = []) => {
  const subtotal = services.reduce((sum, service) => {
    const rate = parseFloat(service.rate) || 0;
    const quantity = parseInt(service.quantity) || 1;

    return sum + rate * quantity;
  }, 0);

  const totalDiscount = services.reduce((sum, service) => {
    return sum + getServiceDiscountAmount(service);
  }, 0);

  const taxableAmount = subtotal - totalDiscount;
  const totalTax = services.reduce((sum, service) => {
    const rate = parseFloat(service.rate) || 0;
    const quantity = parseInt(service.quantity) || 1;
    const serviceSubtotal = rate * quantity;
    const discountAmount = getServiceDiscountAmount(service);
    const taxable = serviceSubtotal - discountAmount;

    return (
      sum +
      (service.taxes || []).reduce(
        (taxSum, tax) => taxSum + taxable * ((parseFloat(tax.rate) || 0) / 100),
        0
      )
    );
  }, 0);

  const additionalTaxAmount = additionalTaxes.reduce((sum, tax) => {
    return sum + taxableAmount * ((parseFloat(tax.rate) || 0) / 100);
  }, 0);

  const finalTax = totalTax + additionalTaxAmount;

  return {
    subtotal: subtotal.toFixed(2),
    totalDiscount: totalDiscount.toFixed(2),
    taxableAmount: taxableAmount.toFixed(2),
    totalServiceTax: totalTax.toFixed(2),
    totalAdditionalTax: additionalTaxAmount.toFixed(2),
    totalTax: finalTax.toFixed(2),
    netAmount: (taxableAmount + finalTax).toFixed(2),
  };
};

export const createServicePayloadList = (
  services,
  apiData,
  servicesDataByAppointment,
  providerRes
) => {
  console.log(servicesDataByAppointment, "servicesDataByAppointment");
  return services?.map((service) => {
    const invoiceServiceId =
      service?.InvoiceServiceId || service?.invoiceServiceId || null;
    const rate = parseFloat(service?.rate) || 0;
    const quantity = parseInt(service?.quantity) || 1;
    const discount = parseFloat(service?.discount) || 0;
    const commission = parseFloat(service?.commission) || 0;

    const subtotal = rate * quantity;

    const discountAmount = getServiceDiscountAmount(service);

    const taxableAmount = subtotal - discountAmount;

    const taxAmount = (service.taxes || []).reduce(
      (sum, tax) => sum + taxableAmount * ((parseFloat(tax.rate) || 0) / 100),
      0
    );
    const taxMasterId = resolveTaxMasterId(service?.taxes?.[0], apiData);

    return {
      // ...(invoiceServiceId && { InvoiceServiceId: invoiceServiceId }),
      subServiceId: service.serviceId,
      quantity,
      serviceAmount: rate,
      totalInvoiceServiceValue: subtotal,
      totalValue: taxableAmount + taxAmount,
      discountId: service?.discountId || null,
      discountAmount,
      commissionId:
        service?.commissionId ||
        service?.serviceCommissionMappingId ||
        null,
      commissionAmount: commission,

      taxId:
        taxMasterId || servicesDataByAppointment?.serviceTax?.taxId || null,
      taxAmount,

      remarks: service?.description || "",

      voucherTypeId: apiData.voucherType?.data?.[0]?.id,

      invoiceServiceTaxableValue: taxableAmount,

      providerId: service.providerId || providerRes?.id || null,
    };
  });
};

export const DEFAULT_SERVICE_FORM = {
  serviceName: "",
  serviceId: "",
  provider: "",
  providerId: "",
  taxes: [],
  rate: "",
  quantity: 1,
  commission: "0",
  commissionId: "",
  serviceCommissionMappingId: "",
  discount: "0",
  discountId: "",
  discountMappingId: "",
  serviceDescription: "",
};

const firstItem = (value) => {
  if (Array.isArray(value)) return value[0] || null;
  return value && typeof value === "object" ? value : null;
};

const same = (a, b) => String(a || "") === String(b || "");

const findOption = (options = [], checks = []) =>
  options.find((option) =>
    checks.some(([key, value]) => same(option[key], value))
  );

function findTaxOption(tax, apiData) {
  const options = apiData?.TaxOptions || [];
  return options.find((option) => {
    const possibleIds = [
      tax?.taxMasterId,
      tax?.taxId,
      tax?.id,
      tax?.value,
      tax?.invoiceTaxId,
    ];

    return (
      possibleIds.some((value) => same(option.value, value)) ||
      same(option.name, tax?.taxName || tax?.name) ||
      same(option.label, tax?.label)
    );
  });
}

function resolveTaxMasterId(tax, apiData) {
  if (!tax) return null;
  const option = findTaxOption(tax, apiData);

  return option?.value || tax.taxMasterId || tax.taxId || tax.value || null;
}

const getServiceSubId = (service) =>
  service?.invoiceSubServiceId || service?.subServiceId || service?.serviceId;

const getNestedRow = (service, keys) =>
  keys.map((key) => firstItem(service?.[key])).find(Boolean) || {};

const resolveMappingId = ({
  service,
  row,
  mappings = [],
  directKeys = [],
  masterKeys = [],
  mappingIdKey,
  masterIdKey,
  serviceMappingKey,
}) => {
  const subServiceId = getServiceSubId(service);
  const directMappingId =
    directKeys.map((key) => row?.[key] || service?.[key]).find(Boolean) || "";
  const masterId =
    masterKeys.map((key) => row?.[key] || service?.[key]).find(Boolean) || "";

  const matchedMapping = mappings.find(
    (mapping) =>
      same(mapping.id, directMappingId) ||
      same(mapping[mappingIdKey], directMappingId) ||
      (subServiceId &&
        masterId &&
        same(mapping.subServiceId, subServiceId) &&
        same(mapping[masterIdKey], masterId))
  );

  return (
    matchedMapping?.[mappingIdKey] ||
    matchedMapping?.id ||
    directMappingId ||
    row?.id ||
    service?.[serviceMappingKey] ||
    ""
  );
};

const getCommissionInfo = (service, apiData) => {
  const row = getNestedRow(service, [
    "commissions",
    "serviceCommissions",
    "commission",
  ]);
  const mappingId = resolveMappingId({
    service,
    row,
    mappings: apiData.ServiceCommissionMappingData,
    directKeys: [
      "serviceCommissionMappingId",
      "mappingId",
      "commissionMappingId",
      "commissionMappingId",
    ],
    masterKeys: ["commissionId", "commissionMasterId"],
    mappingIdKey: "serviceCommissionMappingId",
    masterIdKey: "commissionId",
    serviceMappingKey: "commissionId",
  });

  return {
    commissionId: mappingId,
    serviceCommissionMappingId: mappingId,
    commission:
      row?.commissionRate ??
      row?.commissionValue ??
      service?.commissionRate ??
      (Array.isArray(service?.commission) ? undefined : service?.commission) ??
      0,
    commissionAmount:
      row?.invoiceServiceCommissionAmount ??
      row?.commissionAmount ??
      service?.commissionAmount ??
      0,
  };
};

const getDiscountInfo = (service, apiData) => {
  const row = getNestedRow(service, [
    "discounts",
    "serviceDiscounts",
    "discount",
  ]);
  const mappingId = resolveMappingId({
    service,
    row,
    mappings: apiData.ServiceDiscountMappingData,
    directKeys: [
      "serviceDiscountMappingId",
      "mappingId",
      "discountMappingId",
      "serviceDiscountMappingId",
    ],
    masterKeys: ["discountId", "discountMasterId"],
    mappingIdKey: "serviceDiscountMappingId",
    masterIdKey: "discountId",
    serviceMappingKey: "discountId",
  });

  return {
    discountId: mappingId,
    discount:
      row?.discountRate ??
      row?.discountValue ??
      service?.discountRate ??
      (Array.isArray(service?.discount) ? undefined : service?.discount) ??
      0,
    discountAmount:
      row?.invoiceServiceDiscountAmount ??
      row?.discountAmount ??
      service?.discountAmount ??
      0,
  };
};

export const normalizeInvoiceServiceRow = (service, apiData) => {
  const commissionRow = getNestedRow(service, [
    "commissions",
    "serviceCommissions",
    "commission",
  ]);
  const discountRow = getNestedRow(service, [
    "discount",
    "discounts",
    "serviceDiscounts",
  ]);
  const commissionInfo = getCommissionInfo(service, apiData);
  const discountInfo = getDiscountInfo(service, apiData);
  const invoiceServiceId = service?.id || service?.invoiceServiceId || null;
  const selectedService = apiData.ServiceOptions.find(
    (option) =>
      [
        service?.invoiceSubServiceId,
        service?.subServiceId,
        service?.serviceId,
      ].some((value) => same(option.value, value)) ||
      [service?.subServiceName, service?.serviceName].some((value) =>
        same(option.label, value)
      )
  );
  const providerId =
    commissionRow?.providerId ||
    discountRow?.providerId ||
    service?.providerId ||
    "";
  const selectedProvider = apiData.DoctorOptions.find((d) =>
    same(d.value, providerId)
  );

  return {
    id: invoiceServiceId,
    invoiceServiceId,
    serviceId: getServiceSubId(service) || "",
    serviceName:
      service?.subServiceName ||
      service?.serviceName ||
      selectedService?.label ||
      "",
    providerId: selectedProvider?.value || providerId || "",
    providerName: selectedProvider?.label || service?.providerName || "",
    quantity: service?.quantity || 1,
    rate: String(service?.serviceAmount ?? service?.rate ?? 0),
    serviceAmount: service?.serviceAmount ?? service?.rate ?? 0,
    amount: String(
      service?.totalAmount ??
        service?.totalInvoiceServiceValue ??
        service?.serviceAmount ??
        0
    ),
    discount: discountInfo.discount,
    discountId: discountInfo.discountId,
    discountMappingId: discountInfo.discountId,
    discountAmount: discountInfo.discountAmount,
    commission: commissionInfo.commission,
    commissionId: commissionInfo.commissionId,
    serviceCommissionMappingId: commissionInfo.serviceCommissionMappingId,
    commissionAmount: commissionInfo.commissionAmount,
    taxes: mapTaxes(service?.taxes || [], apiData),
    taxAmount: service?.taxAmount ?? 0,
    description: service?.remarks || service?.description || "",
  };
};

export const mapTaxes = (taxRows = [], apiData) =>
  taxRows
    .map((tax) => {
      const matchedTax = findTaxOption(tax, apiData);
      const taxMasterId = resolveTaxMasterId(tax, apiData);
      const taxRate = tax.rate ?? tax.taxRate ?? matchedTax?.rate ?? 0;
      const taxName = tax.name || tax.taxName || matchedTax?.name || "Tax";

      return {
        id: taxMasterId || "",
        taxId: taxMasterId || "",
        invoiceTaxId: tax.invoiceTaxId || tax.id || "",
        name: taxName,
        label: `${taxName} (${taxRate}%)`,
        rate: taxRate,
      };
    })
    .filter(Boolean);

export const getInvoiceNumber = ({ invoiceNo, patientInvoiceInfo, apiData }) =>
  invoiceNo ||
  patientInvoiceInfo?.data?.invoiceNo ||
  apiData.invoiceDetails?.invoiceNo ||
  "";

export const getDownloadedServices = (patientInvoiceInfo, apiData) =>
  patientInvoiceInfo?.data?.services ||
  apiData.downloadInvoiceData?.data?.services ||
  apiData.downloadInvoiceData?.services ||
  apiData.invoiceDetails?.services ||
  [];

export const getPatientFromInvoiceInfo = (patientInvoiceInfo) => {
  const patient = patientInvoiceInfo?.data?.patient;
  if (!patient) return null;
  return {
    id: patient.id,
    name: patient.patientName,
    emailId: patient.emailId,
    contactNumber: patient.contactNumber,
    age: patient.age,
  };
};

export const mapAdditionalTaxes = (apiData) =>
  (apiData.invoiceServiceTaxes || [])
    .filter((tax) => !tax.invoiceServiceId)
    .map((tax) => {
      const option = apiData.TaxOptions.find(
        (item) => item.value === tax.taxMasterId
      );
      return {
        id: tax.taxMasterId,
        name: option?.name || tax.taxMasterId,
        rate: tax.taxRate,
        label: `${option?.name || "Tax"} (${tax.taxRate}%)`,
      };
    });

export const createInvoicePayload = ({
  isEditMode,
  appointmentResponse,
  finalPatientAddressData,
  finalPatientData,
  apiData,
  currentdateISO,
  invoiceId,
  invoiceNo,
  notes,
  selectedPatient,
  totals,
  user,
  financialId,
  invoiceTypeId,
  voucherId,
  invoiceFormatId,
}) => {
  const patientAddressData = apiData.patientAddress?.data?.find(
    (item) => item.patientId === selectedPatient?.id
  );

  return {
    ...(invoiceId && { id: invoiceId, invoiceNo }),
    invoiceNo,
    invoiceDate: new Date().toISOString(),
    appointmentId: appointmentResponse?.id,
    patientId: selectedPatient?.id || finalPatientData?.id,
    add1:
      patientAddressData?.address1 ||
      finalPatientAddressData?.add1 ||
      finalPatientAddressData?.address1 ||
      "",
    add2:
      patientAddressData?.address2 ||
      finalPatientAddressData?.add2 ||
      finalPatientAddressData?.address2 ||
      "",
    add3:
      patientAddressData?.address3 ||
      finalPatientAddressData?.add3 ||
      finalPatientAddressData?.address3 ||
      "",
    add4: patientAddressData?.address4 || "",
    add5:
      patientAddressData?.address5 ||
      finalPatientAddressData?.add4 ||
      finalPatientAddressData?.address4 ||
      "",
    taxMasterId: apiData.tax?.data?.[0]?.id,
    totalServiceValue: parseFloat(totals.subtotal),
    totalInvoiceValue: parseFloat(totals.netAmount),
    totalDiscountValue: parseFloat(totals.totalDiscount),
    totalTaxableValue: parseFloat(totals.taxableAmount),
    totalTaxValue: parseFloat(totals.totalTax),
    remarks: notes,
    payerType: 0,
    payerName:
      selectedPatient?.name ||
      finalPatientData?.patientName ||
      finalPatientData?.patientLastName ||
      "",
    financialId: financialId || null,
    invoiceTypeId: invoiceTypeId || null,
    voucherTypeId: voucherId || null,
    invoiceFormatId: invoiceFormatId,
    status: isEditMode ? 1 : 0,
    tenantId: user?.userData?.user?.tenantId,
    entityId: user?.userData?.user?.selectedEntityId,
    createdBy: user?.userData?.user?.id,
    createdOn: currentdateISO,
  };
};

export const createServiceFormFromRow = (service, apiData) => {
  const selectedService = findOption(apiData.ServiceOptions, [
    ["value", service.serviceId],
    ["value", service.invoiceSubServiceId],
    ["label", service.serviceName],
    ["label", service.subServiceName],
  ]);
  const selectedProvider = findOption(apiData.DoctorOptions, [
    ["value", service.providerId],
    ["value", service.commissions?.[0]?.providerId],
    ["value", service.discount?.[0]?.providerId],
  ]);
  const selectedCommission = findOption(apiData.ServiceCommissionMappingData, [
    ["id", service.serviceCommissionMappingId || service.commissionId],
    [
      "serviceCommissionMappingId",
      service.serviceCommissionMappingId || service.commissionId,
    ],
  ]);
  const selectedDiscount = findOption(apiData.ServiceDiscountMappingData, [
    ["id", service.discountMappingId || service.discountId],
    [
      "serviceDiscountMappingId",
      service.discountMappingId || service.discountId,
    ],
  ]);

  return {
    ...DEFAULT_SERVICE_FORM,
    serviceName: selectedService?.label || service.serviceName || "",
    serviceId:
      selectedService?.value ||
      service.serviceId ||
      service.invoiceSubServiceId ||
      "",
    provider: selectedProvider?.label || service.providerName || "",
    providerId: selectedProvider?.value || service.providerId || "",
    taxes: mapTaxes(service.taxes || [], apiData),
    rate: String(service.rate || service.serviceAmount || ""),
    quantity: service.quantity || 1,
    commission: String(
      service.commission || selectedCommission?.commissionRate || 0
    ),
    commissionId:
      selectedCommission?.commissionId || service.commissionId || "",
    serviceCommissionMappingId:
      selectedCommission?.id || service.serviceCommissionMappingId || "",
    discount: String(service.discount || selectedDiscount?.discountRate || 0),
    discountId: selectedDiscount?.id || service.discountId || "",
    discountMappingId:
      selectedDiscount?.mappingId || service.discountMappingId || "",
    serviceDescription: service.description || "",
  };
};

export const getInvoicetableColumns = (router, t) => [
  {
    header: t("invoiceCreation.list.columns.payerName"),
    accessor: "payerName",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("invoiceCreation.list.columns.invoiceNo"),
    accessor: "invoiceNo",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("invoiceCreation.list.columns.invoiceDate"),
    accessor: "invoiceDate",
    sortable: true,
    columnSearchable: true,
    render: (row) => {
      const value = row.invoiceDateDisplay ?? row.raw?.invoiceDate;
      return value ? <bdi>{value}</bdi> : value;
    },
  },

  {
    header: t("invoiceCreation.list.columns.remarks"),
    accessor: "remarks",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("invoiceCreation.list.columns.status"),
    accessor: "status",
    sortable: true,
    columnSearchable: true,
    render: ({ status }) => (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          status === 0
            ? "bg-yellow-100 text-yellow-700"
            : "bg-green-100 text-green-700"
        }`}
      >
        {status === 1
          ? t("invoiceCreation.list.status.completed")
          : t("invoiceCreation.list.status.pending")}
      </span>
    ),
  },
  {
    header: t("invoiceCreation.list.columns.action"),
    accessor: "action",
    render: (row) => {
      console.log(row, "rpfg/sg");
      return (
        <div className="flex gap-2 py-1.5">
          <button
            onClick={() =>
              router.push(
                `/dashboard/invoiceCreation/create?invoiceId=${row.id}&invoiceNo=${row?.invoiceNo}`
              )
            }
            className="cursor-pointer transition hover:scale-110"
            title={t("invoiceCreation.list.actions.edit")}
            aria-label={t("invoiceCreation.list.actions.edit")}
          >
            <FiEdit className="w-5 h-5" />
          </button>
          <button
            onClick={() =>
              router.push(`/dashboard/invoiceView?InvoiceId=${row.id}`)
            }
            className="group cursor-pointer transition hover:scale-110"
            title={t("invoiceCreation.list.actions.download")}
            aria-label={t("invoiceCreation.list.actions.download")}
          >
            <GoDownload className="w-5 h-5 text-gray-700 transition-colors group-hover:text-red-600" />
          </button>
        </div>
      );
    },
  },
];
