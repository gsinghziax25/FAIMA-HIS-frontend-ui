"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import FormMaster from "@/components/formbuilder/FormMaster";
import { getSocialHistoryForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

// ── sub-components ──
const SectionHeader = ({ title, subtitle }) => (
  <div className="mb-4">
    <p className="text-2xl font-semibold">{title}</p>
    {subtitle && <p className="text-sm text-[#747474]">{subtitle}</p>}
  </div>
);

const SaveButton = ({ isLoading, label, onClick, type = "submit" }) => {
  const t = useT("opd");
  return (
    <div className="flex justify-end mt-4">
      <Button
        variant="danger"
        type={type}
        disabled={isLoading}
        onClick={onClick}
      >
        {isLoading ? t("common.saving") : label ?? t("common.save")}
      </Button>
    </div>
  );
};

const SocialHistorySection = ({
  socialHistoryRef,
  handleSocialHistorySubmit,
  savingSocial,
  initialValue,
}) => {
  const t = useT("opd");
  const [alcohol, setAlcohol] = useState(initialValue?.alcohol ?? "");
  // const socialHistoryForm = useMemo(() => getSocialHistoryForm(t, { alcohol, onAlcoholChange: setAlcohol }), [t]);

  useEffect(() => {
    setAlcohol(initialValue?.alcohol ?? "");
  }, [initialValue?.alcohol]);

  const socialHistoryForm = useMemo(
    () => getSocialHistoryForm(t, { alcohol, onAlcoholChange: setAlcohol }),
    [t, alcohol]
  );

  return (
    <div className="p-4">
      <SectionHeader
        title={t("triage.social.title")}
        subtitle={t("triage.social.subtitle")}
      />
      <FormMaster
        ref={socialHistoryRef}
        fields={socialHistoryForm}
        isBorder
        onSubmit={handleSocialHistorySubmit}
        title=""
        initialValues={initialValue}
        actions={
          <div className="flex justify-end w-full">
            <SaveButton isLoading={savingSocial} />
          </div>
        }
      />
    </div>
  );
};

export default SocialHistorySection;
