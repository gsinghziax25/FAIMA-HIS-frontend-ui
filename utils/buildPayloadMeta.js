export const getCurrentUser = () => {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem("hisuser");

    if (!raw) return null;

    return JSON.parse(raw)?.userData?.user || null;
  } catch (error) {
    console.error("Failed to parse user data:", error);
    return null;
  }
};

export const getUserContext = () => {
  const user = getCurrentUser();

  return {
    tenantId: user?.tenantId || null,
    entityId: user?.selectedEntityId || null,
    userId: user?.id || null,
  };
};


export const buildCreatePayload = (extra = {}) => {
  const user = getCurrentUser();

  return {
    tenantId: user?.tenantId || null,
    entityId: user?.selectedEntityId || null,

    createdBy: user?.id || null,
    createdOn: new Date().toISOString(),

    isActive: true,
    isDelete: false,

    ...extra,
  };
};

export const buildUpdatePayload = (extra = {}) => {
  const user = getCurrentUser();

  // Preserve existing modifyBy if user cannot be determined
  const modifyBy = user?.id || extra.modifyBy || null;

  return {
    tenantId: user?.tenantId || extra.tenantId || null,
    entityId: user?.selectedEntityId || extra.entityId || null,

    modifyBy,
    modifyOn: new Date().toISOString(),

    ...extra,
  };
};


