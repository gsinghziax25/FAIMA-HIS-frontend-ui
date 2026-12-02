import { useTaxQuery } from "@/features/api/taxApi";
import { useT } from "@/lib/i18n/useT";
import {
  useVoucherTypeQuery,
  useInvoiceQuery,
  useInvoiceFormatQuery,
  useInvoiceByIdQuery,
  // useInvoiceServiceTaxQuery,
  useDownloadInvoiceQuery,
} from "@/features/api/invoiceApi";
import { useUsersQuery } from "@/features/api/usersApi";
import {
  usePatientByIdQuery,
  usePatientAddressesQuery,
} from "@/features/api/patientApi";
import { useFinancialsQuery } from "@/features/api/financialApi";
import { useSubServiceMasterQuery } from "@/features/api/serviceMaster";
import { useDoctorsQuery } from "@/features/api/doctorApi";
import {
  useDiscountMasterQuery,
  useCommissionMasterQuery,
  useServiceTaxMappingQuery, // ✅ Tax mapping
  useServiceDiscountMappingQuery, // ✅ Discount mapping (service-level)
  useServiceCommissionMappingQuery, // ✅ Commission mapping (service-level)
} from "@/features/api/serviceCreationApi";

export const useInvoiceData = (id) => {
  const t = useT("billing");
  // API Queries - All real APIs now
  const { data: tax, isLoading: taxLoading } = useTaxQuery({});
  const { data: doctor, isLoading: doctorLoading } = useDoctorsQuery({});

  const { data: voucherType, isLoading: voucherLoading } = useVoucherTypeQuery(
    {}
  );
  const { data: invoice, isLoading: invoiceLoading } = useInvoiceQuery({});
  const { data: userData } = useUsersQuery({});
  const { data: invoiceFormat, isLoading: formatLoading } =
    useInvoiceFormatQuery({});
  const { data: patientAddress, isLoading: addressLoading } =
    usePatientAddressesQuery({});
  const { data: financialId, isLoading: financialLoading } = useFinancialsQuery(
    {}
  );
  const { data: serviceData, isLoading: serviceLoading } =
    useSubServiceMasterQuery({});
  const { data: discountData, isLoading: discountLoading } =
    useDiscountMasterQuery({});
  const { data: commissionData, isLoading: commissionLoading } =
    useCommissionMasterQuery({});
  const { data: invoiceById, isLoading: invoiceByIdLoading } =
    useInvoiceByIdQuery({ id }, { skip: !id });
  const { data: patientData, isLoading: patientLoading } = usePatientByIdQuery(
    invoiceById?.data?.patientId,
    { skip: !invoiceById?.data?.patientId }
  );
  // const { data: invoiceServiceTax, isLoading: serviceTaxLoading } =
  //   useInvoiceServiceTaxQuery({ invoiceId: id }, { skip: !id });
  const { data: downloadInvoiceData, isLoading: downloadInvoiceLoading } =
    useDownloadInvoiceQuery({ id }, { skip: !id });
  // ✅ Fetch service-tax mappings
  const { data: serviceTaxMapping, isLoading: serviceTaxMappingLoading } =
    useServiceTaxMappingQuery({});

  // ✅ Fetch service-discount mappings (SERVICE-LEVEL ONLY)
  const { data: serviceDiscountMapping, isLoading: discountMappingLoading } =
    useServiceDiscountMappingQuery({});

  // ✅ Fetch service-commission mappings (SERVICE-LEVEL ONLY)
  const {
    data: serviceCommissionMapping,
    isLoading: commissionMappingLoading,
  } = useServiceCommissionMappingQuery({});

  // Check if any critical data is still loading
  const isLoading =
    taxLoading ||
    doctorLoading ||
    patientLoading ||
    serviceLoading ||
    formatLoading ||
    financialLoading ||
    invoiceByIdLoading ||
    downloadInvoiceLoading ||
    serviceTaxMappingLoading ||
    discountMappingLoading ||
    commissionMappingLoading;

  // Transform patient data
  const patientInfo =
    (patientData?.data ? [patientData.data] : []).map((item) => ({
      name: `${item.patientName} ${item.patientMiddleName || ""} ${item.patientLastName || ""}`.trim(),
      email: item.emailId,
      contactno: item.contactNumber,
      age: item.age,
      id: item.id,
    })) || [];

  // Transform service data from API
  const ServiceOptions =
    serviceData?.data?.map((s) => ({
      label: s.subServiceName,
      value: s.id,
      price: s.price,
      description: s.description,
      duration: s.estimatedDurationMin,
      code: s.subServiceCode,
      serviceId: s.serviceId, // ✅ Parent service ID for mappings
    })) || [];

  // Transform doctor/provider data from API
  const DoctorOptions =
    doctor?.data?.map((d) => ({
      label: d.providerName || d.doctorName || d.name,
      value: d.id,
    })) || [];

  // Transform tax data from API
  const TaxOptions =
    tax?.data?.map((t) => ({
      label: `${t.taxName} (${t.taxRate}%)`,
      value: t.id,
      rate: t.taxRate,
      name: t.taxName,
      displayName: t.taxDisplayName,
    })) || [];

  // ✅ Service-Tax Mapping data
  const ServiceTaxMappingData = serviceTaxMapping?.data || [];

  // ✅ Service-Discount Mapping data (SERVICE-LEVEL)
  const ServiceDiscountMappingData = serviceDiscountMapping?.data || [];

  // ✅ Service-Commission Mapping data (SERVICE-LEVEL)
  const ServiceCommissionMappingData = serviceCommissionMapping?.data || [];

  // DiscountOptions - use id as value
  const DiscountOptions =
    discountData?.data?.map((d) => ({
      label: `${d.discountName} (${d.discountRate}%)`,
      value: d.id, // ✅ unique
      id: d.id,
      name: d.discountName,
      rate: d.discountRate,
    })) || [];

  // CommissionOptions - use id as value
  const CommissionOptions =
    commissionData?.data?.map((c) => ({
      label: `${c.commissionName} (${c.commissionValue}%)`,
      value: c.id, // ✅ unique
      id: c.id,
      name: c.commissionName,
      rate: c.commissionValue,
    })) || [];
  const VoucherTypeOptions =
    voucherType?.data?.map((v) => ({
      label: v.voucherTypeName,
      value: v.id,
    })) || [];

  const defaultPayersOptions = [
    { label: t("invoiceComponentsB.payers.selfPay"), value: 0 },
    { label: t("invoiceComponentsB.payers.insurance"), value: 1 },
  ];

  const payersOptions =
    invoice?.data && invoice.data.length > 0
      ? invoice.data.map((p) => ({ label: p.payerName, value: p.id }))
      : defaultPayersOptions;

  // Get invoice details for edit mode
  const invoiceDetails = invoiceById?.data;

  // Get invoice service taxes for edit mode
  // const invoiceServiceTaxes = invoiceServiceTax?.data || [];

  return {
    // Raw API Data
    tax,
    doctor,
    voucherType,
    invoice,
    userData,
    patientData,
    invoiceFormat,
    patientAddress,
    financialId,
    serviceData,
    discountData,
    commissionData,
    invoiceById,
    // invoiceServiceTax,
    serviceTaxMapping,
    serviceDiscountMapping,
    serviceCommissionMapping,

    // Transformed Options
    patientInfo,
    ServiceOptions,
    DoctorOptions,
    TaxOptions,
    DiscountOptions,
    CommissionOptions,
    VoucherTypeOptions,
    payersOptions,
    ServiceTaxMappingData,
    ServiceDiscountMappingData,
    ServiceCommissionMappingData,

    // Edit Mode Data
    invoiceDetails,
    // invoiceServiceTaxes,
    downloadInvoiceData, // ✅ add this
    downloadInvoiceLoading,
    // Loading States
    isLoading,
    taxLoading,
    doctorLoading,
    patientLoading,
    serviceLoading,
    formatLoading,
    financialLoading,
    invoiceByIdLoading,
    // serviceTaxLoading,
    serviceTaxMappingLoading,
    discountMappingLoading,
    commissionMappingLoading,
  };
};
