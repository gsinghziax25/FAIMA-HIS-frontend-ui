"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/Dialog";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { METHODS, TOPICS, UNDERSTANDING_LEVELS } from "./educationOptions";

const inputCls =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-colors hover:border-gray-400 focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15";
const labelCls = "text-sm font-medium text-slate-700";

export interface EducationEditValues {
  topic: string;
  method: string;
  patientUnderstanding: string;
  notes: string;
}

interface Props {
  open: boolean;
  /** Record being edited; `materialTitle` is shown as the subtitle for library materials. */
  record: any | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (values: EducationEditValues) => void | Promise<void>;
}

export default function EducationRecordEditDialog({
  open,
  record,
  isSubmitting,
  onClose,
  onSubmit,
}: Props) {
  const t: any = useT("opd");
  const [form, setForm] = useState<EducationEditValues>({
    topic: TOPICS[0],
    method: METHODS[0],
    patientUnderstanding: UNDERSTANDING_LEVELS[0].value,
    notes: "",
  });

  useEffect(() => {
    if (open && record) {
      setForm({
        topic: record.topic || TOPICS[0],
        method: record.method || METHODS[0],
        patientUnderstanding:
          record.patientUnderstanding || UNDERSTANDING_LEVELS[0].value,
        notes: record.notes || "",
      });
    }
  }, [open, record]);

  const topicOptions = TOPICS.includes(form.topic)
    ? TOPICS
    : [form.topic, ...TOPICS];
  const methodOptions = METHODS.includes(form.method)
    ? METHODS
    : [form.method, ...METHODS];

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent className="max-w-xl p-6">
        <DialogHeader className={""}>
          <DialogTitle className={""}>{t("education.edit.title")}</DialogTitle>
          {record?.materialTitle && (
            <DialogDescription className={""}>
              {record.materialTitle}
            </DialogDescription>
          )}
        </DialogHeader>

        <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>{t("education.fields.topic")}</label>
            <select
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              className={inputCls}
            >
              {topicOptions.map((v) => (
                <option key={v} value={v}>
                  {t(`education.topics.${keySlug(v)}`, { defaultValue: v })}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>{t("education.fields.method")}</label>
            <select
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value })}
              className={inputCls}
            >
              {methodOptions.map((v) => (
                <option key={v} value={v}>
                  {t(`education.methods.${keySlug(v)}`, { defaultValue: v })}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className={labelCls}>{t("education.fields.understanding")}</label>
            <select
              value={form.patientUnderstanding}
              onChange={(e) =>
                setForm({ ...form, patientUnderstanding: e.target.value })
              }
              className={inputCls}
            >
              {UNDERSTANDING_LEVELS.map((u) => (
                <option key={u.value} value={u.value}>
                  {t(`education.understanding.${u.key}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className={labelCls}>{t("education.fields.notes")}</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder={t("education.placeholders.notes")}
              className={inputCls}
            />
          </div>
        </div>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            {t("common.cancel")}
          </Button>
          <Button onClick={() => onSubmit(form)} disabled={isSubmitting}>
            {isSubmitting ? t("common.saving") : t("common.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
