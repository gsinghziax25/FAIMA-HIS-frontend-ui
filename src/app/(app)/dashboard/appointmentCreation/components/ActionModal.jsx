"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FaRegCircleXmark } from "react-icons/fa6";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { showAlert } from "@/utils/sweetalert";
import AppointmentInfoCard from "./AppointmentInfoCard";

import {
  useCancelAppointmentMutation,
  useConfirmAppointmentMutation,
  useCheckInAppointmentMutation,
  useMarkNoShowMutation,
} from "@/features/api/appointmentApi";

import { useBookOPDAppointmentMutation } from "@/features/api/opdWorkflowApi";
import { getAuthContext, useAuth } from "@/hooks/useAuth";

const ActionModal = ({
  type,
  row,
  onClose,
  onSuccess,
  appointmentTypeOptions,
}) => {
  const t = useT("appointment");
  const router = useRouter();
  const [cancelAppointment, { isLoading: cancelling }] =
    useCancelAppointmentMutation();
  const [confirmAppointment, { isLoading: confirming }] =
    useConfirmAppointmentMutation();
  const [checkInAppointment, { isLoading: checkingIn }] =
    useCheckInAppointmentMutation();
  const [markNoShow, { isLoading: markingNoShow }] = useMarkNoShowMutation();

  // BOOK OPD Appointment
  const [bookOPDAppointment, { isLoading: isBookingOPD }] =
    useBookOPDAppointmentMutation();

  const getLocalDateTime = () => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  };

  const auth = getAuthContext();
  const { user } = useAuth();
  const tenantId = user?.userData?.user?.tenantId;
  const entityId = user?.userData?.user?.selectedEntityId;
  const userId = user?.userData?.user?.id;

  const [confirmForm, setConfirmForm] = useState({
    confirmationNotes: "",
    confirmedBy: `${user?.userData?.user?.firstname || ""} ${
      user?.userData?.user?.lastname || ""
    }`.trim(),
  });

  const [checkInForm, setCheckInForm] = useState({
    checkInTime: getLocalDateTime(),
    checkInNotes: "",
  });
  const [opdForm, setOpdForm] = useState({
    appointmentTypeId: "",
    reason: "",
    slotTime: "",
  });
  const [cancelForm, setCancelForm] = useState({ cancellationReason: "" });
  const isLoading =
    cancelling || confirming || checkingIn || markingNoShow || isBookingOPD;

  const inputCls =
    "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:border-[#446986]";

  const handleCancel = async () => {
    if (!cancelForm.cancellationReason.trim()) {
      return showAlert("error", t("action.toast.cancelReasonRequired"));
    }

    try {
      await cancelAppointment({
        id: row.id,
        reason: cancelForm.cancellationReason,
      }).unwrap();

      showAlert("success", t("action.toast.cancelled"));
      onSuccess();
      onClose();
    } catch (err) {
      showAlert("error", err?.data?.message || t("action.toast.cancelFailed"));
    }
  };

  const handleConfirm = async () => {
    const payload = {
      appointmentId: row.id,
      confirmationNotes: confirmForm.confirmationNotes,
      confirmedBy: confirmForm.confirmedBy || auth?.userId || "",
    };

    try {
      await confirmAppointment(payload).unwrap();
      showAlert("success", t("action.toast.confirmed"));
      onSuccess();
      onClose();
    } catch (err) {
      showAlert("error", err?.data?.message || t("action.toast.confirmFailed"));
    }
  };

  const handleCheckIn = async () => {
    const payload = {
      appointmentId: row.id,
      checkInTime: new Date(checkInForm.checkInTime).toISOString(),
      checkInNotes: checkInForm.checkInNotes,
    };
    try {
      const response = await checkInAppointment(payload).unwrap();
      if (response?.success === false) {
        throw new Error(response.message || t("action.toast.checkInFailed"));
      }
      const appointment = row.__raw || row;
      sessionStorage.setItem(
        "appointmentResponse",
        JSON.stringify({
          ...appointment,
          id: row.id,
          patientId:
            row.patientId || appointment.patientId || appointment.patient?.id,
          providerId:
            row.providerId ||
            appointment.providerId ||
            appointment.provider?.id,
          serviceId:
            row.serviceId || appointment.serviceId || appointment.service?.id,
          subServiceId:
            row.subServiceId ||
            appointment.subServiceId ||
            appointment.subService?.id,
          specialityId:
            row.specialityId ||
            appointment.specialityId ||
            appointment.speciality?.id,
          locationId:
            row.locationId ||
            appointment.locationId ||
            appointment.location?.id,
          ...payload,
        })
      );
      sessionStorage.setItem("isAppointmentBooked", "true");
      showAlert("success", t("action.toast.checkedIn"));
      onSuccess();
      onClose();
      router.push("/dashboard/invoiceCreation/create");
    } catch (err) {
      showAlert(
        "error",
        err?.data?.message || err?.message || t("action.toast.checkInFailed")
      );
    }
  };

  const handleMarkNoShow = async () => {
    try {
      await markNoShow(row.id).unwrap();
      showAlert("success", t("action.toast.noShowMarked"));
      onSuccess();
      onClose();
    } catch (err) {
      showAlert("error", err?.data?.message || t("action.toast.noShowFailed"));
    }
  };

  const handleBookOPDAppointment = async () => {
    if (!opdForm.appointmentTypeId) {
      return showAlert("error", t("action.toast.selectAppointmentType"));
    }

    try {
      const selectedAppointmentType = appointmentTypeOptions.find(
        (item) => item.value === opdForm.appointmentTypeId
      );

      const payload = {
        patientId: row.patientId,
        providerId: row.providerId,
        departmentId: row.specialityId,
        appointmentTypeId: opdForm.appointmentTypeId,
        appointmentDate: row.__raw?.appointmentDate || new Date().toISOString(),
        appointmentTime: row.__raw?.startTime || "",
        appointmentId: row?.id,
        appointmentType: selectedAppointmentType?.label || "",
        reason: opdForm.reason,
        bookedBy: userId,
        tenantId: tenantId,
        entityId: entityId,
      };

      await bookOPDAppointment(payload).unwrap();

      showAlert("success", t("action.toast.opdBooked"));

      onSuccess();
      onClose();
    } catch (err) {
      showAlert("error", err?.data?.message || t("action.toast.opdFailed"));
    }
  };

  const modalConfig = {
    cancel: {
      title: t("action.cancel.title"),
      confirmLabel: t("action.cancel.confirmLabel"),
      onConfirm: handleCancel,
      body: (
        <div className="space-y-4">
          <p className="text-gray-700">
            <Trans
              t={t}
              i18nKey="action.cancel.question"
              values={{ name: row?.name }}
              components={{ strong: <strong /> }}
            />
          </p>
          <AppointmentInfoCard row={row} />
          <div className="bg-gray-50 rounded-lg border border-gray-200 p-3 text-sm space-y-1.5">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("action.cancel.reason")}{" "}
              <span className="text-red-500">*</span>
            </label>
            <textarea
              className={inputCls}
              placeholder={t("action.cancel.reasonPlaceholder")}
              value={cancelForm.cancellationReason}
              onChange={(e) =>
                setCancelForm({ cancellationReason: e.target.value })
              }
            />
          </div>
        </div>
      ),
    },
    confirm: {
      title: t("action.confirm.title"),
      confirmLabel: t("action.confirm.confirmLabel"),
      onConfirm: handleConfirm,
      body: (
        <div className="space-y-4">
          <AppointmentInfoCard row={row} />
          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t("action.confirm.confirmedBy")}
              </label>
              <input
                type="text"
                className={inputCls}
                value={confirmForm.confirmedBy}
                placeholder={t("action.confirm.confirmedByPlaceholder")}
                onChange={(e) =>
                  setConfirmForm((f) => ({ ...f, confirmedBy: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t("action.confirm.notes")}
              </label>
              <textarea
                rows={3}
                className={`${inputCls} resize-none`}
                placeholder={t("action.confirm.notesPlaceholder")}
                value={confirmForm.confirmationNotes}
                onChange={(e) =>
                  setConfirmForm((f) => ({
                    ...f,
                    confirmationNotes: e.target.value,
                  }))
                }
              />
            </div>
          </div>
        </div>
      ),
    },
    checkIn: {
      title: t("action.checkIn.title"),
      confirmLabel: t("action.checkIn.confirmLabel"),
      onConfirm: handleCheckIn,
      body: (
        <div className="space-y-4">
          <AppointmentInfoCard row={row} />
          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t("action.checkIn.time")}
              </label>
              <input
                type="datetime-local"
                className={inputCls}
                value={checkInForm.checkInTime}
                onChange={(e) =>
                  setCheckInForm((f) => ({ ...f, checkInTime: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t("action.checkIn.notes")}
              </label>
              <textarea
                rows={3}
                className={`${inputCls} resize-none`}
                placeholder={t("action.checkIn.notesPlaceholder")}
                value={checkInForm.checkInNotes}
                onChange={(e) =>
                  setCheckInForm((f) => ({
                    ...f,
                    checkInNotes: e.target.value,
                  }))
                }
              />
            </div>
          </div>
        </div>
      ),
    },
    noShow: {
      title: t("action.noShow.title"),
      confirmLabel: t("action.noShow.confirmLabel"),
      onConfirm: handleMarkNoShow,
      body: (
        <div className="space-y-4">
          <p className="text-gray-700">
            <Trans
              t={t}
              i18nKey="action.noShow.question"
              values={{ name: row?.name }}
              components={{ strong: <strong /> }}
            />
          </p>
          <AppointmentInfoCard row={row} />
        </div>
      ),
    },
    opdAppointment: {
      title: t("action.opd.title"),
      confirmLabel: t("action.opd.confirmLabel"),
      onConfirm: handleBookOPDAppointment,
      body: (
        <div className="space-y-4">
          <AppointmentInfoCard row={row} />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("action.opd.appointmentType")}{" "}
              <span className="text-red-500">*</span>
            </label>

            <select
              className={inputCls}
              value={opdForm.appointmentTypeId}
              onChange={(e) =>
                setOpdForm((prev) => ({
                  ...prev,
                  appointmentTypeId: e.target.value,
                }))
              }
            >
              <option value="">
                {t("action.opd.appointmentTypePlaceholder")}
              </option>

              {appointmentTypeOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("action.opd.reason")}
            </label>

            <textarea
              rows={3}
              className={`${inputCls} resize-none`}
              placeholder={t("action.opd.reasonPlaceholder")}
              value={opdForm.reason}
              onChange={(e) =>
                setOpdForm((prev) => ({
                  ...prev,
                  reason: e.target.value,
                }))
              }
            />
          </div>
        </div>
      ),
    },
  };

  const config = modalConfig[type];
  if (!config) return null;

  return (
    <div
      className="fixed inset-0 z-1100 flex items-end sm:items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white m-4 rounded-t-xl sm:rounded-xl sm:max-w-lg md:max-w-3xl w-full max-h-[90vh] overflow-y-auto scrollbarstyle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-[#446986] text-white p-4 sm:p-5 flex justify-between items-center rounded-t-xl z-10">
          <h3 className="text-base font-semibold">{config.title}</h3>
          <button
            type="button"
            aria-label={t("common.close")}
            onClick={onClose}
            className="hover:bg-white/20 rounded-full p-1 transition"
          >
            <FaRegCircleXmark className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">{config.body}</div>

        <div className="flex justify-end gap-3 px-5 pb-5">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            style={{ backgroundColor: "#f1f5f9", color: "#475569" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            onClick={config.onConfirm}
            disabled={isLoading}
            style={{ backgroundColor: "#446986", color: "white" }}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg
                  className="animate-spin h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8z"
                  />
                </svg>
                {t("action.processing")}
              </span>
            ) : (
              config.confirmLabel
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ActionModal;
