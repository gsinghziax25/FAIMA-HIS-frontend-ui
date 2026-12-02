// "use client";

// import Swal from "sweetalert2";
// import { Button } from "@/components/ui/button";
// import { useDoctorsQuery } from "@/features/api/doctorApi";
// import { useGetProviderProfileByUserIdQuery } from "@/features/api/providerProfile";
// import { useCreateHandoffMutation } from "@/features/api/opdMasterApi";
// import { buildCreatePayload } from "@/utils/buildPayloadMeta";
// import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

// export default function HandoffButton({ opVisitId, doctorUserId }) {
//   const { data: profileResponse } = useGetProviderProfileByUserIdQuery(
//     doctorUserId,
//     { skip: !doctorUserId }
//   );
//   const profile = profileResponse?.data ?? profileResponse;
//   const fromProviderId =
//     profile?.providerMasterId ?? profile?.providerId ?? profile?.id;

//   const { data: doctorsResponse } = useDoctorsQuery(undefined);
//   const doctors = (doctorsResponse?.data ?? doctorsResponse ?? []).filter(
//     (d) => String(d?.id) !== String(fromProviderId)
//   );

//   const [createHandoff, { isLoading }] = useCreateHandoffMutation();

//   const handleHandoff = async () => {
//     if (!fromProviderId) {
//       handleApiError("Could not determine your provider profile");
//       return;
//     }
//     const options = doctors
//       .map(
//         (d) =>
//           `<option value="${d.id}">${d.providerName || d.name || "Unnamed"}</option>`
//       )
//       .join("");

//     const { value: formValues } = await Swal.fire({
//       title: "Hand Off Patient",
//       html: `
//         <select id="handoff-to" class="swal2-select" style="width:100%;">
//           <option value="">Select receiving doctor...</option>
//           ${options}
//         </select>
//         <textarea id="handoff-situation" class="swal2-textarea" placeholder="Situation — what's happening right now" style="height:60px;"></textarea>
//         <textarea id="handoff-background" class="swal2-textarea" placeholder="Background — relevant history/context" style="height:60px;"></textarea>
//         <textarea id="handoff-assessment" class="swal2-textarea" placeholder="Assessment — your clinical impression" style="height:60px;"></textarea>
//         <textarea id="handoff-recommendation" class="swal2-textarea" placeholder="Recommendation — what the next doctor should do" style="height:60px;"></textarea>
//       `,
//       focusConfirm: false,
//       showCancelButton: true,
//       confirmButtonText: "Send Handoff",
//       confirmButtonColor: "#446986",
//       preConfirm: () => {
//         const toProviderId = document.getElementById("handoff-to")?.value;
//         const situation = document.getElementById("handoff-situation")?.value;
//         if (!toProviderId) {
//           Swal.showValidationMessage("Please select a receiving doctor");
//           return false;
//         }
//         if (!situation?.trim()) {
//           Swal.showValidationMessage("Please describe the situation");
//           return false;
//         }
//         return {
//           toProviderId,
//           situation,
//           background: document.getElementById("handoff-background")?.value,
//           assessment: document.getElementById("handoff-assessment")?.value,
//           recommendation: document.getElementById("handoff-recommendation")
//             ?.value,
//         };
//       },
//     });
//     if (!formValues) return;

//     try {
//       await createHandoff(
//         buildCreatePayload({
//           opVisitId,
//           fromProviderId,
//           toProviderId: formValues.toProviderId,
//           situation: formValues.situation,
//           background: formValues.background,
//           assessment: formValues.assessment,
//           recommendation: formValues.recommendation,
//         })
//       ).unwrap();
//       handleApiSuccess({ en: "Handoff sent to the receiving doctor." });
//     } catch (error) {
//       handleApiError(error, "Failed to send handoff");
//     }
//   };

//   return (
//     <Button
//       type="button"
//       variant="outline"
//       onClick={handleHandoff}
//       disabled={isLoading}
//     >
//       Handoff
//     </Button>
//   );
// }

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
// import { Textarea } from "@/components/ui/textarea";
// import Select from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/Dialog";
import { useDoctorsQuery } from "@/features/api/doctorApi";
import { useGetProviderProfileByUserIdQuery } from "@/features/api/providerProfile";
import { useCreateHandoffMutation } from "@/features/api/opdMasterApi";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import Select from "@/components/ui/Select";
import { useT } from "@/lib/i18n/useT";
import Page from "../../../allAppointments/page";

const EMPTY_FORM = {
  toProviderId: "",
  situation: "",
  background: "",
  assessment: "",
  recommendation: "",
};

