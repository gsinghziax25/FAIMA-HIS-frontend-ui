// Misc helpers specific to the ServiceCreation domain.

/**
 * Returns the options list for a specific resource type.
 */
export const buildResourceMapperTypeOptions = (resourceMapperTypeData, resourceTypeId) => {
  if (!resourceTypeId || !resourceMapperTypeData?.data) return [];
  return resourceMapperTypeData.data
    .filter((item) => item.id === resourceTypeId)
    .map((item) => ({
      label: item.resourceTypeName,
      value: item.resourceTypeName,
    }));
};

/**
 * Filters discount master data by type and maps to select options.
 */
export const buildFilteredDiscountOptions = (discountMasterData, discountType) => {
  if (discountType === undefined || discountType === null || discountType === "" || !discountMasterData?.data) return [];

  let resolvedType;
  if (discountType === "percentage" || discountType === 1 || discountType === "1") {
    resolvedType = 1;
  } else if (discountType === "fixed" || discountType === 0 || discountType === "0") {
    resolvedType = 0;
  } else {
    return [];
  }

  return discountMasterData.data
    .filter((d) => Number(d.discountType) === resolvedType)
    .map((d) => ({
      label: d.discountDisplayName || d.discountName,
      value: d.id,
      discountRate: d.discountRate,
      maxDiscount: d.maxDiscountAmount,
    }));
};

/**
 * Filters commission master data by type and maps to select options.
 */
export const buildFilteredCommissionOptions = (commissionMasterData, commissionType) => {
  if (!commissionType || !commissionMasterData?.data) return [];
  return commissionMasterData.data
    .filter((d) => d.commissionType === (commissionType === "percentage" ? 0 : 1))
    .map((d) => ({
      label: d.commissionName,
      value: d.id,
      discountRate: d.commissionRate,
      maxDiscount: d.maxCommissionAmount,
      minDiscount: d.minCommissionAmount,
      commissionValue: d.commissionValue,
    }));
};

/**
 * Resolves the parent speciality ID from a sub-service and its parent service list.
 */
export const resolveSpecialityId = (subServiceData, serviceMasterData) => {
  if (!subServiceData || !serviceMasterData?.data) return null;
  const parentService = serviceMasterData.data.find(
    (s) => s.id === subServiceData.serviceId
  );
  return parentService?.specialityId || null;
};

export const getSpecialityInfo = (subServiceData, serviceMasterData) => {
  if (!subServiceData || !serviceMasterData?.data) return null;

  const parentService = serviceMasterData.data.find(
    (s) => s.id === subServiceData.serviceId
  );

  return parentService
    ? {
        specialityId: parentService.specialityId,
        specialityName: parentService.specialityName,
      }
    : null;
};