import { useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { opdWorkflowApi } from "@/features/api/opdWorkflowApi";
import Swal from "sweetalert2";
import DataTable from "@/components/reuseableComponents/DataTable";
import {
  useGetProceduresByVisitQuery,
  useAddOPDProcedureMutation,
  useCompleteOPDProcedureMutation,
  useGetConsentsByVisitQuery,
  useAddOPDConsentMutation,
  useGetDocumentsByVisitQuery,
  useUploadOPDDocumentMutation,
} from "@/features/api/opdMasterApi";
import {
  useStartOPDProcedureMutation,
  useCancelOPDProcedureMutation,
  useOverrideOPDProcedureClearanceMutation,
} from "@/features/api/opdProcedureWorkflowApi";
import { useGetDiagnosisMasterQuery } from "@/features/api/diagnosisApi";
import { buildCreatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import CompleteProcedureDialog from "./components/Completeproceduredialog";
import type { CompleteProcedurePayload } from "./components/Completeproceduredialog";
import AddProcedureDialog from "./components/AddProcedureDialog";
import type { AddProcedurePayload } from "./components/AddProcedureDialog";
import {
  ProcedureStatusBadge,
  ProcedureRowActions,
  isMajorProcedure,
  normalizeStatus,
} from "./components/ProcedureStatusBadge";
import {
  ProcedureItemsUsedAction,
  ProcedureBillingSummary,
} from "./components/ProcedureItemsUsed";
import { useProcedureList } from "@/hooks/useAsyncOptions/useProcedureList";
import Select from "@/components/ui/Select";
import useCanBill from "@/components/billing/useCanBill";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";
import AttachmentsDialog from "./components/AttachmentsDialog";

const asList = (response: any) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

const ATTACHMENT_CATEGORY = "Procedure";

const fmtDate = (value?: string | null, lang = "en") => {
  if (!value) return "-";
  const iso = String(value).slice(0, 10);
  const d = new Date(`${iso}T00:00:00`);
  return isNaN(d.getTime())
    ? "-"
    : d.toLocaleDateString(dateLocale(lang), {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

export default function ProceduresTab({ opVisitId, patientId }) {
  const t: any = useT("opd");
  const { lang } = useLocaleFormat();
  const currentUser = getCurrentUser();

  // Enum values (sent to / received from the API) stay English; only the label is translated.
  const enumLabel = (group: string, value: any) =>
    value ? t(`${group}.${keySlug(value)}`, { defaultValue: value }) : value;
  const procedureList = useProcedureList();

  const { data: proceduresResponse, refetch: refetchProcedures } =
    useGetProceduresByVisitQuery(opVisitId, { skip: !opVisitId });
  const procedures = useMemo(
    () => asList(proceduresResponse),
    [proceduresResponse]
  );

  const { data: consentsResponse, refetch: refetchConsents } =
    useGetConsentsByVisitQuery(opVisitId, { skip: !opVisitId });
  const consents = useMemo(() => asList(consentsResponse), [consentsResponse]);

  const { data: diagnosesResponse } = useGetDiagnosisMasterQuery(undefined);
  const diagnosisOptions = useMemo(
    () => asList(diagnosesResponse),
    [diagnosesResponse]
  );
  const diagnosisById = useMemo(() => {
    const map: Record<string, any> = {};
    diagnosisOptions.forEach((d: any) => {
      if (d?.id) map[String(d.id)] = d;
    });
    return map;
  }, [diagnosisOptions]);

  const { data: documentsResponse, refetch: refetchDocuments } =
    useGetDocumentsByVisitQuery(opVisitId, { skip: !opVisitId });
  const documents = useMemo(
    () => asList(documentsResponse),
    [documentsResponse]
  );
  const attachmentsFor = (procedureRowId: string) =>
    documents.filter(
      (d: any) =>
        d?.category === ATTACHMENT_CATEGORY && d?.tags === procedureRowId
    );

  const [addProcedure, { isLoading: adding }] = useAddOPDProcedureMutation();
  const dispatch = useDispatch();
  const [completeProcedure, { isLoading: completing }] =
    useCompleteOPDProcedureMutation();
  const [startProcedure, { isLoading: starting }] = useStartOPDProcedureMutation();
  const [overrideClearance, { isLoading: overriding }] = useOverrideOPDProcedureClearanceMutation();
  const canOverrideHold = useCanBill();
  const [cancelProcedure, { isLoading: cancelling }] = useCancelOPDProcedureMutation();
  const [addConsent] = useAddOPDConsentMutation();
  const [uploadDocument, { isLoading: uploading }] = useUploadOPDDocumentMutation();

  const [completeRow, setCompleteRow] = useState<any>(null);
  const closeCompleteDialog = () => setCompleteRow(null);

  const [addMaster, setAddMaster] = useState<any>(null);
  const [procedureMasters, setProcedureMasters] = useState<any[]>([]);
  const closeAddDialog = () => setAddMaster(null);

  const [attachmentRow, setAttachmentRow] = useState<any>(null);
  const closeAttachments = () => setAttachmentRow(null);

  const masterById = useMemo(() => {
    const map: Record<string, any> = {};

    procedureMasters.forEach((m: any) => {
      if (m?.id) {
        map[String(m.id)] = m;
      }
    });

    return map;
  }, [procedureMasters]);

  const hasSignedConsent = (procedureId: string) =>
    consents.some(
      (c: any) =>
        String(c?.procedureId) === String(procedureId) && c?.isConsented
    );

  const handleAddProcedure = (master: any) => {
    setProcedureMasters((prev) => {
      const exists = prev.some((item) => String(item.id) === String(master.id));

      return exists ? prev : [...prev, master];
    });

    setAddMaster(master);
  };

  const submitAdd = async (form: AddProcedurePayload) => {
    if (!addMaster) return;
    try {
      const payload = buildCreatePayload({
        opVisitId,
        procedureId: addMaster.id,
        // No explicit status: the backend decides from the master
        // (Minor -> Ordered, Major -> Requested to the OT/Endoscopy station).
        indication: form.indication,
        diagnosisId: form.diagnosisId,
        laterality: form.laterality,
      });
      await addProcedure(payload).unwrap();
      await refetchProcedures();
      handleApiSuccess(
        isMajorProcedure(addMaster)
          ? t("procTab.toast.requested", {
              name: addMaster.name,
              station: t(
                `procWorkflow.station.${keySlug(addMaster.stationType)}`,
                {
                  defaultValue: addMaster.stationType,
                }
              ),
            })
          : t("procTab.toast.added", { name: addMaster.name })
      );
      closeAddDialog();
    } catch (error) {
      handleApiError(error, t("procTab.toast.addFailed"));
    }
  };

  const captureConsent = async (procedureId: string, procedureName: string) => {
    let drawing = false;
    let hasSignature = false;
    let ctx: CanvasRenderingContext2D | null = null;

    const { value: formValues } = await Swal.fire({
      title: t("procTab.consent.title"),
      width: 480,
      html: `
        <p style="text-align:start;font-size:13px;color:#555;margin-bottom:10px;">
          ${t("procTab.consent.body", { name: `<bdi>${procedureName}</bdi>` })}
        </p>
        <label style="display:flex;align-items:center;gap:8px;text-align:start;font-size:14px;">
          <input type="checkbox" id="consent-checkbox" />
          ${t("procTab.consent.patientConsented")}
        </label>
        <textarea id="consent-witness-notes" class="swal2-textarea" placeholder="${t(
          "procTab.consent.notesPlaceholder"
        )}" style="height:60px;"></textarea>
        <input id="consent-witness-name" class="swal2-input" placeholder="${t(
          "procTab.consent.witnessPlaceholder"
        )}" />
        <label style="display:block;text-align:start;font-size:13px;color:#555;margin:8px 0 4px;">${t(
          "procTab.consent.signature"
        )}</label>
        <canvas id="consent-signature-pad" width="420" height="120" style="border:1px solid #cbd5e1;border-radius:6px;touch-action:none;cursor:crosshair;background:#fff;"></canvas>
        <div style="text-align:end;margin-top:4px;">
          <button type="button" id="consent-signature-clear" class="swal2-styled" style="background:#94a3b8;font-size:12px;padding:4px 10px;">${t(
            "procTab.consent.clear"
          )}</button>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: t("procTab.consent.save"),
      cancelButtonText: t("common.cancel"),
      confirmButtonColor: "#446986",
      didOpen: () => {
        const canvas = document.getElementById(
          "consent-signature-pad"
        ) as HTMLCanvasElement;
        ctx = canvas?.getContext("2d") ?? null;
        if (!canvas || !ctx) return;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.strokeStyle = "#1e293b";

        const pos = (e: MouseEvent | Touch) => {
          const rect = canvas.getBoundingClientRect();
          return { x: e.clientX - rect.left, y: e.clientY - rect.top };
        };
        const start = (e: MouseEvent) => {
          drawing = true;
          const { x, y } = pos(e);
          ctx!.beginPath();
          ctx!.moveTo(x, y);
        };
        const move = (e: MouseEvent) => {
          if (!drawing) return;
          const { x, y } = pos(e);
          ctx!.lineTo(x, y);
          ctx!.stroke();
          hasSignature = true;
        };
        const end = () => {
          drawing = false;
        };
        canvas.addEventListener("mousedown", start);
        canvas.addEventListener("mousemove", move);
        window.addEventListener("mouseup", end);

        document
          .getElementById("consent-signature-clear")
          ?.addEventListener("click", () => {
            ctx!.clearRect(0, 0, canvas.width, canvas.height);
            hasSignature = false;
          });
      },
      preConfirm: () => {
        const consented = (
          document.getElementById("consent-checkbox") as HTMLInputElement
        )?.checked;
        if (!consented) {
          Swal.showValidationMessage(t("procTab.consent.mustConsent"));
          return false;
        }
        return {
          notes:
            (
              document.getElementById(
                "consent-witness-notes"
              ) as HTMLTextAreaElement
            )?.value || "",
          witnessName:
            (
              document.getElementById(
                "consent-witness-name"
              ) as HTMLInputElement
            )?.value || "",
          hasSignature,
        };
      },
    });
    if (!formValues) return false;

    try {
      let signaturePath: string | null = null;
      if (formValues.hasSignature) {
        const canvas = document.getElementById(
          "consent-signature-pad"
        ) as HTMLCanvasElement | null;
        const blob: Blob | null = canvas
          ? await new Promise((resolve) =>
              canvas.toBlob((b) => resolve(b), "image/png")
            )
          : null;
        if (blob) {
          const formData = new FormData();
          formData.append("file", blob, `consent-signature-${Date.now()}.png`);
          formData.append("opVisitId", opVisitId || "");
          if (patientId) formData.append("patientId", patientId);
          formData.append("documentType", "Consent Signature");
          formData.append("category", "Consent");
          formData.append("tags", procedureId);
          formData.append("uploadedBy", currentUser?.id || "");
          formData.append("tenantId", currentUser?.tenantId || "");
          formData.append(
            "entityId",
            currentUser?.selectedEntityId || currentUser?.entityId || ""
          );
          const uploadResult: any = await uploadDocument(formData).unwrap();
          signaturePath =
            uploadResult?.data?.filePath || uploadResult?.filePath || null;
        }
      }

      await addConsent(
        buildCreatePayload({
          opVisitId,
          procedureId,
          consentType: "Procedure",
          consentText: formValues.notes || `Consent for ${procedureName}`,
          isConsented: true,
          consentedAt: new Date().toISOString(),
          witnessedBy: currentUser?.id,
          witnessName: formValues.witnessName || null,
          signaturePath,
        })
      ).unwrap();
      await refetchConsents();
      return true;
    } catch (error) {
      handleApiError(error, t("procTab.toast.consentFailed"));
      return false;
    }
  };

  // Minor procedures only: Ordered -> InProgress.
  const handleExecute = async (row: any) => {
    try {
      await startProcedure({
        id: row.id,
        performedBy: currentUser?.id,
      }).unwrap();
      await refetchProcedures();
      handleApiSuccess(t("procTab.toast.started", { name: row.procedureName }));
    } catch (error) {
      handleApiError(error, t("procTab.toast.startFailed"));
    }
  };

  // Billing roles only: lift the pre-service payment hold with a mandatory, audited reason.
  const handleOverrideHold = async (row: any) => {
    const { value: reason } = await Swal.fire({
      title: t("procBilling.doctor.overridePrompt.title"),
      text: t("procBilling.doctor.overridePrompt.body", { name: row.procedureName }),
      input: "textarea",
      inputPlaceholder: t("procBilling.doctor.overridePrompt.placeholder"),
      showCancelButton: true,
      confirmButtonText: t("procBilling.doctor.overridePrompt.confirm"),
      cancelButtonText: t("procBilling.doctor.overridePrompt.keep"),
      confirmButtonColor: "#446986",
      inputValidator: (value) =>
        value && value.trim().length >= 5
          ? undefined
          : t("procBilling.doctor.overridePrompt.reasonRequired"),
    });
    if (!reason) return;
    try {
      await overrideClearance({ id: row.id, reason: reason.trim() }).unwrap();
      await refetchProcedures();
      handleApiSuccess(t("procBilling.doctor.overridePrompt.done", { name: row.procedureName }));
    } catch (error) {
      handleApiError(error, t("procBilling.doctor.overridePrompt.failed"));
    }
  };

  // Major procedures: withdraw a request that the station has not accepted yet.
  const handleCancelRequest = async (row: any) => {
    const { value: reason } = await Swal.fire({
      title: t("procTab.cancelPrompt.title"),
      text: t("procTab.cancelPrompt.body", { name: row.procedureName }),
      input: "textarea",
      inputPlaceholder: t("procTab.cancelPrompt.placeholder"),
      showCancelButton: true,
      confirmButtonText: t("procTab.cancelPrompt.confirm"),
      cancelButtonText: t("procTab.cancelPrompt.keep"),
      confirmButtonColor: "#446986",
      inputValidator: (value) =>
        value && value.trim()
          ? undefined
          : t("procTab.cancelPrompt.reasonRequired"),
    });
    if (!reason) return;
    try {
      await cancelProcedure({ id: row.id, reason: reason.trim() }).unwrap();
      await refetchProcedures();
      handleApiSuccess(t("procTab.toast.requestCancelled"));
    } catch (error) {
      handleApiError(error, t("procTab.toast.cancelFailed"));
    }
  };

  const handleComplete = async (row: any) => {
    const master = masterById[String(row.procedureId)];
    const needsTimeOut = !!master?.requiresConsent;
    if (needsTimeOut && !hasSignedConsent(row.id)) {
      const consented = await captureConsent(row.id, row.procedureName);
      if (!consented) return;
    }
    setCompleteRow(row);
  };

  // Called by CompleteProcedureDialog once its own validation passes;
  // it hands back a payload already shaped for the API.
  const submitComplete = async (payload: CompleteProcedurePayload) => {
    if (!completeRow) return;
    try {
      await completeProcedure({
        id: completeRow.id,
        performedBy: currentUser?.id,
        ...payload,
      }).unwrap();
      await refetchProcedures();
      // Completing a procedure captures a charge server-side; refresh the billing
      // panels (separate API slice, so tags don't cross automatically).
      dispatch(opdWorkflowApi.util.invalidateTags(["ClinicalCharge"]));
      handleApiSuccess(t("procTab.toast.completed"));
      closeCompleteDialog();
    } catch (error) {
      handleApiError(error, t("procTab.toast.completeFailed"));
    }
  };

  const uploadAttachment = async (file: File): Promise<boolean> => {
    if (!attachmentRow) return false;
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("opVisitId", opVisitId || "");
      if (patientId) formData.append("patientId", patientId);
      formData.append("documentType", "Procedure Attachment");
      formData.append("category", ATTACHMENT_CATEGORY);
      formData.append("tags", attachmentRow.id);
      formData.append("uploadedBy", currentUser?.id || "");
      formData.append("tenantId", currentUser?.tenantId || "");
      formData.append(
        "entityId",
        currentUser?.selectedEntityId || currentUser?.entityId || ""
      );
      await uploadDocument(formData).unwrap();
      await refetchDocuments();
      handleApiSuccess(t("procTab.toast.attachmentUploaded"));
      return true;
    } catch (error) {
      handleApiError(error, t("procTab.toast.attachmentFailed"));
      return false;
    }
  };

  // const handleAttachments = async (row: any) => {
  //   const existing = attachmentsFor(row.id);
  //   const listHtml = existing.length
  //     ? existing
  //         .map(
  //           (d: any) =>
  //             `<li style="margin-bottom:4px;"><a href="${d.filePath}" target="_blank" rel="noopener" style="color:#2563eb;text-decoration:underline;">${d.documentName}</a></li>`
  //         )
  //         .join("")
  //     : `<li style="color:#94a3b8;">${t("procTab.attachments.empty")}</li>`;

  //   const { value: file } = await Swal.fire({
  //     title: t("procTab.attachments.title", { name: row.procedureName }),
  //     html: `
  //       <ul style="text-align:start;font-size:13px;padding-inline-start:18px;margin-bottom:12px;">${listHtml}</ul>
  //       <input id="proc-attachment-file" style="
  //         padding: 10px;
  //         margin-top: 12px;
  //         border: 1px solid #cbd5e1;
  //         border-radius: 6px;
  //         width: 100%;
  //         box-sizing: border-box;
  //         font-size: 13px;
  //     " type="file" accept="image/*,.pdf" class="swal2-file" />
  //     `,
  //     focusConfirm: false,
  //     showCancelButton: true,
  //     confirmButtonText: t("procTab.attachments.upload"),
  //     cancelButtonText: t("common.cancel"),
  //     confirmButtonColor: "#446986",
  //     preConfirm: () => {
  //       const input = document.getElementById(
  //         "proc-attachment-file"
  //       ) as HTMLInputElement;
  //       return input?.files?.[0] || null;
  //     },
  //   });
  //   if (!file) return;

  //   try {
  //     const formData = new FormData();
  //     formData.append("file", file);
  //     formData.append("opVisitId", opVisitId || "");
  //     if (patientId) formData.append("patientId", patientId);
  //     formData.append("documentType", "Procedure Attachment");
  //     formData.append("category", ATTACHMENT_CATEGORY);
  //     formData.append("tags", row.id);
  //     formData.append("uploadedBy", currentUser?.id || "");
  //     formData.append("tenantId", currentUser?.tenantId || "");
  //     formData.append("entityId", currentUser?.selectedEntityId || "");
  //     await uploadDocument(formData).unwrap();
  //     await refetchDocuments();
  //     handleApiSuccess(t("procTab.toast.attachmentUploaded"));
  //   } catch (error) {
  //     handleApiError(error, t("procTab.toast.attachmentFailed"));
  //   }
  // };

  const handleViewNote = (row: any) => {
    const master = masterById[String(row.procedureId)];
    const needsTimeOut = !!master?.requiresConsent;
    const diagnosis = row.diagnosisId
      ? diagnosisById[String(row.diagnosisId)]
      : null;
    const attachments = attachmentsFor(row.id);

    const yn = (v: any) => (v ? t("common.yes") : t("common.no"));
    const line = (label: string, value: any) =>
      `<div style="display:flex;justify-content:space-between;gap:12px;padding:3px 0;border-bottom:1px solid #f1f5f9;"><span style="color:#64748b;">${label}</span><span style="font-weight:500;text-align:end;">${
        value ?? "-"
      }</span></div>`;

    Swal.fire({
      title: row.procedureName,
      width: 480,
      html: `
        <div style="text-align:start;font-size:13px;max-height:60vh;overflow-y:auto;">
          ${line(
            t("procTab.note.status"),
            t(`procWorkflow.status.${keySlug(normalizeStatus(row.status))}`, {
              defaultValue: row.status,
            })
          )}
          ${line(
            t("procTab.note.laterality"),
            enumLabel("procTab.laterality", row.laterality)
          )}
          ${line(t("procTab.note.indication"), row.indication)}
          ${line(
            t("procTab.note.diagnosis"),
            diagnosis
              ? `${diagnosis.icdCode || diagnosis.diagnosisCode || ""} ${
                  diagnosis.name || diagnosis.diagnosisName || ""
                }`.trim()
              : "-"
          )}
          ${
            needsTimeOut
              ? `
            ${line(
              t("procTab.note.allergiesChecked"),
              yn(row.allergiesChecked)
            )}
            ${line(t("procTab.note.vitalsReviewed"), yn(row.vitalsReviewed))}
            ${line(
              t("procTab.note.fitnessConfirmed"),
              yn(row.fitnessConfirmed)
            )}
            ${line(
              t("procTab.note.anticoagulantUse"),
              row.anticoagulantUse
                ? row.anticoagulantDetails || t("common.yes")
                : t("common.no")
            )}
            ${line(
              t("procTab.note.pregnancyStatus"),
              enumLabel("completeProc.pregnancy", row.pregnancyStatus)
            )}
            ${line(
              t("procTab.note.timeOut"),
              row.timeOutCompleted
                ? t("procTab.note.confirmed")
                : t("procTab.note.pending")
            )}
          `
              : ""
          }
          ${line(
            t("procTab.note.anesthesia"),
            row.anesthesiaType
              ? `${enumLabel("completeProc.anesthesia", row.anesthesiaType)}${
                  row.anesthesiaDetails ? " — " + row.anesthesiaDetails : ""
                }`
              : "-"
          )}
          ${line(t("procTab.note.technique"), row.notes)}
          ${line(
            t("procTab.note.specimen"),
            row.specimenSent
              ? row.specimenDetails || t("procTab.note.sent")
              : t("common.no")
          )}
          ${line(t("procTab.note.complications"), row.complications)}
          ${
            row.anesthesiaType === "Sedation"
              ? `
            ${line(
              t("procTab.note.recoveryVitalsStable"),
              yn(row.postProcVitalsStable)
            )}
            ${line(t("procTab.note.recoveryPainScore"), row.postProcPainScore)}
            ${line(
              t("procTab.note.recoveryStatus"),
              enumLabel("completeProc.recovery", row.postProcRecoveryStatus)
            )}
            ${line(
              t("procTab.note.patientCondition"),
              row.postProcPatientCondition
            )}
          `
              : ""
          }
          ${line(t("procTab.note.woundCare"), row.woundCareAdvice)}
          ${line(
            t("procTab.note.activityRestrictions"),
            row.activityRestrictions
          )}
          ${line(t("procTab.note.medicationAdvice"), row.medicationAdvice)}
          ${line(
            t("procTab.note.followUpDate"),
            `<bdi>${fmtDate(row.followUpDate, lang)}</bdi>`
          )}
          ${line(t("procTab.note.performedBy"), row.performedByName)}
          <p style="margin:10px 0 4px;font-weight:600;color:#78716c;">${t(
            "procTab.note.attachments"
          )}</p>
          ${
            attachments.length
              ? attachments
                  .map(
                    (d: any) =>
                      `<div><a href="${d.filePath}" target="_blank" rel="noopener" style="color:#2563eb;text-decoration:underline;">${d.documentName}</a></div>`
                  )
                  .join("")
              : `<span style="color:#94a3b8;">${t("common.none")}</span>`
          }
        </div>
      `,
      confirmButtonText: t("common.close"),
      confirmButtonColor: "#446986",
    });
  };

  const columns = [
    {
      header: t("procTab.columns.procedure"),
      accessor: "procedureName",
      sortable: true,
    },
    {
      header: t("procTab.columns.laterality"),
      accessor: "laterality",
      render: (row: any) =>
        enumLabel("procTab.laterality", row.laterality) || "-",
    },
    {
      header: t("procTab.columns.diagnosis"),
      accessor: "diagnosisId",
      render: (row: any) => {
        const diagnosis = row.diagnosisId
          ? diagnosisById[String(row.diagnosisId)]
          : null;
        const label = diagnosis
          ? diagnosis.name || diagnosis.diagnosisName || "-"
          : "-";
        return (
          <span className="text-xs" title={label}>
            {label}
          </span>
        );
      },
    },
    {
      header: t("procTab.columns.consent"),
      accessor: "consent",
      render: (row: any) => {
        const master = masterById[String(row.procedureId)];
        if (!master?.requiresConsent)
          return (
            <span className="text-xs text-slate-400">
              {t("procTab.consent.notRequired")}
            </span>
          );
        return hasSignedConsent(row.id) ? (
          <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 border border-green-200">
            {t("procTab.consent.signed")}
          </span>
        ) : (
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 border border-amber-200">
            {t("procTab.consent.pending")}
          </span>
        );
      },
    },
    {
      header: t("procTab.columns.status"),
      accessor: "status",
      render: (row: any) => <ProcedureStatusBadge row={row} />,
    },
    { header: t("procTab.columns.performedBy"), accessor: "performedByName" },
    {
      header: t("procTab.columns.attachments"),
      accessor: "attachments",
      render: (row: any) => {
        const count = attachmentsFor(row.id).length;
        return (
          <button
            type="button"
            // onClick={() => handleAttachments(row)}
            onClick={() => setAttachmentRow(row)}
            className="text-xs text-blue-600 hover:underline"
          >
            {count > 0
              ? t("procTab.attachments.fileCount", { count })
              : t("common.add")}
          </button>
        );
      },
    },
    {
      header: t("procTab.columns.action"),
      accessor: "action",
      render: (row: any) => (
        <div className="flex flex-col items-start">
          <ProcedureRowActions
            row={row}
            busy={starting || cancelling || overriding}
            onExecute={handleExecute}
            onComplete={handleComplete}
            onCancelRequest={handleCancelRequest}
            onViewNote={handleViewNote}
            canOverrideHold={canOverrideHold}
            onOverrideHold={handleOverrideHold}
          />
          <ProcedureItemsUsedAction row={row} patientId={patientId} />
        </div>
      ),
    },
  ];

  const tableData = procedures.map((p: any) => ({
    id: p.id,
    procedureId: p.procedureId,
    procedureName: p.procedureName,
    performedByName: p.performedByName || "-",
    status: p.status,
    procedureClass: p.procedureClass,
    stationType: p.stationType,
    stationCaseId: p.stationCaseId,
    chargeStatus: p.chargeStatus,
    chargeAmount: p.chargeAmount,
    chargePriceMissing: p.chargePriceMissing,
    clearanceState: p.clearanceState,
    clearanceOverrideReason: p.clearanceOverrideReason,
    requestedAt: p.requestedAt,
    complications: p.complications,
    indication: p.indication,
    laterality: p.laterality,
    anesthesiaType: p.anesthesiaType,
    anesthesiaDetails: p.anesthesiaDetails,
    notes: p.notes,
    timeOutCompleted: p.timeOutCompleted,
    specimenSent: p.specimenSent,
    specimenDetails: p.specimenDetails,
    diagnosisId: p.diagnosisId,
    allergiesChecked: p.allergiesChecked,
    anticoagulantUse: p.anticoagulantUse,
    anticoagulantDetails: p.anticoagulantDetails,
    pregnancyStatus: p.pregnancyStatus,
    fitnessConfirmed: p.fitnessConfirmed,
    vitalsReviewed: p.vitalsReviewed,
    woundCareAdvice: p.woundCareAdvice,
    activityRestrictions: p.activityRestrictions,
    medicationAdvice: p.medicationAdvice,
    followUpDate: p.followUpDate,
    postProcVitalsStable: p.postProcVitalsStable,
    postProcPainScore: p.postProcPainScore,
    postProcRecoveryStatus: p.postProcRecoveryStatus,
    postProcPatientCondition: p.postProcPatientCondition,
  }));

  return (
    <div className="w-full space-y-3 px-4 mb-2">
      {/* Add Procedure */}
      <div className="space-y-6">
        {/* Section Heading */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {t("procTab.title")}
          </h2>

          <p className="mt-1 text-sm text-gray-500">{t("procTab.subtitle")}</p>
        </div>

        {/* Procedure Selection */}
        <div className="space-y-2">
          <Select
            loadOptions={procedureList}
            getOptionLabel={(option) =>
              option?.name
                ? `${option?.code ? `${option.code} - ` : ""}${option.name}`
                : ""
            }
            getOptionValue={(option) => option?.id}
            value=""
            onChange={(selectedValue, raw) => {
              if (!raw) return;

              handleAddProcedure(raw);
            }}
            placeholder={t("procTab.searchPlaceholder")}
            searchPlaceholder={t("procTab.searchInputPlaceholder")}
            disabled={adding}
          />
        </div>
      </div>

      <div className="mt-2 pt-2 border-t border-gray-100">
        <DataTable
          columns={columns}
          data={tableData}
          height="22rem"
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </div>

      <ProcedureBillingSummary patientId={patientId} opVisitId={opVisitId} />

      {/* Complete Procedure dialog — extracted into its own component */}
      <CompleteProcedureDialog
        open={!!completeRow}
        procedureName={completeRow?.procedureName}
        needsTimeOut={
          !!masterById[String(completeRow?.procedureId)]?.requiresConsent
        }
        isSubmitting={completing}
        onClose={closeCompleteDialog}
        onSubmit={submitComplete}
      />

      <AddProcedureDialog
        open={!!addMaster}
        procedureName={addMaster?.name}
        master={addMaster}
        diagnosisOptions={diagnosisOptions}
        isSubmitting={adding}
        onClose={closeAddDialog}
        onSubmit={submitAdd}
      />

      <AttachmentsDialog
        open={!!attachmentRow}
        procedureName={attachmentRow?.procedureName}
        attachments={attachmentRow ? attachmentsFor(attachmentRow.id) : []}
        isUploading={uploading}
        onClose={closeAttachments}
        onUpload={uploadAttachment}
      />
    </div>
  );
}
