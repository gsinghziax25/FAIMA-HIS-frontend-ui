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
import {
  useAssignMenusToRoleMutation,
  useGetMenusQuery,
  useGetRoleMenuAccessByRoleIdQuery,
} from "@/features/api/authApi";
import { getStoredUser } from "@/utils/jwt";
import { ChevronRight, ChevronDown, SquareCheck, Square } from "lucide-react";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRoleList } from "@/hooks/useRoleList";
import { useT } from "@/lib/i18n/useT";

const MenuRoleMappingCreatePage = () => {
  const t = useT("access");
  const user = getStoredUser();
  const [createCustomUserRole, { isLoading }] = useAssignMenusToRoleMutation();
  const router = useRouter();
  const form3Ref = useRef(null);
  const searchParams = useSearchParams();
  const roleId = searchParams.get("roleId");

  const isEditMode = Boolean(roleId);

  const { data: menuReocrd } = useGetMenusQuery({ pageSize: 1, pageNumber: 1 });
  const totalRecords = menuReocrd?.totalRecords;
  const { data: menus } = useGetMenusQuery(
    { pageSize: totalRecords, pageNumber: 1 },
    { skip: !totalRecords }
  );
  const { data: roleMenuMapping } = useGetRoleMenuAccessByRoleIdQuery(
    { id: roleId },
    { skip: !roleId }
  );

  const activeRoleFilter = useCallback(
    (role) => role.isActive === true && role.isDelete === false,
    []
  );
  const loadRoleOptions = useRoleList(activeRoleFilter);

  const [selectedMenus, setSelectedMenus] = useState(new Set());
  const [expandedMenus, setExpandedMenus] = useState(new Set());

  // ─── Frozen initial form values — set ONCE, never changes ─────────────────
  const [frozenInitialValues, setFrozenInitialValues] = useState(null);
  const mappingData = useMemo(() => {
    if (!roleMenuMapping || !Array.isArray(roleMenuMapping)) return null;
    return roleMenuMapping[0] || null;
  }, [roleMenuMapping]);

  const menuItems = useMemo(() => {
    const data = Array.isArray(menus) ? menus : menus?.data ?? [];
    return data.map((menu) => ({
      ...menu,
      menuId: menu.menuId ?? menu.id,
      parentMenuId: menu.parentMenuId ?? null,
    }));
  }, [menus]);

  const activeMenuIds = useMemo(
    () => menuItems.filter((menu) => menu.isActive).map((menu) => menu.menuId),
    [menuItems]
  );

  const isMenuActive = useCallback(
    (menuId) => menuItems.find((m) => m.menuId === menuId)?.isActive === true,
    [menuItems]
  );

  // ─── Set frozen values exactly once ───────────────────────────────────────
  useEffect(() => {
    if (frozenInitialValues !== null) return; // already set, never overwrite

    if (!isEditMode) {
      // Create mode — set immediately with boolean defaults

      setFrozenInitialValues({
        roleId: null,
        read: true,
        write: true,
        delete: true,
        active: true,
      });
      return;
    }

    // Edit mode — wait for mappingData
    if (!mappingData) return;

    // Use first permission's flags directly — all share same canRead/canWrite/canDelete
    const firstPerm = mappingData.permissions?.[0] || {};
    setFrozenInitialValues({
      roleId: mappingData.roleId,
      read: firstPerm.canRead ?? true,
      write: firstPerm.canWrite ?? true,
      delete: firstPerm.canDelete ?? true,
      active: true,
    });
  }, [frozenInitialValues, isEditMode, mappingData]);

  // ─── Menu hierarchy builder ────────────────────────────────────────────────
  const buildMenuHierarchy = () => {
    if (!menuItems.length) return [];
    const menuMap = new Map();
    const rootMenus = [];
    menuItems.forEach((menu) =>
      menuMap.set(menu.menuId, { ...menu, children: [] })
    );
    menuItems.forEach((menu) => {
      const item = menuMap.get(menu.menuId);
      if (menu.parentMenuId && menuMap.has(menu.parentMenuId)) {
        menuMap.get(menu.parentMenuId).children.push(item);
      } else {
        rootMenus.push(item);
      }
    });
    return rootMenus;
  };

  const menuHierarchy = buildMenuHierarchy();

  const allMenuIds = useMemo(
    () => menuItems.map((m) => m.menuId).filter(Boolean),
    [menuItems]
  );

  // ─── Parent / child helpers ────────────────────────────────────────────────
  const getAllParentMenuIds = useCallback(
    (menuId) => {
      const parents = [];
      let current = menuItems.find((m) => m.menuId === menuId);
      // while (current?.parentMenuId) {
      //   parents.push(current.parentMenuId);
      //   current = menuItems.find((m) => m.menuId === current.parentMenuId);
      // }
      while (current?.parentMenuId) {
        const parent = menuItems.find((m) => m.menuId === current.parentMenuId);

        if (parent?.isActive) {
          parents.push(parent.menuId);
        }

        current = parent;
      }
      return parents;
    },
    [menuItems]
  );

  const getAllChildMenuIds = useCallback(
    (menuId) => {
      const children = [];
      // const collect = (parentId) => {
      //   menuItems
      //     .filter((m) => m.parentMenuId === parentId)
      //     .forEach((child) => {
      //       children.push(child.menuId);
      //       collect(child.menuId);
      //     });
      // };
      const collect = (parentId) => {
        menuItems
          .filter((m) => m.parentMenuId === parentId && m.isActive)
          .forEach((child) => {
            children.push(child.menuId);
            collect(child.menuId);
          });
      };
      collect(menuId);
      return children;
    },
    [menuItems]
  );

  // const handleSelectAll = () => setSelectedMenus(new Set(allMenuIds));
  const handleSelectAll = () => {
    setSelectedMenus(new Set(activeMenuIds));
  };

  const handleUnselectAll = () => setSelectedMenus(new Set());
  const hasSelections = selectedMenus.size > 0;

  // const toggleMenu = (menuId) => {
  //   if (!isMenuActive(menuId)) return;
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
    if (!isMenuActive(menuId)) return;

    const childIds = getAllChildMenuIds(menuId); // active descendants only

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
        // all active descendants, and all active ancestors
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

  // ─── Edit mode hydration for tree ─────────────────────────────────────────
  useEffect(() => {
    if (!isEditMode || !mappingData || !menuItems.length) return;

    const menuIds = mappingData.permissions.map((p) => p.menuId);
    // setSelectedMenus(new Set(menuIds));
    setSelectedMenus(new Set(menuIds.filter((id) => isMenuActive(id))));

    const parentsToExpand = new Set();
    menuIds.forEach((menuId) => {
      getAllParentMenuIds(menuId).forEach((parentId) =>
        parentsToExpand.add(parentId)
      );
    });
    setExpandedMenus(parentsToExpand);
  }, [isEditMode, mappingData, menuItems, getAllParentMenuIds]);

  // ─── Table data ────────────────────────────────────────────────────────────
  const tableData = useMemo(() => {
    if (!menuItems.length) return [];

    return Array.from(selectedMenus)
      .map((menuId) => {
        const menu = menuItems.find((m) => m.menuId === menuId);
        if (!menu) return null;

        const parent = menu.parentMenuId
          ? menuItems.find((m) => m.menuId === menu.parentMenuId)
          : null;
        const grandParent = parent?.parentMenuId
          ? menuItems.find((m) => m.menuId === parent.parentMenuId)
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
  }, [selectedMenus, menuItems]);

  const tableColumns = useMemo(
    () => [
      {
        header: t("menuRoleMapping.view.columns.masterMenu"),
        accessor: "masterMenu",
        sortable: true,
      },
      {
        header: t("menuRoleMapping.view.columns.parentMenu"),
        accessor: "parentMenu",
        sortable: true,
      },
      {
        header: t("menuRoleMapping.view.columns.subMenu"),
        accessor: "subMenu",
        sortable: true,
      },
      {
        header: t("menuRoleMapping.view.columns.childMenu"),
        accessor: "childMenu",
        sortable: false,
      },
    ],
    [t]
  );

  // ─── Form fields ───────────────────────────────────────────────────────────
  const patientForm = useMemo(
    () => [
      {
        name: "roleId",
        label: t("menuRoleMapping.form.roleName"),
        type: isEditMode ? "select" : "asyncSelect",
        options:
          isEditMode && mappingData
            ? [{ label: mappingData.roleName, value: mappingData.roleId }]
            : undefined,
        loadOptions: isEditMode ? undefined : loadRoleOptions,
        getOptionValue: (role) => role.id,
        getOptionLabel: (role) => role.name,
        required: true,
        placeholder: t("common.select"),
        gridCols: 1,
        disabled: isEditMode,
      },
      {
        name: "read",
        label: t("menuRoleMapping.form.read"),
        type: "radio",
        options: [
          { label: t("common.yes"), value: true },
          { label: t("common.no"), value: false },
        ],
        gridCols: 1,
      },
      {
        name: "write",
        label: t("menuRoleMapping.form.write"),
        type: "radio",
        options: [
          { label: t("common.yes"), value: true },
          { label: t("common.no"), value: false },
        ],
        gridCols: 1,
      },
      {
        name: "delete",
        label: t("menuRoleMapping.form.delete"),
        type: "radio",
        options: [
          { label: t("common.yes"), value: true },
          { label: t("common.no"), value: false },
        ],
        gridCols: 1,
      },
      // {
      //   name: "active",
      //   label: "Active",
      //   type: "radio",
      //   options: [
      //     { label: "Active", value: true },
      //     { label: "Inactive", value: false },
      //   ],
      //   gridCols: 1,
      // },
    ],
    [isEditMode, loadRoleOptions, mappingData, t]
  );
  // ─── Submit ────────────────────────────────────────────────────────────────
  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    // FormMaster's getValues() via watch() returns live values.
    // restoreOriginalType in setValueAs converts "true"/"false" strings
    // back to actual booleans, so these will be real booleans.
    const payload = form3Ref.current.getValues();

    const body = {
      roleId: isEditMode ? mappingData.roleId : payload.roleId,
      // menuIds: Array.from(selectedMenus),
      menuIds: Array.from(selectedMenus).filter(isMenuActive),
      canRead: payload.read === true || payload.read === "true",
      canWrite: payload.write === true || payload.write === "true",
      canDelete: payload.delete === true || payload.delete === "true",
      tenantId: user?.userData?.user?.tenantId,
      entityId: user?.userData?.user?.entityId,
      createdBy: user?.userData?.user?.id || user?.id,
      isDelete: false,
      isActive: payload.active === true || payload.active === "true",
    };

    try {
      await createCustomUserRole(body).unwrap();
      router.push("/dashboard/menuRoleMapping");
    } catch (error) {
      console.error("Failed to save:", error);
      alert(t("menuRoleMapping.messages.saveFailed"));
    }
  };

  // ─── Render tree item ──────────────────────────────────────────────────────
  const renderMenuItem = (menu, level = 0) => {
    const isDisabled = !menu.isActive;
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
          className={`flex items-center py-2.5 pe-3 transition-colors group
          ${
            isDisabled
              ? "opacity-50 cursor-not-allowed bg-gray-50"
              : "cursor-pointer hover:bg-gray-50"
          }
          ${isSelected ? " bg-red-50/60" : ""}
          `}
          style={{ paddingInlineStart: `${level * 20 + 12}px` }}
          // onClick={() => toggleMenu(menu.menuId)}
          onClick={() => {
            if (!isDisabled) {
              toggleMenu(menu.menuId);
            }
          }}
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
                disabled={isDisabled}
                onChange={() => {}}
                className={`h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded cursor-pointer accent-red-600  ${
                  isDisabled
                    ? "cursor-not-allowed opacity-60"
                    : "cursor-pointer"
                }`}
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
            className={`
            text-sm select-none
            ${
              isDisabled
                ? "text-gray-400"
                : isSelected
                ? "text-red-600 font-medium"
                : "text-gray-700"
            }
            `}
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

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="p-4 md:p-6 bg-white min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center mb-5">
        <Link
          href="/dashboard/menuRoleMapping"
          className="group flex items-center gap-2 duration-300 hover:text-red-600 text-gray-600"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
        {/* ── Left Panel ────────────────────────────────────────────── */}
        <div className="border border-gray-300 rounded-s-lg bg-white overflow-hidden flex flex-col">
          <div className="bg-[#3d4a5c] text-white px-6 py-4">
            <h2 className="text-lg font-semibold">
              {isEditMode
                ? t("menuRoleMapping.create.updateTitle")
                : t("menuRoleMapping.create.createTitle")}
            </h2>
          </div>

          <div className="p-6 flex flex-col flex-1">
            <div className="mb-6">
              {frozenInitialValues !== null && (
                <FormMaster
                  key="form-stable"
                  ref={form3Ref}
                  fields={patientForm}
                  initialValues={frozenInitialValues}
                  title=""
                  hideActions={true}
                />
              )}
            </div>

            {/* Menu Tree */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">
                  {t("menuRoleMapping.tree.selectMenus")}
                  {hasSelections && (
                    <span className="ms-2 text-xs font-normal text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                      {t("menuRoleMapping.tree.selectedCount", {
                        n: selectedMenus.size,
                      })}
                    </span>
                  )}
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    // disabled={selectedMenus.size === allMenuIds.length}
                    disabled={activeMenuIds.every((id) =>
                      selectedMenus.has(id)
                    )}
                    className="flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <SquareCheck className="h-3.5 w-3.5" />
                    {t("menuRoleMapping.tree.selectAll")}
                  </button>

                  {hasSelections && (
                    <button
                      type="button"
                      onClick={handleUnselectAll}
                      className="flex items-center gap-1.5 text-xs font-medium text-red-500 hover:text-red-700 transition-colors"
                    >
                      <Square className="h-3.5 w-3.5" />
                      {t("menuRoleMapping.tree.unselectAll")}
                    </button>
                  )}
                </div>
              </div>

              <div className="border border-gray-300 rounded-md max-h-87.5 overflow-y-auto bg-white divide-y divide-gray-50">
                {menuHierarchy.length > 0 ? (
                  menuHierarchy.map((menu) => renderMenuItem(menu))
                ) : (
                  <div className="py-10 text-center text-sm text-gray-400">
                    {t("menuRoleMapping.tree.noMenus")}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-center mt-auto pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/dashboard/menuRoleMapping")}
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
                  ? t("menuRoleMapping.create.updateButton")
                  : t("common.save")}
              </Button>
            </div>
          </div>
        </div>

        {/* ── Right Panel ───────────────────────────────────────────── */}
        <div className="border border-s-0 border-gray-300 rounded-e-lg bg-white overflow-hidden flex flex-col">
          <div className="bg-red-600 text-white px-6 py-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {t("menuRoleMapping.view.title")}
            </h2>
            {tableData.length > 0 && (
              <span className="text-sm font-normal bg-white/20 px-2.5 py-0.5 rounded-full">
                {t("menuRoleMapping.view.items", { count: tableData.length })}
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
                  {t("menuRoleMapping.view.emptyTitle")}
                </p>
                <p className="text-sm">{t("menuRoleMapping.view.emptyHint")}</p>
              </div>
            ) : (
              <DataTable
                columns={tableColumns}
                data={tableData}
                height="550px"
                notfound={t("menuRoleMapping.view.emptyTitle")}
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

export default MenuRoleMappingCreatePage;
