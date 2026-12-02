"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import React, {
  useRef,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { useRolesByIdQuery } from "@/features/api/rolesApi";
import { useLazyUsersQuery } from "@/features/api/usersApi";
import { getStoredUser } from "@/utils/jwt";
import {
  useAssignMenusToUserMutation,
  useGetAllCustomUserRolesMappingsQuery,
  useGetAllUserMenuAccessByRoleAndUserQuery,
  useGetMenusQuery,
  useGetRoleMenuAccessByRoleIdQuery,
} from "@/features/api/authApi";
import { ChevronRight, ChevronDown, SquareCheck, Square } from "lucide-react";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";

const USER_PAGE_SIZE = 20;

const UserMenuRoleMappingCreatePage = () => {
  const t = useT("access");
  const user = getStoredUser();
  const [assignMenusToUser, { isLoading }] = useAssignMenusToUserMutation();
  const router = useRouter();
  const form3Ref = useRef(null);
  const searchParams = useSearchParams();

  // URL params — present in edit mode, absent in create mode
  const urlUserId = searchParams.get("userId");
  const urlRoleId = searchParams.get("roleId");
  const isEditMode = Boolean(urlUserId && urlRoleId);

  // ── Local state ────────────────────────────────────────────────────────────
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedUserOption, setSelectedUserOption] = useState(null);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  console.log(selectedRoleId, "selectedRoleId");

  const { data: alreadySelectedRole, isLoading: mappingsLoading } =
    useGetRoleMenuAccessByRoleIdQuery(
      { id: selectedRoleId },
      { skip: !selectedRoleId, refetchOnMountOrArgChange: true }
    );

  const rolemapping = alreadySelectedRole?.[0]?.permissions;
  console.log(rolemapping, "rolemapping");

  console.log(alreadySelectedRole?.[0], "alreadySelectedRole");
  const [selectedMenus, setSelectedMenus] = useState(new Set());
  const [expandedMenus, setExpandedMenus] = useState(new Set());
  // ── Add this state near the top with other states ──────────────────────────
  const [formKey, setFormKey] = useState(0);
  const [currentFormValues, setCurrentFormValues] = useState(null);
  // Resolve which ids to query with
  const queryUserId = isEditMode ? urlUserId : selectedUserId;
  const queryRoleId = isEditMode ? urlRoleId : selectedRoleId;
  const canQuery = Boolean(queryUserId && queryRoleId);

  // ── Fetch existing access records for this user+role combo ─────────────────
  const {
    data: accessData,
    isLoading: isAccessLoading,
    isFetching: isAccessFetching,
  } = useGetAllUserMenuAccessByRoleAndUserQuery(
    { RoleId: queryRoleId, UserId: queryUserId },
    { skip: !canQuery, refetchOnMountOrArgChange: true }
  );

  // const { data: menus } = useMenusQuery();
  const { data: menuReocrd } = useGetMenusQuery({ pageSize: 1, pageNumber: 1 });
  const totalRecords = menuReocrd?.totalRecords;
  const { data: menus } = useGetMenusQuery(
    { pageSize: totalRecords, pageNumber: 1 },
    { skip: !totalRecords }
  );
  const { data: savedRoleData } = useRolesByIdQuery(
    { id: urlRoleId },
    { skip: !isEditMode }
  );
  const [fetchUsers] = useLazyUsersQuery();
  const loadUserOptions = useCallback(
    async (search, pageNumber) => {
      const result = await fetchUsers({
        pageNumber,
        pageSize: USER_PAGE_SIZE,
        SearchTerm: search.trim(),
      }).unwrap();
      const users = result?.data ?? [];
      const totalRecords = result?.totalRecords ?? result?.total;
      const totalPages = result?.totalPages ?? result?.total_pages ??
        (totalRecords == null ? undefined : Math.ceil(totalRecords / USER_PAGE_SIZE));
      const hasMore = result?.hasNextPage ??
        (totalPages == null ? users.length === USER_PAGE_SIZE : pageNumber < totalPages);

      return {
        options: users
          .filter((user) => user.isActive === true)
          .map((user) => ({ label: user.userName, value: user.id })),
        hasMore,
      };
    },
    [fetchUsers]
  );
  const { data: userRoleMappings } = useGetAllCustomUserRolesMappingsQuery();

  const menuItems = useMemo(() => {
    const data = Array.isArray(menus) ? menus : menus?.data ?? [];
    return data.map((menu) => ({
      ...menu,
      menuId: menu.menuId ?? menu.id,
      parentMenuId: menu.parentMenuId ?? null,
    }));
  }, [menus]);

  const allMappings = useMemo(() => {
    if (!userRoleMappings) return [];
    if (Array.isArray(userRoleMappings)) return userRoleMappings;
    if (Array.isArray(userRoleMappings?.data)) return userRoleMappings.data;
    return [];
  }, [userRoleMappings]);
  // ── Normalise access list ──────────────────────────────────────────────────
  const accessList = useMemo(() => {
    if (!accessData) return [];
    if (Array.isArray(accessData)) return accessData;
    if (Array.isArray(accessData?.data)) return accessData.data;
    return [];
  }, [accessData]);

  // ── Derive pre-fill values ─────────────────────────────────────────────────
  const derivedValues = useMemo(() => {
    if (accessList.length === 0) return null;
    const first = accessList[0];
    return {
      userName: first.userName,
      roleName: first.roleName,
      userId: first.userId,
      roleId: first.roleId,
      menuIds: accessList.map((r) => r.menuId),
      canRead: accessList.every((r) => r.canRead),
      canWrite: accessList.every((r) => r.canWrite),
      canDelete: accessList.every((r) => r.canDelete),
      tenantId: first.tenantId,
      entityId: first.entityId,
    };
  }, [accessList]);

  // ── Options ────────────────────────────────────────────────────────────────
  const roleOptions = useMemo(() => {
    if (isEditMode) {
      // Edit mode: unchanged — derive from roles list as before
      const options = [];
      const savedRole = savedRoleData?.data ?? savedRoleData;
      const roleName =
        savedRole?.name || savedRole?.roleName || derivedValues?.roleName;
      if (
        roleName &&
        !options.some((option) => String(option.value) === String(urlRoleId))
      ) {
        options.push({ label: roleName, value: urlRoleId });
      }
      return options;
    }

    // Create mode: only show roles mapped to the currently selected user
    if (!selectedUserId) return [];

    return allMappings
      .filter(
        (mapping) =>
          String(mapping.userId) === String(selectedUserId) && mapping.roleId
      )
      .reduce((options, mapping) => {
        if (
          !options.some(
            (option) => String(option.value) === String(mapping.roleId)
          )
        ) {
          options.push({
            label: mapping.roleName || mapping.name || mapping.roleId,
            value: mapping.roleId,
          });
        }
        return options;
      }, []);
  }, [
    allMappings,
    selectedUserId,
    isEditMode,
    savedRoleData,
    derivedValues,
    urlRoleId,
  ]);
  const savedUserName = derivedValues?.userName;

  // ── All menu ids (for add mode select-all) ─────────────────────────────────
  const allMenuIds = useMemo(
    () => menuItems.map((m) => m.menuId).filter(Boolean),
    [menuItems]
  );

  // ── Always show the full menu list, even in edit mode.
  // Assigned menus are selected via `selectedMenus`.
  const visibleMenuData = useMemo(() => {
    return menuItems;
  }, [menuItems]);

  // ── Build hierarchy from visibleMenuData ───────────────────────────────────
  const menuHierarchy = useMemo(() => {
    if (!visibleMenuData.length) return [];
    const menuMap = new Map();
    const rootMenus = [];

    // First pass: build map entries from visibleMenuData only
    visibleMenuData.forEach((menu) =>
      menuMap.set(menu.menuId, { ...menu, children: [] })
    );

    // Second pass: wire parent-child using the full menu list for parent lookup,
    // but only attach children that exist in the visible set.
    visibleMenuData.forEach((menu) => {
      const item = menuMap.get(menu.menuId);
      if (menu.parentMenuId && menuMap.has(menu.parentMenuId)) {
        menuMap.get(menu.parentMenuId).children.push(item);
      } else {
        // parent not in visible set → treat as root
        rootMenus.push(item);
      }
    });

    return rootMenus;
  }, [visibleMenuData]);

  // ── Parent / child helpers (operate on visibleMenuData) ───────────────────
  const getAllParentMenuIds = useCallback(
    (menuId) => {
      const parents = [];
      let current = visibleMenuData.find((m) => m.menuId === menuId);
      while (current?.parentMenuId) {
        parents.push(current.parentMenuId);
        current = visibleMenuData.find(
          (m) => m.menuId === current.parentMenuId
        );
      }
      return parents;
    },
    [visibleMenuData]
  );

  const getAllChildMenuIds = useCallback(
    (menuId) => {
      const children = [];
      const collect = (parentId) => {
        visibleMenuData
          .filter((m) => m.parentMenuId === parentId)
          .forEach((child) => {
            children.push(child.menuId);
            collect(child.menuId);
          });
      };
      collect(menuId);
      return children;
    },
    [visibleMenuData]
  );

  const visibleMenuIds = useMemo(
    () => visibleMenuData.map((m) => m.menuId),
    [visibleMenuData]
  );

  const handleSelectAll = () => setSelectedMenus(new Set(visibleMenuIds));
  const handleUnselectAll = () => setSelectedMenus(new Set());
  const hasSelections = selectedMenus.size > 0;

  // const toggleMenu = (menuId) => {
  //   const next = new Set(selectedMenus);
  //   if (next.has(menuId)) {
  //     next.delete(menuId);
  //     getAllChildMenuIds(menuId).forEach((id) => next.delete(id));
  //   } else {
  //     next.add(menuId);
  //     getAllParentMenuIds(menuId).forEach((id) => next.add(id));
  //   }
  //   setSelectedMenus(next);
  // };

  const toggleMenu = (menuId) => {
    const childIds = getAllChildMenuIds(menuId);

    setSelectedMenus((prev) => {
      const next = new Set(prev);
      const fullySelected =
        next.has(menuId) && childIds.every((id) => next.has(id));

      if (fullySelected) {
        // Uncheck: remove the menu and all its descendants
        next.delete(menuId);
        childIds.forEach((id) => next.delete(id));
      } else {
        // Check (or complete a partial selection): add the menu,
        // all descendants, and all ancestors
        next.add(menuId);
        childIds.forEach((id) => next.add(id));
        getAllParentMenuIds(menuId).forEach((id) => next.add(id));
      }
      return next;
    });

    // Expand the parent so the user can see its children got selected
    if (childIds.length) {
      setExpandedMenus((prev) => new Set(prev).add(menuId));
    }
  };

  const toggleExpand = (menuId) => {
    const next = new Set(expandedMenus);
    next.has(menuId) ? next.delete(menuId) : next.add(menuId);
    setExpandedMenus(next);
  };

  // ── Hydrate tree when editing ──────────────────────────────────────────────
  useEffect(() => {
    if (!isEditMode || !derivedValues || !visibleMenuData.length) return;

    setSelectedMenus(new Set(derivedValues.menuIds));

    const parentsToExpand = new Set();
    derivedValues.menuIds.forEach((menuId) => {
      getAllParentMenuIds(menuId).forEach((id) => parentsToExpand.add(id));
    });
    setExpandedMenus(parentsToExpand);
  }, [isEditMode, derivedValues, visibleMenuData.length, getAllParentMenuIds]);

  // ── Auto-select when user+role resolved in create mode ────────────────────
  useEffect(() => {
    if (isEditMode) return;
    if (!derivedValues) return;
    setSelectedMenus(new Set(derivedValues.menuIds));
  }, [isEditMode, derivedValues]);

  // ── Auto-select menus from selected role permissions in create mode ──────
  useEffect(() => {
    if (isEditMode) return;
    if (!selectedRoleId || !rolemapping || !rolemapping.length) return;
    const menuIds = rolemapping
      .map((permission) => permission.menuId)
      .filter(Boolean);
    setSelectedMenus(new Set(menuIds));

    const parentsToExpand = new Set();
    menuIds.forEach((menuId) => {
      getAllParentMenuIds(menuId).forEach((id) => parentsToExpand.add(id));
    });
    setExpandedMenus(parentsToExpand);
  }, [
    isEditMode,
    selectedRoleId,
    rolemapping,
    visibleMenuData.length,
    getAllParentMenuIds,
  ]);

  // ── Frozen initial values (mount once) ────────────────────────────────────
  const [frozenInitialValues, setFrozenInitialValues] = useState(null);

  useEffect(() => {
    if (frozenInitialValues !== null) return;

    if (!isEditMode) {
      const initial = {
        userId: null,
        roleId: null,
        read: "1",
        write: "1",
        delete: "1",
        active: true,
      };
      setFrozenInitialValues(initial);
      setCurrentFormValues(initial); // ← keep in sync
      return;
    }

    const base = { userId: urlUserId, roleId: urlRoleId };
    if (!derivedValues) return;

    setFrozenInitialValues({
      ...base,
      read: derivedValues.canRead ? "1" : "2",
      write: derivedValues.canWrite ? "1" : "2",
      delete: derivedValues.canDelete ? "1" : "2",
      active: true,
    });
  }, [frozenInitialValues, isEditMode, urlUserId, urlRoleId, derivedValues]);

  // ── Form fields ────────────────────────────────────────────────────────────
  const patientForm = useMemo(
    () => [
      {
        name: "userId",
        type: isEditMode ? "select" : "asyncSelect",
        label: t("userMenuRoleMapping.form.userName"),
        options: savedUserName ? [{ label: savedUserName, value: urlUserId }] : [],
        defaultOptions: selectedUserOption ? [selectedUserOption] : [],
        loadOptions: loadUserOptions,
        required: true,
        gridCols: 1,
        disabled: isEditMode,
        onChange: (value, option) => {
          if (!isEditMode) {
            const current = form3Ref.current?.getValues?.() ?? {};
            setCurrentFormValues({
              ...current,
              userId: value,
              roleId: null,
            });
            setSelectedUserId(value);
            setSelectedUserOption(option);
            setSelectedRoleId(null);
            setSelectedMenus(new Set());
            setFormKey((k) => k + 1); // forces FormMaster to remount with new values
          }
        },
      },
      {
        name: "roleId",
        label: t("userMenuRoleMapping.form.roleName"),
        type: "select",
        options: roleOptions,
        required: true,
        gridCols: 1,
        disabled: isEditMode,
        onChange: (value) => {
          if (!isEditMode) {
            setSelectedRoleId(value);
            setSelectedMenus(new Set());
            setExpandedMenus(new Set());
          }
        },
      },
      {
        name: "read",
        label: t("userMenuRoleMapping.form.readPermission"),
        type: "radio",
        defaultValue: "1",
        options: [
          { label: t("common.yes"), value: "1" },
          { label: t("common.no"), value: "2" },
        ],
        gridCols: 1,
      },
      {
        name: "write",
        label: t("userMenuRoleMapping.form.writePermission"),
        type: "radio",
        defaultValue: "1",
        options: [
          { label: t("common.yes"), value: "1" },
          { label: t("common.no"), value: "2" },
        ],
        gridCols: 1,
      },
      {
        name: "delete",
        label: t("userMenuRoleMapping.form.deletePermission"),
        type: "radio",
        defaultValue: "1",
        options: [
          { label: t("common.yes"), value: "1" },
          { label: t("common.no"), value: "2" },
        ],
        gridCols: 1,
      },
      // {
      //   name: "active",
      //   label: "Active",
      //   type: "radio",
      //   defaultValue: true,
      //   options: [
      //     { label: "Active", value: true },
      //     { label: "Inactive", value: false },
      //   ],
      //   gridCols: 1,
      // },
    ],
    [savedUserName, urlUserId, selectedUserOption, loadUserOptions, roleOptions, isEditMode, t]
  );

  // ── Table columns / data ───────────────────────────────────────────────────
  const tableColumns = useMemo(
    () => [
      {
        header: t("userMenuRoleMapping.view.columns.masterMenu"),
        accessor: "masterMenu",
        sortable: true,
      },
      {
        header: t("userMenuRoleMapping.view.columns.parentMenu"),
        accessor: "parentMenu",
        sortable: true,
      },
      {
        header: t("userMenuRoleMapping.view.columns.subMenu"),
        accessor: "subMenu",
        sortable: true,
      },
      {
        header: t("userMenuRoleMapping.view.columns.childMenu"),
        accessor: "childMenu",
        sortable: false,
      },
    ],
    [t]
  );

  const tableData = useMemo(() => {
    if (!visibleMenuData.length) return [];

    return Array.from(selectedMenus)
      .map((menuId) => {
        const menu = visibleMenuData.find((m) => m.menuId === menuId);
        if (!menu) return null;

        const parent = menu.parentMenuId
          ? visibleMenuData.find((m) => m.menuId === menu.parentMenuId)
          : null;
        const grandParent = parent?.parentMenuId
          ? visibleMenuData.find((m) => m.menuId === parent.parentMenuId)
          : null;

        return {
          id: menuId,
          masterMenu:
            grandParent?.menuName || (parent ? parent.menuName : menu.menuName),
          parentMenu: parent ? (grandParent ? parent.menuName : "-") : "-",
          subMenu: grandParent ? menu.menuName : parent ? menu.menuName : "-",
          childMenu: "-",
        };
      })
      .filter(Boolean);
  }, [selectedMenus, visibleMenuData]);

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const payload = form3Ref.current.getValues();

    const body = {
      userId: payload.userId ?? urlUserId,
      roleId: payload.roleId ?? urlRoleId,
      menuIds: Array.from(selectedMenus),
      canRead: payload.read === "1",
      canWrite: payload.write === "1",
      canDelete: payload.delete === "1",
      tenantId: user?.userData?.user?.tenantId,
      entityId: user?.userData?.user?.selectedEntityId,
      createdBy: user?.userData?.user?.id,
      isDelete: false,
      isActive:
        payload.active === true || payload.active === "true"
          ? true
          : Boolean(payload.active) ?? true,
    };

    try {
      await assignMenusToUser(body).unwrap();
      router.push("/dashboard/userMenuRoleMapping");
    } catch (error) {
      console.error("Failed to save:", error);
    }
  };

  // ── Render tree item ───────────────────────────────────────────────────────
  const renderMenuItem = (menu, level = 0) => {
    const hasChildren = menu.children?.length > 0;
    const isExpanded = expandedMenus.has(menu.menuId);
    const isSelected = selectedMenus.has(menu.menuId);

    const childIds = getAllChildMenuIds(menu.menuId);
    const someChildSelected =
      hasChildren && childIds.some((id) => selectedMenus.has(id));
    const allChildSelected =
      hasChildren && childIds.every((id) => selectedMenus.has(id));
    const isIndeterminate = someChildSelected && !allChildSelected;

    return (
      <div key={menu.menuId}>
        <div
          className={`flex items-center py-2.5 pe-3 hover:bg-gray-50 cursor-pointer transition-colors group ${
            isSelected ? "bg-red-50/60" : ""
          }`}
          style={{ paddingInlineStart: `${level * 20 + 12}px` }}
          onClick={() => toggleMenu(menu.menuId)}
        >
          <span className="me-2.5 shrink-0">
            {isIndeterminate ? (
              <span className="h-4 w-4 flex items-center justify-center rounded border-2 border-red-400 bg-red-50">
                <span className="block h-0.5 w-2 bg-red-500 rounded" />
              </span>
            ) : (
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => {}}
                className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded cursor-pointer accent-red-600"
              />
            )}
          </span>

          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(menu.menuId);
              }}
              className="me-1.5 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
              )}
            </button>
          ) : (
            <span className="w-5 me-1.5 shrink-0" />
          )}

          <span
            className={`text-sm select-none ${
              isSelected ? "text-red-600 font-medium" : "text-gray-700"
            }`}
          >
            {menu.menuName}
          </span>

          {hasChildren && (
            <span className="ms-2 text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-400 group-hover:bg-gray-200 transition-colors">
              {menu.children.length}
            </span>
          )}
        </div>
        {hasChildren && isExpanded && (
          <div>
            {menu.children.map((child) => renderMenuItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="p-4 md:p-6 bg-white min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center mb-5">
        <Link
          href="/dashboard/userMenuRoleMapping"
          className="group flex items-center gap-2 duration-300 hover:text-red-600 text-gray-600"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>

      <h1 className="text-2xl font-bold mb-6">
        {t("userMenuRoleMapping.create.heading")}
      </h1>

      {/* Info banner: existing menus pre-selected in create mode */}
      {!isEditMode && derivedValues && (
        <div className="mb-5 flex flex-wrap gap-4 bg-blue-50 border border-blue-200 rounded-lg px-5 py-3.5 text-sm text-blue-700">
          <span>
            <Trans
              t={t}
              i18nKey="userMenuRoleMapping.create.existingFound"
              values={{ n: derivedValues.menuIds.length }}
              components={{ strong: <strong /> }}
            />
          </span>
        </div>
      )}

      {/* Loading indicator */}
      {isAccessFetching && (
        <div className="mb-4 text-sm text-gray-500 animate-pulse">
          {t("userMenuRoleMapping.create.loadingAccess")}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
        {/* ── Left Panel ──────────────────────────────────────────────── */}
        <div className="border border-gray-300 rounded-s-lg bg-white overflow-hidden flex flex-col">
          <div className="bg-[#3d4a5c] text-white px-6 py-4">
            <h2 className="text-lg font-semibold">
              {isEditMode
                ? t("userMenuRoleMapping.create.updateTitle")
                : t("userMenuRoleMapping.create.createTitle")}
            </h2>
          </div>

          <div className="p-6 flex flex-col flex-1">
            {/* Form fields */}
            <div className="mb-6">
              {frozenInitialValues !== null && (
                <FormMaster
                  key={isEditMode ? "form-stable" : `form-${formKey}`}
                  ref={form3Ref}
                  fields={patientForm}
                  initialValues={currentFormValues ?? frozenInitialValues}
                  title=""
                  hideActions={true}
                />
              )}
            </div>

            {/* Menu Tree */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">
                  {isEditMode
                    ? t("userMenuRoleMapping.tree.assignedMenus")
                    : t("userMenuRoleMapping.tree.selectMenus")}
                  {hasSelections && (
                    <span className="ms-2 text-xs font-normal text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                      {t("userMenuRoleMapping.tree.selectedCount", {
                        n: selectedMenus.size,
                      })}
                    </span>
                  )}
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    disabled={selectedMenus.size === visibleMenuIds.length}
                    className="flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <SquareCheck className="h-3.5 w-3.5" />
                    {t("userMenuRoleMapping.tree.selectAll")}
                  </button>

                  {hasSelections && (
                    <button
                      type="button"
                      onClick={handleUnselectAll}
                      className="flex items-center gap-1.5 text-xs font-medium text-red-500 hover:text-red-700 transition-colors"
                    >
                      <Square className="h-3.5 w-3.5" />
                      {t("userMenuRoleMapping.tree.unselectAll")}
                    </button>
                  )}
                </div>
              </div>

              <div className="border border-gray-300 rounded-md max-h-87.5 overflow-y-auto bg-white divide-y divide-gray-50">
                {/* Edit mode: wait for access data before rendering tree */}
                {isEditMode && isAccessLoading ? (
                  <div className="py-10 text-center text-sm text-gray-400 animate-pulse">
                    {t("userMenuRoleMapping.tree.loadingAssigned")}
                  </div>
                ) : menuHierarchy.length > 0 ? (
                  menuHierarchy.map((menu) => renderMenuItem(menu))
                ) : (
                  <div className="py-10 text-center text-sm text-gray-400">
                    {isEditMode
                      ? t("userMenuRoleMapping.tree.noneAssigned")
                      : t("userMenuRoleMapping.tree.noMenus")}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-center mt-auto pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/dashboard/userMenuRoleMapping")}
                className="px-8 border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="button"
                className="px-8 bg-red-600 hover:bg-red-700 text-white"
                onClick={handleTab3Submit}
                disabled={isLoading}
              >
                {isLoading
                  ? t("common.saving")
                  : isEditMode
                  ? t("userMenuRoleMapping.create.updateButton")
                  : t("common.save")}
              </Button>
            </div>
          </div>
        </div>

        {/* ── Right Panel ─────────────────────────────────────────────── */}
        <div className="border border-s-0 border-gray-300 rounded-e-lg bg-white overflow-hidden flex flex-col">
          <div className="bg-red-600 text-white px-6 py-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {t("userMenuRoleMapping.view.title")}
            </h2>
            {tableData.length > 0 && (
              <span className="text-sm font-normal bg-white/20 px-2.5 py-0.5 rounded-full">
                {t("userMenuRoleMapping.view.items", {
                  count: tableData.length,
                })}
              </span>
            )}
          </div>

          <div className="flex-1 p-0">
            {tableData.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-20 text-gray-400 gap-2">
                <svg
                  className="w-10 h-10 text-gray-200"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 6h16M4 10h16M4 14h10M4 18h6"
                  />
                </svg>
                <p className="text-base font-medium">
                  {t("userMenuRoleMapping.view.emptyTitle")}
                </p>
                <p className="text-sm">
                  {t("userMenuRoleMapping.view.emptyHint")}
                </p>
              </div>
            ) : (
              <DataTable
                columns={tableColumns}
                data={tableData}
                height="550px"
                notfound={t("userMenuRoleMapping.view.emptyTitle")}
                cardShow={false}
                showSearchAndFilter={false}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserMenuRoleMappingCreatePage;
