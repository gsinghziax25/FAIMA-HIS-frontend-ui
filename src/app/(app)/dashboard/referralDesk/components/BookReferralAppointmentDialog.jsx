"use client";

import { useEffect, useMemo, useState } from "react";
import ReferralSlotPicker from "@/components/referral/ReferralSlotPicker";
import { useBookReferralAppointmentMutation } from "@/features/api/opdWorkflowApi";
import { useGetAppointmentTypeMasterQuery } from "@/features/api/opdMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { getAuthContext } from "@/hooks/useAuth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/Dialog";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";

export default function BookReferralAppointmentDialog({
  open,
  onOpenChange,
  referral, // the row from ReferralDesk
  onBooked, // called after a successful booking (e.g. refetch)
}) {
  const t = useT("opd");
  const { userId } = getAuthContext();

  const [slot, setSlot] = useState({ date: null, slotTime: null });
  const [appointmentTypeId, setAppointmentTypeId] = useState("");

  const [bookReferralAppointment, { isLoading: booking }] = useBookReferralAppointmentMutation();
  const { data: appointmentTypesResponse } = useGetAppointmentTypeMasterQuery();

  const appointmentTypeOptions = useMemo(
    () =>
      (appointmentTypesResponse?.data ?? [])
        .filter((type) => type.isActive)
        .map((type) => ({ label: type.name, value: type.id })),
    [appointmentTypesResponse]
  );

  // Reset form each time a referral is opened
  useEffect(() => {
    if (!open || !referral) return;
    setSlot({ date: null, slotTime: null });
    setAppointmentTypeId("");
  }, [open, referral]);

  const handleConfirm = async () => {
    if (!appointmentTypeId) {
      handleApiError(t("referralDesk.dialog.typeRequired"));
      return;
    }
    if (!slot.date || !slot.slotTime) {
      handleApiError(t("referralDesk.dialog.dateSlotRequired"));
      return;
    }

    try {
      const result = await bookReferralAppointment({
        referralId: referral.referralId,
        appointmentDate: slot.date,
        appointmentTime: slot.slotTime,
        bookedBy: userId,
        appointmentTypeId,
      }).unwrap();

      const appointmentNo =
        result?.data?.appointmentNo ?? result?.appointmentNo ?? "";
      handleApiSuccess(
        appointmentNo
          ? t("referralDesk.dialog.bookedWithNo", { appointmentNo })
          : t("referralDesk.dialog.booked")
      );
      onOpenChange(false);
      onBooked?.();
    } catch (error) {
      handleApiError(
        error,
        t("referralDesk.dialog.bookFailed"),
        t("referralDesk.dialog.bookFailed")
      );
    }
  };

  if (!referral) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader className="bg-[#446986] px-6 py-4">
          <DialogTitle className="text-white">
            {t("referralDesk.dialog.title")}
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 pb-2 max-h-[75vh] overflow-y-auto">
          <p className="mb-4 text-sm text-slate-500">
            <bdi>{referral.patientName}</bdi>{" "}
            <span className="inline-block rtl:rotate-180">→</span>{" "}
            <bdi>
              {referral.referredToProviderName ||
                referral.specialty ||
                t("referralDesk.dialog.referredDoctor")}
            </bdi>
          </p>

          {/* No location field here — referral appointments always use the referred provider's own location. */}

          <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
            {t("referralDesk.dialog.appointmentType")}{" "}
            <span className="text-red-500">*</span>
          </label>
          <select
            value={appointmentTypeId}
            onChange={(e) => setAppointmentTypeId(e.target.value)}
            className="mb-4 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-slate-300 focus:bg-white"
          >
            <option value="">
              {t("referralDesk.dialog.appointmentTypePlaceholder")}
            </option>
            {appointmentTypeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <ReferralSlotPicker
            providerId={referral?.referredToProviderId}
            active={open}
            value={slot}
            onChange={setSlot}
          />
        </div>

        <DialogFooter className="px-6 pb-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleConfirm}
            disabled={
              booking || !slot.date || !slot.slotTime || !appointmentTypeId
            }
          >
            {booking
              ? t("referralDesk.dialog.booking")
              : t("referralDesk.dialog.submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}