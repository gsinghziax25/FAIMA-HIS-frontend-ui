// Pure functions that construct API payloads from form values + context.

/**
 * Builds the base audit fields for a create operation.
 */
export const buildCreateAudit = (user) => ({
  createdBy: user?.id,
  createdOn: new Date().toISOString(),
});

/**
 * Builds the base audit fields for an update operation.
 */
export const buildUpdateAudit = (user) => ({
  modifyBy: user?.id,
  modifyOn: new Date().toISOString(),
});

/**
 * Builds base tenant/entity fields from user context.
 */
export const buildTenantContext = (user) => ({
  tenantId: user?.tenantId,
  entityId: user?.selectedEntityId,
});

/**
 * Builds the service (subService) create/update payload.
 */
export const buildServicePayload = ({ rawValues, user, isEditMode, existingId }) => {
  const payload = {
    ...rawValues,
    estimatedDurationMin: rawValues?.estimatedDurationMin
      ? Number(rawValues.estimatedDurationMin)
      : null,
    price:
      rawValues?.price !== undefined && rawValues?.price !== ""
        ? Number(rawValues.price)
        : null,
    isActive: rawValues?.isActive?.toLowerCase() === "yes",
    ...buildTenantContext(user),
    isDelete: false,
    isBookable: true,
    isLocked: false,
    ...(isEditMode
      ? { ...buildUpdateAudit(user), id: existingId }
      : buildCreateAudit(user)),
  };
  delete payload.speciality;
  return payload;
};

/**
 * Builds the discount mapping payload.
 */
export const buildDiscountMappingPayload = ({
  rawValues,
  subServiceId,
  user,
  isEditMode,
  mappingId,
}) => {
  const payload = {
    ...rawValues,
    subServiceId,
    discountId: rawValues?.selectDiscount,
    ...buildTenantContext(user),
    isDelete: false,
    isBookable: true,
    isLocked: false,
    isActive: true,
    ...(isEditMode
      ? { ...buildUpdateAudit(user), id: mappingId }
      : buildCreateAudit(user)),
  };
  // Remove UI-only fields
  ["discountName", "discountRate", "discountStatus", "discountType",
   "maxDiscount", "selectDiscount", "discountAmount", "maxDiscountAmount"].forEach(
    (k) => delete payload[k]
  );
  return payload;
};

/**
 * Builds the commission mapping payload.
 */
export const buildCommissionMappingPayload = ({
  rawValues,
  subServiceId,
  user,
  isEditMode,
  mappingId,
}) => {
  const payload = {
    ...rawValues,
    subServiceId,
    commissionId: rawValues?.commission,
    ...buildTenantContext(user),
    isDelete: false,
    isBookable: true,
    isLocked: false,
    isActive: true,
    ...(isEditMode
      ? { ...buildUpdateAudit(user), id: mappingId }
      : buildCreateAudit(user)),
  };
  ["commissionName", "commissionRate", "commissionStatus", "commissionType",
   "maxCommission", "selectCommission", "commissionAmount", "maxCommissionAmount",
   "minCommissionAmount", "minCommission", "commission", "commissionValue"].forEach(
    (k) => delete payload[k]
  );
  return payload;
};

/**
 * Builds the doctor availability payload.
 */
export const buildDoctorAvailabilityPayload = ({
  rawValues,
  subServiceId,
  user,
  isEditMode,
  editId,
  providerId,
}) => ({
  ...rawValues,
  duration: rawValues?.duration ? Number(rawValues.duration) : null,
  subServiceId,
  ...buildTenantContext(user),
  isDelete: false,
  isActive: true,
  slotType: 1,
  providerId,
  ...(isEditMode
    ? { id: editId, updatedBy: user?.id, updatedOn: new Date().toISOString() }
    : buildCreateAudit(user)),
});

/**
 * Builds the provider commission mapping payload.
 */
export const buildProviderCommissionPayload = ({ rawData, user, subServiceId, providerId }) => {
  console.log("raw data for provider commission payload:", rawData);
  const payload = {
    ...rawData,
    ...buildTenantContext(user),
    ...buildCreateAudit(user),
    isDelete: false,
    isActive: true,
    serviceCommissionMappingId: rawData.serviceCommissionMappingId,
  };
  delete payload?.commission;
  delete payload?.commissionType;
  delete payload?.subServiceId;
  return payload;
};

/**
 * Builds the provider discount mapping payload.
 */
export const buildProviderDiscountPayload = ({ rawData, user, subServiceId, providerId, servicediscountMappingId }) => {
  const payload = {
    ...rawData,
    subServiceId,
    ...buildTenantContext(user),
    ...buildCreateAudit(user),
    isDelete: false,
    isBookable: true,
    isLocked: false,
    isActive: true,
    discountServiceId: servicediscountMappingId,
  };
  delete payload?.discountType;
  delete payload?.subServiceId;
  delete payload?.selectDiscount;
  return payload;
};

/**
 * Builds the location provider speciality mapping payload.
 */
export const buildLocationPayload = ({
  rawData,
  user,
  providerTypeId,
  resolvedSpecialityId,
}) => ({
  locationId: rawData?.locationId,
  providerId: rawData?.doctor,
  providerTypeId,
  specialityId: resolvedSpecialityId || null,
  fromDate: rawData?.fromDate,
  toDate: rawData?.toDate,
  isActive: true,
  isDelete: false,
  ...buildTenantContext(user),
  ...buildCreateAudit(user),
});

/**
 * Builds the resource mapping payload.
 */
export const buildResourcePayload = ({ rawData, user, subServiceId, ServiceId }) => {
  const payload = {
    ...rawData,
    ...buildTenantContext(user),
    ...buildCreateAudit(user),
    isMendatory: rawData?.isMendatory === "yes" ? 1 : 0,
    isDelete: false,
    isBookable: true,
    isLocked: false,
    isActive: true,
    serviceId: ServiceId,
    subServiceId,
    resourceId: rawData?.resourceName,
  };
  delete payload?.resourceName;
  return payload;
};

/**
 * Builds the tax mapping payload.
 */
export const buildTaxPayload = ({ rawData, user, serviceId }) => {
  const payload = {
    taxId: rawData?.tax,
    subServiceId: serviceId,
    isActive: true,
    isDelete: false,
    ...buildTenantContext(user),
    ...buildCreateAudit(user),
  };
  delete payload.taxRate;
  delete payload.tax;
  return payload;
};

/**
 * Builds the inventory mapping payload.
 */
export const buildInventoryPayload = ({ rawData, user, subServiceId }) => ({
  inventoryItemId: rawData?.inventoryItemId,
  quantity: rawData?.quantity ? Number(rawData.quantity) : 0,
  subServiceId,
  isActive: true,
  isDelete: false,
  ...buildTenantContext(user),
  ...buildCreateAudit(user),
});