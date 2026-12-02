import { formatDateTime, getDayName, tService } from "../configs/sharedFormatters";

/**
 * Derives the discount table rows for a given service from mapping + master data.
 */
export const deriveDiscountTableData = (mappedDiscounts, discountMasterData) => {
  if (!discountMasterData?.data || !mappedDiscounts?.length) return [];
  return mappedDiscounts
    .map((mapping) => {
      const discount = discountMasterData.data.find((d) => d.id === mapping.discountId);
      if (!discount) return null;
      return {
        id: discount.id,
        discountName: discount.discountDisplayName || discount.discountName,
        discountType: discount.discountType,
        discountValue: discount.discountRate,
        maxDiscountAmount: discount.maxDiscountAmount,
      };
    })
    .filter(Boolean)
    .slice()
    .reverse();
};

/**
 * Derives the commission table rows for a given service from mapping + master data.
 */
export const deriveCommissionTableData = (mappedCommissions, commissionMasterData) => {
  if (!commissionMasterData?.data || !mappedCommissions?.length) return [];
  return mappedCommissions
    .map((mapping) => {
      const commission = commissionMasterData.data.find((d) => d.id === mapping.commissionId);
      if (!commission) return null;
      return {
        id: commission.id,
        commission: commission.commissionName || commission.commissionDisplayName,
        commissionType: commission.commissionType,
        commissionValue: commission.commissionRate,
        maxCommissionAmount: commission.maxCommissionAmount || "0",
        minCommissionAmount: commission.minCommissionAmount || "0",
      };
    })
    .filter(Boolean);
};

export const deriveDoctorAvailabilityBySubService = (availabilityData) => {
  if (!availabilityData) return [];

  return availabilityData.map((mapping) => ({
    id: mapping.id,
    doctorName: mapping.providerName || "-",
    startTime: formatDateTime(mapping.startTime),
    endTime: formatDateTime(mapping.endTime),
    duration: tService("serviceCreationB.units.durationMins", { count: Number(mapping.duration) || 0 }),
    dayOfWeek: getDayName(mapping.dayOfWeek),
  }));
};


export const deriveLocationTableData1 = (locationBySpeciality) => {
  if (!locationBySpeciality?.data) return [];

  return locationBySpeciality.data.map((item) => ({
    id: item.id,
    locationId: item.locationId,
    locationName: item.locationName,
    clinicType: item.clynicTypeName,
    providerId: item.providerId,
    providerName: item.providerName,
    providerType: item.providerTypeName,
    specialityId: item.specialityId,
    specialityName: item.specialityName,
    fromDate: formatDateTime(item.fromDate),
    toDate: formatDateTime(item.toDate),
  }));
};

/**
 * Derives resource table data.
 */
export const deriveResourceTableData = (
  resourceMappings,
  resourceMapperData,
  resourceMapperTypeData,
  serviceResourceByServiceIdData
) => {
  if (!resourceMapperData?.data || !serviceResourceByServiceIdData)
    return [];

  // Extract all resourceIds from serviceResourceByServiceIdData
  const resourceIds = serviceResourceByServiceIdData.map(
    (item) => item.resourceId
  );

  // Filter matching resources
  return resourceMapperData.data
    .filter((resource) => resourceIds.includes(resource.id))
    .map((resource) => {
      const resourceType = resourceMapperTypeData?.data?.find(
        (d) => d.id === resource.resourceTypeId
      );

      return {
        id: resource.id,
        resourceName: resource.resourceName,
        resourceCode: resource.resourceCode,
        description: resource.description,
        resourceType: resourceType?.resourceTypeName,
      };
    });
};


export const deriveItemTableData = (serviceInventoryById) => {
  if (!serviceInventoryById?.data) return [];

  return serviceInventoryById.data.map((item) => ({
    id: item.id,
    itemName: item.itemName,
    subServiceName: item.subServiceName,
    quantity: item.quantity,
    isActive: item.isActive,
  }));
};


export const deriveProviderDiscountTableData = (data) => {
  if (!data?.length) return [];

  return data
    .map((item) => ({
      id: item.id,
      providerName: item.provider?.providerName || "",
      discountDisplayName:
        item.serviceDiscount?.discount?.discountDisplayName || "",
      discountType: item.serviceDiscount?.discount?.discountType,
      discountAmount: item.discountAmount,
    }))
    .reverse();
};


export const deriveProviderCommissionTableData = (data) => {
  if (!data?.length) return [];

  return data.map((item) => ({
    id: item.id,
    providerName: item.provider?.providerName || "",
    commissionDisplayName:
      item.serviceCommission?.commission?.commissionDisplayName || "",
    commissionRate: item.commissionRate,
    maxCommissionAmount: item.maxCommissionAmount,
    minCommissionAmount: item.minCommissionAmount,
  }));
};