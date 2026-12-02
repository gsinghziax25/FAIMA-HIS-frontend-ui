import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { admissionStatusStyles } from "../constants";
import TimeConvert from "@/components/helper/TimeConverter";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const AdmissionHistoryModal = ({
  open,
  onOpenChange,
  admission,
  history,
  isLoading,
}) => {
  const t = useT("ipd");
  // Admission status labels live under admission.status.* (shared dictionary section).
  const statusLabel = (value) =>
    t(`admission.status.${keySlug(value)}`, { defaultValue: value });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl p-0 overflow-hidden z-100"
        showCloseButton
      >
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">
            {t("admHistory.title")}{" "}
            {admission?.admissionNumber ? (
              <>
                {"— "}
                <bdi>{admission.admissionNumber}</bdi>
              </>
            ) : null}
          </DialogTitle>
          {admission?.status === "Discharged" &&
            admission?.lengthOfStayDays != null && (
              <p className="text-sm text-white/80 mt-1">
                {t("admHistory.lengthOfStay", {
                  count: admission.lengthOfStayDays,
                })}
              </p>
            )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6">
          {isLoading ? (
            <p className="text-sm text-gray-500">{t("admHistory.loading")}</p>
          ) : !history || history.length === 0 ? (
            <p className="text-sm text-gray-500">{t("admHistory.empty")}</p>
          ) : (
            <div className="space-y-3">
              {history.map((entry) => {
                const from = admissionStatusStyles(entry.fromStatus);
                const to = admissionStatusStyles(entry.toStatus);
                return (
                  <div
                    key={entry.id}
                    className="border border-gray-200 rounded-lg p-3 text-sm"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      {entry.fromStatus && (
                        <>
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${from.styles}`}
                          >
                            {statusLabel(from.value)}
                          </span>
                          <span className="text-gray-400 inline-block rtl:rotate-180">
                            &rarr;
                          </span>
                        </>
                      )}
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${to.styles}`}
                      >
                        {statusLabel(to.value)}
                      </span>
                    </div>
                    {entry.remarks && (
                      <p className="text-gray-600 mt-2">{entry.remarks}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-2">
                      {entry.createdBy
                        ? `${t("admHistory.by", { name: entry.createdBy })} — `
                        : ""}
                      {TimeConvert({
                        utcDateTime: entry.createdOn,
                        showTime: true,
                      })}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="border-t p-4 flex justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdmissionHistoryModal;