export default function HandoffButton({ opVisitId, doctorUserId }) {
  const t = useT("opd");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  const { data: profileResponse } = useGetProviderProfileByUserIdQuery(
    doctorUserId,
    { skip: !doctorUserId }
  );
  const profile = profileResponse?.data ?? profileResponse;
  const fromProviderId =
    profile?.providerMasterId ?? profile?.providerId ?? profile?.id;

  const { data: doctorsResponse } = useDoctorsQuery({Page : 1, PageSize: 1000});
  const doctors = (doctorsResponse?.data ?? doctorsResponse ?? []).filter(
    (d) => String(d?.id) !== String(fromProviderId)
  );
  const doctorOptions = doctors.map((d) => ({
    label: d.providerName || d.name || t("doctorCards.handoff.unnamed"),
    value: String(d.id),
  }));

  const [createHandoff, { isLoading }] = useCreateHandoffMutation();

  const updateField = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const resetAndClose = () => {
    setForm(EMPTY_FORM);
    setError("");
    setOpen(false);
  };

  const handleOpen = () => {
    if (!fromProviderId) {
      handleApiError(t("doctorCards.handoff.noProfile"));
      return;
    }
    setOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.toProviderId) {
      setError(t("doctorCards.handoff.validation.doctor"));
      return;
    }
    if (!form.situation.trim()) {
      setError(t("doctorCards.handoff.validation.situation"));
      return;
    }
    setError("");

    try {
      await createHandoff(
        buildCreatePayload({
          opVisitId,
          fromProviderId,
          toProviderId: form.toProviderId,
          situation: form.situation,
          background: form.background,
          assessment: form.assessment,
          recommendation: form.recommendation,
        })
      ).unwrap();
      handleApiSuccess(t("doctorCards.handoff.toast.sent"));
      resetAndClose();
    } catch (err) {
      handleApiError(
        err,
        t("doctorCards.handoff.toast.failed"),
        t("doctorCards.handoff.toast.failed")
      );
    }
  };

  return (
    <>
      <Button type="button" variant="outline" onClick={handleOpen}>
        {t("doctorCards.handoff.button")}
      </Button>

      <Dialog
        open={open}
        onOpenChange={(o) => (o ? setOpen(true) : resetAndClose())}
      >
        <DialogContent className="p-6 max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("doctorCards.handoff.title")}</DialogTitle>
            <DialogDescription>
              {t("doctorCards.handoff.description")}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <Select
              label={t("doctorCards.handoff.receivingDoctor")}
              required
              options={doctorOptions}
              value={form.toProviderId}
              onChange={(val) =>
                setForm((prev) => ({ ...prev, toProviderId: val }))
              }
              placeholder={t("doctorCards.handoff.doctorPlaceholder")}
              searchPlaceholder={t("doctorCards.handoff.searchDoctors")}
            />

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="handoff-situation"
                className="text-sm font-medium"
              >
                {t("doctorCards.handoff.situation")} <span className="text-red-500">*</span>
              </label>
              <textarea
                id="handoff-situation"
                placeholder={t("doctorCards.handoff.situationPlaceholder")}
                value={form.situation}
                onChange={updateField("situation")}
                rows={3}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-colors hover:border-gray-400 focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="handoff-background"
                className="text-sm font-medium"
              >
                {t("doctorCards.handoff.background")}
              </label>
              <textarea
                id="handoff-background"
                placeholder={t("doctorCards.handoff.backgroundPlaceholder")}
                value={form.background}
                onChange={updateField("background")}
                rows={3}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-colors hover:border-gray-400 focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="handoff-assessment"
                className="text-sm font-medium"
              >
                {t("doctorCards.handoff.assessment")}
              </label>
              <textarea
                id="handoff-assessment"
                placeholder={t("doctorCards.handoff.assessmentPlaceholder")}
                value={form.assessment}
                onChange={updateField("assessment")}
                rows={3}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-colors hover:border-gray-400 focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="handoff-recommendation"
                className="text-sm font-medium"
              >
                {t("doctorCards.handoff.recommendation")}
              </label>
              <textarea
                id="handoff-recommendation"
                placeholder={t("doctorCards.handoff.recommendationPlaceholder")}
                value={form.recommendation}
                onChange={updateField("recommendation")}
                rows={3}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-colors hover:border-gray-400 focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15"
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={resetAndClose}
              disabled={isLoading}
            >
              {t("common.cancel")}
            </Button>
            <Button onClick={handleSubmit} disabled={isLoading}>
              {isLoading
                ? t("doctorCards.handoff.sending")
                : t("doctorCards.handoff.send")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
