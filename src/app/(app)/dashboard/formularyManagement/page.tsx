"use client";

import { useState } from "react";
import Swal from "sweetalert2";
import { Button } from "@/components/ui/button";
import { useGetMedicineMasterQuery } from "@/features/api/medicineApi";
import {
  useGetPendingFormularyReviewsQuery,
  useRequestFormularyChangeMutation,
  useApproveFormularyChangeMutation,
  useRejectFormularyChangeMutation,
  useGetSubstitutionsByEntityQuery,
  useAddSubstitutionMutation,
  useDeleteSubstitutionMutation,
} from "@/features/api/formularyApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { RequestFormularyChangeDialog } from "./components/RequestFormularyChangeDialog";

const FORMULARY_STATUS_STYLES: Record<string, string> = {
  Formulary: "bg-green-50 text-green-700 border-green-200",
  Restricted: "bg-amber-50 text-amber-700 border-amber-200",
  NonFormulary: "bg-red-50 text-red-700 border-red-200",
};

const asList = (response: any) =>
  Array.isArray(response) ? response : response?.data ?? [];

export default function FormularyManagementPage() {
  const t: any = useT("clinical");
  // Status values stay English (stored / sent to the API); only the displayed label is translated.
  const statusLabel = (value: string) =>
    t(`formularyManagement.status.${keySlug(value)}`, { defaultValue: value });
  const currentUser = getCurrentUser();
  const entityId = currentUser?.selectedEntityId;
  const tenantId = currentUser?.tenantId;

  const { data: medicinesResponse, refetch: refetchMedicines } =
    useGetMedicineMasterQuery({ pageSize: 200 });
  const { data: pendingResponse, refetch: refetchPending } =
    useGetPendingFormularyReviewsQuery(entityId, { skip: !entityId });
  const { data: substitutionsResponse, refetch: refetchSubstitutions } =
    useGetSubstitutionsByEntityQuery(entityId, { skip: !entityId });

  const [requestChange] = useRequestFormularyChangeMutation();
  const [approveChange] = useApproveFormularyChangeMutation();
  const [rejectChange] = useRejectFormularyChangeMutation();
  const [addSubstitution] = useAddSubstitutionMutation();
  const [deleteSubstitution] = useDeleteSubstitutionMutation();

  const medicines = asList(medicinesResponse);
  const pending = asList(pendingResponse);
  const substitutions = asList(substitutionsResponse);

  const [originalMedId, setOriginalMedId] = useState("");
  const [substituteMedId, setSubstituteMedId] = useState("");
  const [subType, setSubType] = useState("Formulary");

  const [changeTarget, setChangeTarget] = useState<any>(null);

  // const handleRequestChange = async (medicine: any) => {
  //   const { value: formValues } = await Swal.fire({
  //     title: t("formularyManagement.requestDialog.title", { name: medicine.name }),
  //     html: `
  //       <p style="text-align:start;font-size:13px;color:#555;margin-bottom:10px;">
  //         ${t("formularyManagement.requestDialog.currentStatus", {
  //           status: statusLabel(medicine.formularyStatus || "Formulary"),
  //         })}
  //       </p>
  //       <select id="req-status" class="swal2-select" style="display:block;width:100%;">
  //         <option value="Formulary">${statusLabel("Formulary")}</option>
  //         <option value="Restricted">${statusLabel("Restricted")}</option>
  //         <option value="NonFormulary">${statusLabel("NonFormulary")}</option>
  //       </select>
  //       <input id="req-specialty" class="swal2-input" placeholder="${t("formularyManagement.requestDialog.specialtyPlaceholder")}" />
  //       <textarea id="req-reason" class="swal2-textarea" placeholder="${t("formularyManagement.requestDialog.reasonPlaceholder")}"></textarea>
  //     `,
  //     focusConfirm: false,
  //     showCancelButton: true,
  //     confirmButtonText: t("formularyManagement.requestDialog.submit"),
  //     cancelButtonText: t("common.cancel"),
  //     confirmButtonColor: "#446986",
  //     preConfirm: () => {
  //       const status = (document.getElementById("req-status") as HTMLSelectElement)?.value;
  //       const specialty = (document.getElementById("req-specialty") as HTMLInputElement)?.value;
  //       const reason = (document.getElementById("req-reason") as HTMLTextAreaElement)?.value;
  //       if (!reason?.trim()) {
  //         Swal.showValidationMessage(t("formularyManagement.requestDialog.reasonRequired"));
  //         return false;
  //       }
  //       return { status, specialty, reason };
  //     },
  //   });
  //   if (!formValues) return;

  //   try {
  //     await requestChange({
  //       tenantId,
  //       entityId,
  //       medicineId: medicine.id,
  //       requestedFormularyStatus: formValues.status,
  //       requestedRestrictedToSpecialty:
  //         formValues.status === "Restricted" ? formValues.specialty : null,
  //       reason: formValues.reason,
  //       requestedBy: currentUser?.id,
  //     }).unwrap();
  //     await refetchPending();
  //     handleApiSuccess(t("formularyManagement.messages.requested"));
  //   } catch (error) {
  //     handleApiError(
  //       error,
  //       t("formularyManagement.messages.requestFailed"),
  //       t("formularyManagement.messages.requestFailed")
  //     );
  //   }
  // };

  const submitChangeRequest = async (values: FormularyChangeValues) => {
    if (!changeTarget) return;
    try {
      await requestChange({
        tenantId,
        entityId,
        medicineId: changeTarget.id,
        requestedFormularyStatus: values.status,
        requestedRestrictedToSpecialty:
          values.status === "Restricted" ? values.specialty || null : null,
        reason: values.reason,
        requestedBy: currentUser?.id,
      }).unwrap();
      setChangeTarget(null); // close only on success
      refetchPending();
      handleApiSuccess(t("formularyManagement.messages.requested"));
    } catch (error) {
      handleApiError(
        error,
        t("formularyManagement.messages.requestFailed"),
        t("formularyManagement.messages.requestFailed")
      );
    }
  };

  const handleReview = async (review: any, decision: "approve" | "reject") => {
    const { value: comments } = await Swal.fire({
      title:
        decision === "approve"
          ? t("formularyManagement.reviewDialog.approveTitle")
          : t("formularyManagement.reviewDialog.rejectTitle"),
      input: "textarea",
      inputLabel: t("formularyManagement.reviewDialog.comments"),
      showCancelButton: true,
      confirmButtonText:
        decision === "approve"
          ? t("formularyManagement.actions.approve")
          : t("formularyManagement.actions.reject"),
      cancelButtonText: t("common.cancel"),
      confirmButtonColor: decision === "approve" ? "#16a34a" : "#dc2626",
    });
    if (comments === undefined) return; // cancelled

    try {
      const action = decision === "approve" ? approveChange : rejectChange;
      await action({
        id: review.id,
        reviewedBy: currentUser?.id,
        comments: comments || null,
      }).unwrap();
      await Promise.all([refetchPending(), refetchMedicines()]);
      handleApiSuccess(
        decision === "approve"
          ? t("formularyManagement.messages.approved")
          : t("formularyManagement.messages.rejected")
      );
    } catch (error) {
      handleApiError(
        error,
        t("formularyManagement.messages.reviewFailed"),
        t("formularyManagement.messages.reviewFailed")
      );
    }
  };

  const handleAddSubstitution = async () => {
    if (!originalMedId || !substituteMedId) {
      handleApiError(t("formularyManagement.messages.selectBoth"));
      return;
    }
    if (originalMedId === substituteMedId) {
      handleApiError(t("formularyManagement.messages.sameMedicine"));
      return;
    }
    try {
      await addSubstitution({
        originalMedicineId: originalMedId,
        substituteMedicineId: substituteMedId,
        substitutionType: subType,
        tenantId,
        entityId,
        isActive: true,
        isDelete: false,
      }).unwrap();
      await refetchSubstitutions();
      setOriginalMedId("");
      setSubstituteMedId("");
      handleApiSuccess(t("formularyManagement.messages.ruleAdded"));
    } catch (error) {
      handleApiError(
        error,
        t("formularyManagement.messages.ruleAddFailed"),
        t("formularyManagement.messages.ruleAddFailed")
      );
    }
  };

  const handleDeleteSubstitution = async (id: string) => {
    try {
      await deleteSubstitution(id).unwrap();
      await refetchSubstitutions();
      handleApiSuccess(t("formularyManagement.messages.ruleRemoved"));
    } catch (error) {
      handleApiError(
        error,
        t("formularyManagement.messages.ruleRemoveFailed"),
        t("formularyManagement.messages.ruleRemoveFailed")
      );
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full space-y-6">
      <h1 className="text-xl md:text-2xl text-primary font-bold">
        {t("formularyManagement.title")}
      </h1>

      {/* Pending Reviews */}
      <div className="bg-white border border-gray-200 rounded-md p-5">
        <h2 className="font-semibold text-slate-800 mb-1">
          {t("formularyManagement.pending.title")}
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          {t("formularyManagement.pending.subtitle")}
        </p>
        {pending.length === 0 ? (
          <p className="text-sm text-slate-400">
            {t("formularyManagement.pending.empty")}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="p-3 text-start font-medium">
                    {t("formularyManagement.pending.columns.medicine")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("formularyManagement.pending.columns.change")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("formularyManagement.pending.columns.reason")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("formularyManagement.pending.columns.requestedBy")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("formularyManagement.pending.columns.actions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {pending.map((r: any) => (
                  <tr key={r.id} className="border-t border-slate-50">
                    <td className="p-3 font-medium text-slate-700">
                      {r.medicineName}
                    </td>
                    <td className="p-3 text-slate-600">
                      {r.currentFormularyStatus
                        ? statusLabel(r.currentFormularyStatus)
                        : "—"}{" "}
                      <span className="inline-block rtl:rotate-180">→</span>{" "}
                      {r.requestedFormularyStatus
                        ? statusLabel(r.requestedFormularyStatus)
                        : ""}
                    </td>
                    <td className="p-3 text-slate-600 max-w-xs truncate">
                      {r.reason}
                    </td>
                    <td className="p-3 text-slate-500 text-xs">
                      {r.requestedByName || "—"}
                    </td>
                    <td className="p-3 flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => handleReview(r, "approve")}
                      >
                        {t("formularyManagement.actions.approve")}
                      </Button>
                      <Button
                        variant="dangerOutline"
                        onClick={() => handleReview(r, "reject")}
                      >
                        {t("formularyManagement.actions.reject")}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Medicine Formulary List */}
      <div className="bg-white border border-gray-200 rounded-md p-5">
        <h2 className="font-semibold text-slate-800 mb-1">
          {t("formularyManagement.medicines.title")}
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          {t("formularyManagement.medicines.subtitle")}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="p-3 text-start font-medium">
                  {t("formularyManagement.medicines.columns.medicine")}
                </th>
                <th className="p-3 text-start font-medium">
                  {t("formularyManagement.medicines.columns.therapeuticClass")}
                </th>
                <th className="p-3 text-start font-medium">
                  {t("formularyManagement.medicines.columns.status")}
                </th>
                <th className="p-3 text-start font-medium">
                  {t("formularyManagement.medicines.columns.restrictedTo")}
                </th>
                <th className="p-3 text-start font-medium">
                  {t("formularyManagement.medicines.columns.action")}
                </th>
              </tr>
            </thead>
            <tbody>
              {medicines.map((m: any) => (
                <tr key={m.id} className="border-t border-slate-50">
                  <td className="p-3 font-medium text-slate-700">
                    {m.name} <bdi>{m.strength}</bdi>
                  </td>
                  <td className="p-3 text-slate-600">
                    {m.therapeuticClass || "—"}
                  </td>
                  <td className="p-3">
                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                        FORMULARY_STATUS_STYLES[m.formularyStatus] ||
                        "bg-slate-50 text-slate-600 border-slate-200"
                      }`}
                    >
                      {statusLabel(m.formularyStatus || "Formulary")}
                    </span>
                  </td>
                  <td className="p-3 text-slate-600">
                    {m.restrictedToSpecialty || "—"}
                  </td>
                  <td className="p-3">
                    <Button
                      variant="outline"
                      // onClick={() => handleRequestChange(m)}
                      onClick={() => setChangeTarget(m)}
                    >
                      {t("formularyManagement.medicines.requestChange")}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Substitution Rules */}
      <div className="bg-white border border-gray-200 rounded-md p-5">
        <h2 className="font-semibold text-slate-800 mb-1">
          {t("formularyManagement.substitutions.title")}
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          {t("formularyManagement.substitutions.subtitle")}
        </p>

        <div className="grid gap-3 sm:grid-cols-5 mb-4">
          <select
            value={originalMedId}
            onChange={(e) => setOriginalMedId(e.target.value)}
            className="h-10 rounded-lg border border-slate-200 px-3 text-sm sm:col-span-2"
          >
            <option value="">
              {t("formularyManagement.substitutions.originalPlaceholder")}
            </option>
            {medicines.map((m: any) => (
              <option key={m.id} value={m.id}>
                {m.name} {m.strength}
              </option>
            ))}
          </select>
          <select
            value={substituteMedId}
            onChange={(e) => setSubstituteMedId(e.target.value)}
            className="h-10 rounded-lg border border-slate-200 px-3 text-sm sm:col-span-2"
          >
            <option value="">
              {t("formularyManagement.substitutions.substitutePlaceholder")}
            </option>
            {medicines.map((m: any) => (
              <option key={m.id} value={m.id}>
                {m.name} {m.strength}
              </option>
            ))}
          </select>
          <Button onClick={handleAddSubstitution}>
            {t("formularyManagement.substitutions.addRule")}
          </Button>
        </div>

        {substitutions.length === 0 ? (
          <p className="text-sm text-slate-400">
            {t("formularyManagement.substitutions.empty")}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="p-3 text-start font-medium">
                    {t("formularyManagement.substitutions.columns.original")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("formularyManagement.substitutions.columns.substitute")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("formularyManagement.substitutions.columns.type")}
                  </th>
                  <th className="p-3 text-start font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {substitutions.map((s: any) => (
                  <tr key={s.id} className="border-t border-slate-50">
                    <td className="p-3 text-slate-700">
                      {s.originalMedicineName}
                    </td>
                    <td className="p-3 text-slate-700">
                      {s.substituteMedicineName}
                    </td>
                    <td className="p-3 text-slate-500 text-xs">
                      {s.substitutionType
                        ? statusLabel(s.substitutionType)
                        : ""}
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => handleDeleteSubstitution(s.id)}
                        className="text-red-500 text-xs hover:underline"
                      >
                        {t("common.remove")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <RequestFormularyChangeDialog
        medicine={changeTarget}
        onClose={() => setChangeTarget(null)}
        onSubmit={submitChangeRequest}
      />
    </div>
  );
}
