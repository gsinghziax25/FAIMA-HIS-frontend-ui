/**
 * Converts a File object to a raw base64 string (without the data URL prefix).
 * Used to send manually-uploaded images to the face recognition API.
 */
export const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // reader.result is "data:<mime>;base64,<data>" — strip the prefix
      const base64 = reader.result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const getNestedList = (source, key) =>
  source?.data?.[key] || source?.[key] || [];

export const toActiveOptions = (items = [], labelKeys = []) =>
  items
    .filter((item) => item.isActive && !item.isDelete)
    .map((item) => ({
      label: labelKeys.map((key) => item[key]).find(Boolean),
      value: item.id,
    }));

export const getAddressFormData = (address) => ({
  email: address.emailId1 || "",
  address: address.address1 || "",
  street: address.address2 || "",
  pin: Number(address.postCode) > 0 ? String(address.postCode) : "",
  country: address.countryId,
  state: address.stateId,
  city: address.cityId,
  area: address.areaId,
});

export const buildAddressPayload = ({ data, patientId, addressType, user }) => {
  const landline = parseInt(data.landline) || 0;

  return {
    patientId,
    addressType,
    address1: data.address || "",
    address2: data.street || "",
    address3: "",
    address4: "",
    address5: "",
    countryId: data.country || null,
    stateId: data.state || null,
    cityId: data.city || null,
    areaId: data.area || null,
    postCode: parseInt(data.pin) || 0,
    contactNumber1: parseInt(data.contact_number) || 0,
    contactNumber2: landline,
    // emailId1: data.email || "",
    payBy: "",
    employmentType: 0,
    isActive: true,
    isDelete: false,
    tenantId: user?.userData?.user?.tenantId,
    entityId: user?.userData?.user?.selectedEntityId,
    landline,
  };
};

export const formatDateForApi = (dateString) => {
  if (!dateString) return new Date().toISOString().split(".")[0];
  return new Date(dateString).toISOString().split(".")[0];
};

export const toBoolean = (value, defaultValue) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const normalizedValue = value.toLowerCase();
    if (normalizedValue === "true" || normalizedValue === "1") return true;
    if (normalizedValue === "false" || normalizedValue === "0") return false;
  }
  return defaultValue;
};

export const clearDependentAddressFields = (formRef, _values, patch) => {
  Object.entries(patch).forEach(([key, value]) => {
    formRef.current?.setValue(key, value);
  });
};

// `t` = useT("patient"); `options` = usePatientOptions() (translated select options).
export const getPatientAddressFields = ({
  loadCountryOptions,
  countryDefaultOptions,
  permSelectedCountry,
  permStateOptions,
  permStateDefaultOption,
  permCityOptions,
  permSelectedState,
  permCityDefaultOption,
  permSelectedCity,
  permAreaOptions,
  permAreaDefaultOption,
  isEditMode = false,
  t,
}) => [
  {
    name: "address",
    label: t("form.fields.building"),
    type: "text",
    required: !isEditMode,
    pattern: !isEditMode
      ? { value: /\S/, message: t("form.fields.buildingPlaceholder") }
      : undefined,
    minLength: 1,
    maxLength: 10,
    placeholder: t("form.fields.buildingPlaceholder"),
    gridCols: 1,
  },
  {
    name: "country",
    label: t("form.fields.country"),
    type: "asyncSelect",
    required: true,
    placeholder: t("form.fields.countryPlaceholder"),
    gridCols: 1,
    loadOptions: loadCountryOptions,
    getOptionValue: (country) => country.id,
    getOptionLabel: (country) =>
      country.countryName || country.countryDisplayName || "-",
    defaultOptions: countryDefaultOptions,
  },
  {
    name: "state",
    label: t("form.fields.state"),
    type: "select",
    required: true,
    placeholder: t("form.fields.statePlaceholder"),
    gridCols: 1,
    options: permStateOptions,
    selectedOption: permStateDefaultOption,
    disabled: !permSelectedCountry,
  },
  {
    name: "city",
    label: t("form.fields.city"),
    type: "select",
    required: true,
    placeholder: t("form.fields.cityPlaceholder"),
    gridCols: 1,
    options: permCityOptions,
    selectedOption: permCityDefaultOption,
    disabled: !permSelectedState,
  },
  {
    name: "area",
    label: t("form.fields.area"),
    type: "select",
    required: true,
    placeholder: t("form.fields.areaPlaceholder"),
    gridCols: 1,
    options: permAreaOptions,
    selectedOption: permAreaDefaultOption,
    disabled: !permSelectedCity,
  },
  {
    name: "street",
    label: t("form.fields.street"),
    type: "text",
    required: false,
    minLength: 2,
    maxLength: 100,
    placeholder: t("form.fields.streetPlaceholder"),
    gridCols: 1,
  },
  {
    name: "pin",
    label: t("form.fields.zip"),
    type: "text",
    inputMode: "numeric",
    required: false,
    validateOnBlur: true,
    placeholder: t("form.fields.zipPlaceholder"),
    gridCols: 1,
    validate: (value) => {
      if (!value) return true;
      if (/\p{L}/u.test(value)) return t("form.validation.zipNoAlphabets");
      if (/\s/.test(value)) return t("form.validation.zipNoSpaces");
      if (/[^0-9]/.test(value)) return t("form.validation.zipNoSpecial");
      return /^[0-9]{6}$/.test(value) || t("form.validation.zipLength");
    },
  },
];
