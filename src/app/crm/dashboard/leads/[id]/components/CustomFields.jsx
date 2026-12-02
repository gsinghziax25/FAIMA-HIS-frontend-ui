"use client";

import React, { useState } from "react";
import {
    useCreateCustomFieldValueMutation,
    useCustomFieldsByEntityQuery,
    useCustomFieldValuesQuery,
} from "@/features/api/customFieldApi";
import { useAuth } from "@/hooks/useAuth";
import { LuPencil } from "react-icons/lu";
import { SlidersHorizontal } from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// ── fieldType → Tailwind badge classes ──────────────────────────
const typeBadgeClass = (type) => {
    const m = {
        text: "bg-blue-100 text-blue-700",
        number: "bg-purple-100 text-purple-700",
        date: "bg-emerald-100 text-emerald-700",
        boolean: "bg-amber-100 text-amber-700",
        select: "bg-pink-100 text-pink-700",
    };
    return m[type?.toLowerCase()] || "bg-gray-100 text-gray-500";
};

// ── shared class strings ─────────────────────────────────────────
const inputCls =
    "flex-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-gray-50 outline-none focus:border-[#446986] focus:ring-1 focus:ring-[#446986] transition-colors";

const primaryBtn =
    "bg-[#152B40] text-white text-sm font-semibold px-5 py-2 rounded-lg whitespace-nowrap hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed";

const outlineBtn =
    "bg-white text-gray-500 text-sm font-semibold px-5 py-2 rounded-lg border border-gray-200 whitespace-nowrap hover:bg-gray-50 transition-colors";

const iconBtn =
    "w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-[#152B40] transition-colors cursor-pointer";

const labelCls =
    "block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1";

