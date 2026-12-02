import TimeConvert from "@/components/helper/TimeConverter";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const NEWS_RISK_STYLES = {
  Low: "bg-green-50 text-green-700 border-green-300",
  "Low-Medium": "bg-yellow-50 text-yellow-700 border-yellow-300",
  Medium: "bg-orange-50 text-orange-700 border-orange-300",
  High: "bg-red-50 text-red-700 border-red-300",
};

const NewsScoreBadge = ({ score, riskLevel, size = "md" }) => {
  const t = useT("ipd");
  const hasScore = score !== null && score !== undefined && riskLevel;
  const styles = hasScore
    ? NEWS_RISK_STYLES[riskLevel] || "bg-gray-100 text-gray-600 border-gray-300"
    : "bg-gray-100 text-gray-500 border-gray-300";
  const sizeClass =
    size === "lg" ? "px-4 py-2 text-base gap-2" : "px-2.5 py-0.5 text-xs gap-1";

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold whitespace-nowrap ${sizeClass} ${styles}`}
    >
      {hasScore ? (
        <>
          <span className={size === "lg" ? "text-xl font-bold" : "font-bold"}>
            {score}
          </span>
          <span>
            {t(`ipdVitals.risk.${keySlug(riskLevel)}`, { defaultValue: riskLevel })}
          </span>
        </>
      ) : (
        t("ipdVitals.notCalculated")
      )}
    </span>
  );
};

const SessionDetailDialog = ({ open, onOpenChange, session }) => {
  const t = useT("ipd");
  const values = session?.values ?? [];
  const alerts = session?.alerts ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl p-0 overflow-hidden z-100"
        showCloseButton
      >
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">
            {t("ipdVitals.detail.title")}
          </DialogTitle>
          {session?.recordedOn && (
            <p className="text-sm text-white/80 mt-1">
              {TimeConvert({ utcDateTime: session.recordedOn, showTime: true })}
              {session?.recordedByName ? ` — ${session.recordedByName}` : ""}
            </p>
          )}
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-2 space-y-4">
          <div className="flex items-center justify-between">
            <NewsScoreBadge
              score={session?.newsScore}
              riskLevel={session?.newsRiskLevel}
              size="lg"
            />
            {session?.isOnSupplementalOxygen && (
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-full px-3 py-1">
                {t("ipdVitals.detail.onOxygen")}
              </span>
            )}
          </div>

          <div className="border border-gray-200 rounded-lg divide-y divide-gray-200">
            {values.length === 0 && (
              <div className="p-4 text-sm text-gray-500 text-center">
                {t("ipdVitals.detail.noValues")}
              </div>
            )}
            {values.map((v) => (
              <div
                key={v.vitalTypeId}
                className="flex items-center justify-between px-4 py-2.5 hover:bg-gray-100"
              >
                <div className="">
                  <p className="text-sm font-medium text-gray-800">
                    {v.vitalTypeName || v.vitalTypeCode || "-"}
                  </p>
                  {(v.referenceRangeMin != null ||
                    v.referenceRangeMax != null) && (
                    <p className="text-xs text-gray-400">
                      {t("ipdVitals.detail.normal")}{" "}
                      <bdi>
                        {v.referenceRangeMin ?? "-"} – {v.referenceRangeMax ?? "-"}{" "}
                        {v.unit || ""}
                      </bdi>
                    </p>
                  )}
                </div>
                <span
                  className={`text-sm font-semibold ${
                    v.isAbnormal ? "text-red-600" : "text-gray-800"
                  }`}
                >
                  <bdi>
                    {v.value} {v.unit || ""}
                  </bdi>
                </span>
              </div>
            ))}
          </div>

          {alerts.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-700">{t("ipdVitals.detail.alerts")}</p>
              {alerts.map((a, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg border px-3 py-2 text-sm ${
                    a.severity === "Critical"
                      ? "bg-red-50 border-red-300 text-red-700"
                      : "bg-orange-50 border-orange-300 text-orange-700"
                  }`}
                >
                  <span className="font-semibold">
                    {a.alertType ||
                      t(`ipdVitals.severity.${keySlug(a.severity || "Alert")}`, {
                        defaultValue: a.severity,
                      })}
                    :
                  </span>{" "}
                  {a.message}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t p-4 flex justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("common.close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SessionDetailDialog;