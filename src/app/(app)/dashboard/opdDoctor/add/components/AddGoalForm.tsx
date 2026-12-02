import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";

const inputCls =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-colors hover:border-gray-400 focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15";
const labelCls = "text-sm font-medium text-slate-700";

export interface AddGoalPayload {
    goalText: string;
    measure: string | null;
    targetDate: string | null;
}

interface AddGoalFormProps {
    isSubmitting?: boolean;
    onCancel: () => void;
    onSubmit: (payload: AddGoalPayload) => void | Promise<void>;
}

const EMPTY_FORM = { goalText: "", measure: "", targetDate: "" };

// Inline version of AddGoalDialog. Parent mounts it fresh (via `key`) each
// time it opens, so initial state = reset — no effect needed.
export default function AddGoalForm({ isSubmitting, onCancel, onSubmit }: AddGoalFormProps) {
    const t = useT("opd");
    const [form, setForm] = useState(EMPTY_FORM);
    const [error, setError] = useState("");

    const set =
        (field: keyof typeof EMPTY_FORM) =>
            (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                setForm((prev) => ({ ...prev, [field]: e.target.value }));

    const handleSubmit = async () => {
        if (!form.goalText.trim()) {
            setError(t("careDialogs.goal.required"));
            return;
        }
        setError("");
        await onSubmit({
            goalText: form.goalText.trim(),
            measure: form.measure.trim() || null,
            targetDate: form.targetDate || null,
        });
    };

    return (
        <div
            className="rounded-lg border border-[#446986]/30 bg-white p-4"
            onKeyDown={(e) => {
                if (e.key === "Escape" && !isSubmitting) onCancel(); // parity with dialog Esc
            }}
        >
            <p className="mb-3 text-sm font-semibold text-slate-800">{t("careDialogs.goal.title")}</p>

            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label className={labelCls}>
                        {t("careDialogs.goal.goal")}{" "}
                        <span className="text-slate-400 font-normal">({t("careDialogs.goal.goalHint")})</span>
                    </label>
                    <textarea
                        autoFocus
                        placeholder={t("careDialogs.goal.goalPlaceholder")}
                        value={form.goalText}
                        onChange={set("goalText")}
                        rows={3}
                        className={inputCls}
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label className={labelCls}>
                            {t("careDialogs.goal.measure")}{" "}
                            <span className="text-slate-400 font-normal">({t("careDialogs.goal.measureHint")})</span>
                        </label>
                        <input
                            placeholder={t("careDialogs.goal.measurePlaceholder")}
                            value={form.measure}
                            onChange={set("measure")}
                            className={inputCls}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className={labelCls}>{t("careDialogs.goal.targetDate")}</label>
                        <input type="date" value={form.targetDate} onChange={set("targetDate")} className={inputCls} />
                    </div>
                </div>

                {error && <p className="text-sm text-destructive">{error}</p>}
            </div>

            <div className="mt-4 flex justify-end gap-2">
                <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>
                    {t("common.cancel")}
                </Button>
                <Button onClick={handleSubmit} disabled={isSubmitting}>
                    {isSubmitting ? t("careDialogs.adding") : t("careDialogs.goal.submit")}
                </Button>
            </div>
        </div>
    );
}