const CustomFields = ({ leadId }) => {
    const t = useT("crm");
    const { user } = useAuth();
    const tenantId = user?.userData?.user?.tenantId;
    const entityId = user?.userData?.user?.selectedEntityId;
    const userId = user?.userData?.user?.id;

    // ── API queries
    const { data: cfValuesRes, isLoading: isValuesLoading } =
        useCustomFieldValuesQuery({ recordId: leadId, entityType: "Lead" });
    const { data: cfDefinitionsRes, isLoading: isDefsLoading } =
        useCustomFieldsByEntityQuery({ entityType: "Lead", tenantId, entityId });

    const [saveFieldValue, { isLoading: isSaving }] =
        useCreateCustomFieldValueMutation();

    const cfValues = cfValuesRes?.data || [];
    const cfDefinitions = cfDefinitionsRes?.data || [];

    // ── "Add new" form state
    const [newFieldId, setNewFieldId] = useState("");
    const [newFieldValue, setNewFieldValue] = useState("");

    // ── Inline edit state
    const [editingId, setEditingId] = useState(null);
    const [editingValue, setEditingValue] = useState("");

    // ── Derive the selected field definition
    // Falls back to cfValues metadata so fieldName/fieldLabel/fieldType
    // are never empty when the user picks from the "Existing Fields" optgroup.
    const selectedDef = (() => {
        if (!newFieldId) return null;
        const def = cfDefinitions.find((d) => d.id === newFieldId);
        if (def) return def;
        const fromValue = cfValues.find((v) => v.fieldId === newFieldId);
        if (fromValue)
            return {
                id: fromValue.fieldId,
                fieldName: fromValue.fieldName,
                fieldLabel: fromValue.fieldLabel,
                fieldType: fromValue.fieldType,
            };
        return null;
    })();

    // ── Create handler
    const handleCreate = async () => {
        if (!newFieldId || !newFieldValue.trim()) return;
        const now = new Date().toISOString();
        const payload = {
            fieldId: newFieldId,
            fieldName: selectedDef?.fieldName ?? "",
            fieldLabel: selectedDef?.fieldLabel ?? "",
            fieldType: selectedDef?.fieldType ?? "",
            recordId: leadId,
            entityType: "Lead",
            fieldValue: newFieldValue.trim(),
            createdOn: now,
            createdBy: userId,
        };
        await saveFieldValue(payload).unwrap().catch(console.error);
        setNewFieldId("");
        setNewFieldValue("");
    };

    // ── Update handler
    const handleUpdate = async (cfVal) => {
        if (!editingValue.trim()) return;
        const now = new Date().toISOString();
        const payload = {
            id: cfVal.id,
            fieldId: cfVal.fieldId,
            fieldName: cfVal.fieldName,
            fieldLabel: cfVal.fieldLabel,
            fieldType: cfVal.fieldType,
            recordId: leadId,
            entityType: "Lead",
            fieldValue: editingValue.trim(),
            modifiedOn: now,
            modifyBy: userId,
        };
        await saveFieldValue(payload).unwrap().catch(console.error);
        setEditingId(null);
        setEditingValue("");
    };

    const isLoading = isValuesLoading || isDefsLoading;

    // ── Fields not yet assigned – for "add" dropdown
    const assignedFieldIds = new Set(cfValues.map((v) => v.fieldId));
    const unassignedDefs = cfDefinitions.filter(
        (d) => !assignedFieldIds.has(d.id) && d.isActive
    );

    return (
        <div className="py-4">

            {/* Header */}
            <div className="flex items-center gap-2.5 mb-5">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500 shrink-0">
                    <SlidersHorizontal size={15} />
                </div>
                <h2 className="text-sm font-semibold text-gray-900 tracking-tight">
                    {t("leadsC.customFields.title")}
                </h2>
                {!isLoading && (
                    <span className="ms-auto text-[11px] font-medium text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">
                        {t("leadsC.customFields.fieldCount", { count: cfValues.length })}
                    </span>
                )}
            </div>

            {/* ── Existing Values List ── */}
            {isLoading ? (
                <div className="flex flex-col gap-3">
                    {[100, 140, 120].map((w, i) => (
                        <div key={i} className="flex flex-col gap-1.5">
                            <div className="h-2.5 w-16 rounded-full bg-gray-100 animate-pulse" />
                            <div className="h-4 rounded-md bg-gray-100 animate-pulse" style={{ width: w }} />
                        </div>
                    ))}
                </div>
            ) : cfValues.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-6 text-center">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-300">
                        <SlidersHorizontal size={18} />
                    </div>
                    <p className="text-xs text-gray-400">{t("leadsC.customFields.empty")}</p>
                </div>
            ) : (
                cfValues.map((cfVal) => (
                    <div key={cfVal.id}>
                        <div className="flex items-start justify-between gap-3 py-3.5">

                            {/* Left – label + value */}
                            <div className="flex-1 min-w-0">
                                <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                                    {cfVal.fieldLabel}
                                    {/* <span
                                        className={`ml-2 inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md ${typeBadgeClass(cfVal.fieldType)}`}
                                    >
                                        {cfVal.fieldType}
                                    </span> */}
                                </p>

                                {editingId === cfVal.id ? (
                                    <div className="flex gap-2 items-center">
                                        <input
                                            value={editingValue}
                                            onChange={(e) => setEditingValue(e.target.value)}
                                            className={inputCls}
                                        />
                                        <button
                                            onClick={() => handleUpdate(cfVal)}
                                            disabled={isSaving}
                                            className={primaryBtn}
                                        >
                                            {isSaving ? t("common.saving") : t("common.save")}
                                        </button>
                                        <button
                                            onClick={() => setEditingId(null)}
                                            className={outlineBtn}
                                        >
                                            {t("common.cancel")}
                                        </button>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-800 leading-relaxed">
                                        {cfVal.fieldValue || (
                                            <span className="text-gray-300">—</span>
                                        )}
                                    </p>
                                )}
                            </div>

                            {/* Right – edit icon */}
                            {editingId !== cfVal.id && (
                                <button
                                    title={t("common.edit")}
                                    onClick={() => {
                                        setEditingId(cfVal.id);
                                        setEditingValue(cfVal.fieldValue || "");
                                    }}
                                    className={iconBtn}
                                >
                                    <LuPencil size={14} />
                                </button>
                            )}
                        </div>
                        <hr className="border-gray-200" />
                    </div>
                ))
            )}

            {/* ── Add New Field Value ── */}
            <div className="mt-5">
                <p className="text-sm font-semibold text-gray-800 mb-3">
                    {t("leadsC.customFields.addTitle")}
                </p>

                <div className="flex flex-col gap-3">
                    {/* Field selector */}
                    <div>
                        <label className={labelCls}>{t("leadsC.customFields.selectField")}</label>
                        <select
                            value={newFieldId}
                            onChange={(e) => {
                                setNewFieldId(e.target.value);
                                setNewFieldValue("");
                            }}
                            className={inputCls}
                        >
                            <option value="">{t("leadsC.customFields.chooseField")}</option>
                            {cfValues.length > 0 && (
                                <optgroup label={t("leadsC.customFields.existingFields")}>
                                    {cfValues.map((cv) => (
                                        <option key={cv.fieldId} value={cv.fieldId}>
                                            {cv.fieldLabel}
                                        </option>
                                    ))}
                                </optgroup>
                            )}
                            {unassignedDefs.length > 0 && (
                                <optgroup label={t("leadsC.customFields.newFields")}>
                                    {unassignedDefs.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.fieldLabel}
                                        </option>
                                    ))}
                                </optgroup>
                            )}
                            {cfDefinitions.length === 0 && (
                                <option disabled>{t("leadsC.customFields.noneConfigured")}</option>
                            )}
                        </select>
                    </div>

                    {/* Value input – shown once a field is picked */}
                    {newFieldId && (
                        <div>
                            <label className={labelCls}>
                                {selectedDef?.fieldLabel || t("leadsC.customFields.value")}
                                {selectedDef && (
                                    <span
                                        className={`ms-2 inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md ${typeBadgeClass(selectedDef.fieldType)}`}
                                    >
                                        {t(`leadsC.customFields.type.${keySlug(selectedDef.fieldType)}`, { defaultValue: selectedDef.fieldType })}
                                    </span>
                                )}
                            </label>

                            <div className="flex gap-2 items-center">
                                <input
                                    type={
                                        selectedDef?.fieldType === "number"
                                            ? "number"
                                            : selectedDef?.fieldType === "date"
                                                ? "date"
                                                : "text"
                                    }
                                    value={newFieldValue}
                                    onChange={(e) => setNewFieldValue(e.target.value)}
                                    placeholder={t("leadsC.customFields.enterValue", { label: selectedDef?.fieldLabel || t("leadsC.customFields.valueLower") })}
                                    className={inputCls}
                                />
                                <button
                                    onClick={handleCreate}
                                    disabled={isSaving || !newFieldValue.trim()}
                                    className={primaryBtn}
                                >
                                    {isSaving ? t("common.saving") : t("common.save")}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CustomFields;

// import React, { useState } from "react";
// import {
//     useCreateCustomFieldValueMutation,
//     useCustomFieldsByEntityQuery,
//     useCustomFieldValuesQuery,
// } from "@/features/api/customFieldApi";
// import { useAuth } from "@/hooks/useAuth";
// import { LuPencil } from "react-icons/lu";
// import { SlidersHorizontal, Loader2 } from "lucide-react";

// // ── fieldType → Tailwind badge classes ──────────────────────────
// const typeBadgeClass = (type) => {
//     const m = {
//         text: "bg-blue-50 text-blue-600 border border-blue-100",
//         number: "bg-purple-50 text-purple-600 border border-purple-100",
//         date: "bg-emerald-50 text-emerald-600 border border-emerald-100",
//         boolean: "bg-amber-50 text-amber-600 border border-amber-100",
//         select: "bg-pink-50 text-pink-600 border border-pink-100",
//     };
//     return m[type?.toLowerCase()] || "bg-gray-100 text-gray-500 border border-gray-200";
// };

// const CustomFields = ({ leadId }) => {
//     const { user } = useAuth();
//     const tenantId = user?.userData?.user?.tenantId;
//     const entityId = user?.userData?.user?.selectedEntityId;
//     const userId = user?.userData?.user?.id;

//     // ── API queries
//     const { data: cfValuesRes, isLoading: isValuesLoading } =
//         useCustomFieldValuesQuery({ recordId: leadId, entityType: "Lead" });
//     const { data: cfDefinitionsRes, isLoading: isDefsLoading } =
//         useCustomFieldsByEntityQuery({ entityType: "Lead", tenantId, entityId });

//     const [saveFieldValue, { isLoading: isSaving }] =
//         useCreateCustomFieldValueMutation();

//     const cfValues = cfValuesRes?.data || [];
//     const cfDefinitions = cfDefinitionsRes?.data || [];

//     // ── "Add new" form state
//     const [newFieldId, setNewFieldId] = useState("");
//     const [newFieldValue, setNewFieldValue] = useState("");

//     // ── Inline edit state
//     const [editingId, setEditingId] = useState(null);
//     const [editingValue, setEditingValue] = useState("");

//     // ── Derive the selected field definition
//     const selectedDef = (() => {
//         if (!newFieldId) return null;
//         const def = cfDefinitions.find((d) => d.id === newFieldId);
//         if (def) return def;
//         const fromValue = cfValues.find((v) => v.fieldId === newFieldId);
//         if (fromValue)
//             return {
//                 id: fromValue.fieldId,
//                 fieldName: fromValue.fieldName,
//                 fieldLabel: fromValue.fieldLabel,
//                 fieldType: fromValue.fieldType,
//             };
//         return null;
//     })();

//     // ── Create handler
//     const handleCreate = async () => {
//         if (!newFieldId || !newFieldValue.trim()) return;
//         const now = new Date().toISOString();
//         const payload = {
//             fieldId: newFieldId,
//             fieldName: selectedDef?.fieldName ?? "",
//             fieldLabel: selectedDef?.fieldLabel ?? "",
//             fieldType: selectedDef?.fieldType ?? "",
//             recordId: leadId,
//             entityType: "Lead",
//             fieldValue: newFieldValue.trim(),
//             createdOn: now,
//             createdBy: userId,
//         };
//         await saveFieldValue(payload).unwrap().catch(console.error);
//         setNewFieldId("");
//         setNewFieldValue("");
//     };

//     // ── Update handler
//     const handleUpdate = async (cfVal) => {
//         if (!editingValue.trim()) return;
//         const now = new Date().toISOString();
//         const payload = {
//             id: cfVal.id,
//             fieldId: cfVal.fieldId,
//             fieldName: cfVal.fieldName,
//             fieldLabel: cfVal.fieldLabel,
//             fieldType: cfVal.fieldType,
//             recordId: leadId,
//             entityType: "Lead",
//             fieldValue: editingValue.trim(),
//             modifiedOn: now,
//             modifyBy: userId,
//         };
//         await saveFieldValue(payload).unwrap().catch(console.error);
//         setEditingId(null);
//         setEditingValue("");
//     };

//     const isLoading = isValuesLoading || isDefsLoading;

//     // ── Fields not yet assigned – for "add" dropdown
//     const assignedFieldIds = new Set(cfValues.map((v) => v.fieldId));
//     const unassignedDefs = cfDefinitions.filter(
//         (d) => !assignedFieldIds.has(d.id) && d.isActive
//     );

//     return (
//         <div className="bg-white border border-gray-200 rounded-xl p-6 max-w-sm shadow-sm">

//             {/* Header */}
//             <div className="flex items-center gap-2.5 mb-5">
//                 <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500 shrink-0">
//                     <SlidersHorizontal size={15} />
//                 </div>
//                 <h2 className="text-sm font-semibold text-gray-900 tracking-tight">
//                     Custom Fields
//                 </h2>
//                 {!isLoading && (
//                     <span className="ml-auto text-[11px] font-medium text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">
//                         {cfValues.length} fields
//                     </span>
//                 )}
//             </div>

//             <hr className="border-gray-100 mb-5" />

//             {/* ── Existing Values List ── */}
//             {isLoading ? (
//                 <div className="flex flex-col gap-3">
//                     {[100, 140, 120].map((w, i) => (
//                         <div key={i} className="flex flex-col gap-1.5">
//                             <div className="h-2.5 w-16 rounded-full bg-gray-100 animate-pulse" />
//                             <div className="h-4 rounded-md bg-gray-100 animate-pulse" style={{ width: w }} />
//                         </div>
//                     ))}
//                 </div>
//             ) : cfValues.length === 0 ? (
//                 <div className="flex flex-col items-center gap-2 py-6 text-center">
//                     <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-300">
//                         <SlidersHorizontal size={18} />
//                     </div>
//                     <p className="text-xs text-gray-400">No custom field values yet</p>
//                 </div>
//             ) : (
//                 <div className="flex flex-col divide-y divide-gray-100">
//                     {cfValues.map((cfVal) => (
//                         <div key={cfVal.id} className="py-3.5 first:pt-0 last:pb-0">
//                             {/* Label */}
//                             <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest mb-1.5">
//                                 {cfVal.fieldLabel}
//                             </p>

//                             {editingId === cfVal.id ? (
//                                 <div className="flex gap-2 items-center mt-1.5">
//                                     <input
//                                         value={editingValue}
//                                         onChange={(e) => setEditingValue(e.target.value)}
//                                         className="flex-1 min-w-0 border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-700 bg-gray-50 outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-300 transition-colors"
//                                     />
//                                     <button
//                                         onClick={() => handleUpdate(cfVal)}
//                                         disabled={isSaving}
//                                         className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-gray-900 rounded-lg transition-all hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
//                                     >
//                                         {isSaving ? (
//                                             <><Loader2 size={11} className="animate-spin" /> Saving</>
//                                         ) : "Save"}
//                                     </button>
//                                     <button
//                                         onClick={() => setEditingId(null)}
//                                         className="px-3 py-1.5 text-xs font-semibold text-gray-500 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
//                                     >
//                                         Cancel
//                                     </button>
//                                 </div>
//                             ) : (
//                                 <div className="flex items-center justify-between gap-3">
//                                     <p className="text-sm text-gray-800 leading-relaxed">
//                                         {cfVal.fieldValue || <span className="text-gray-300">—</span>}
//                                     </p>
//                                     <button
//                                         title="Edit"
//                                         onClick={() => {
//                                             setEditingId(cfVal.id);
//                                             setEditingValue(cfVal.fieldValue || "");
//                                         }}
//                                         className="w-7 h-7 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-400 hover:bg-gray-50 hover:text-gray-700 transition-colors shrink-0"
//                                     >
//                                         <LuPencil size={13} />
//                                     </button>
//                                 </div>
//                             )}
//                         </div>
//                     ))}
//                 </div>
//             )}

//             {/* ── Add New Field Value ── */}
//             <div className="mt-5 pt-5 border-t border-gray-100">
//                 <span className="block text-[11px] font-semibold text-gray-500 uppercase tracking-widest mb-3">
//                     Add Custom Field
//                 </span>

//                 <div className="flex flex-col gap-3">
//                     {/* Field selector */}
//                     <select
//                         value={newFieldId}
//                         onChange={(e) => {
//                             setNewFieldId(e.target.value);
//                             setNewFieldValue("");
//                         }}
//                         className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-gray-50 outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-300 transition-colors"
//                     >
//                         <option value="">Select a field…</option>
//                         {cfValues.length > 0 && (
//                             <optgroup label="Existing Fields">
//                                 {cfValues.map((cv) => (
//                                     <option key={cv.fieldId} value={cv.fieldId}>
//                                         {cv.fieldLabel}
//                                     </option>
//                                 ))}
//                             </optgroup>
//                         )}
//                         {unassignedDefs.length > 0 && (
//                             <optgroup label="New Fields">
//                                 {unassignedDefs.map((d) => (
//                                     <option key={d.id} value={d.id}>
//                                         {d.fieldLabel}
//                                     </option>
//                                 ))}
//                             </optgroup>
//                         )}
//                         {cfDefinitions.length === 0 && (
//                             <option disabled>No active custom fields configured</option>
//                         )}
//                     </select>

//                     {/* Value input – shown once a field is picked */}
//                     {newFieldId && (
//                         <div className="flex flex-col gap-1.5">
//                             <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest flex items-center gap-2">
//                                 {selectedDef?.fieldLabel || "Value"}
//                                 {selectedDef && (
//                                     <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${typeBadgeClass(selectedDef.fieldType)}`}>
//                                         {selectedDef.fieldType}
//                                     </span>
//                                 )}
//                             </span>
//                             <div className="flex gap-2 items-center">
//                                 <input
//                                     type={
//                                         selectedDef?.fieldType === "number"
//                                             ? "number"
//                                             : selectedDef?.fieldType === "date"
//                                                 ? "date"
//                                                 : "text"
//                                     }
//                                     value={newFieldValue}
//                                     onChange={(e) => setNewFieldValue(e.target.value)}
//                                     placeholder={`Enter ${selectedDef?.fieldLabel || "value"}…`}
//                                     className="flex-1 min-w-0 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-gray-50 outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-300 transition-colors"
//                                 />
//                                 <button
//                                     onClick={handleCreate}
//                                     disabled={isSaving || !newFieldValue.trim()}
//                                     className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-gray-900 rounded-lg shrink-0 transition-all hover:bg-gray-800 hover:-translate-y-px active:translate-y-0 disabled:opacity-40 disabled:cursor-not-allowed disabled:translate-y-0"
//                                 >
//                                     {isSaving ? (
//                                         <><Loader2 size={12} className="animate-spin" /> Saving</>
//                                     ) : "Save"}
//                                 </button>
//                             </div>
//                         </div>
//                     )}
//                 </div>
//             </div>

//         </div>
//     );
// };

// export default CustomFields;