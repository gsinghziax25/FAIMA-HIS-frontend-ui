"use client";

import React from "react";
import PageWrapper from "@/components/layout/PageWrapper";
import { useGetAdmissionByIdQuery } from "@/features/api/ipdApi";
import { getAdmissionCardData } from "./data";
import AdmissionInfoCard from "./AdmissionInfoCard";
import AdmissionDetailsSkeleton from "./AdmissionDetailsSkeleton";
import { usePatientByIdQuery } from "@/features/api/patientApi";
import PatientSummaryCard from "./PatientSummaryCard";
import InpatientPatientBanner from "../components/InpatientPatientBanner";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const CARD_LAYOUT = {
  "patient-summary": "xl:col-span-3 xl:order-1",
  "admission-overview": "xl:col-span-5",
  "bed-location": "xl:col-span-2",
  "care-team": "xl:col-span-2",
  "patient-summary": "xl:col-span-3",
  "clinical-information": "xl:col-span-5",
  "discharge-status": "xl:col-span-4",
  "current-status": "xl:col-span-3 xl:order-7",
  "additional-information": "xl:col-span-5 xl:order-8",
};

const AdmissionDetails = ({ id }) => {
  const t = useT("ipd");
  const { lang } = useLocaleFormat();
  const { data: admissionResp, isLoading } = useGetAdmissionByIdQuery(
    { id },
    {
      skip: !id,
    }
  );

  const patientId = admissionResp?.data?.patientId;
  const { data: patientById } = usePatientByIdQuery(patientId, {
    skip: !patientId,
  });

  const cards = getAdmissionCardData(admissionResp?.data, patientById, t, lang);

  return (
    <PageWrapper>
      <div className="">
        <InpatientPatientBanner
          admission={admissionResp?.data}
          patient={patientById?.data || patientById}
          compact={false}
        />

        {isLoading ? (
          <AdmissionDetailsSkeleton />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12">
            {cards.map((card) => {
              if (card.type === "patient-summary") {
                return (
                  <PatientSummaryCard
                    key={card.id}
                    card={card}
                    className={CARD_LAYOUT[card.id]}
                  />
                );
              }

              return (
                <AdmissionInfoCard
                  key={card.id}
                  card={card}
                  className={CARD_LAYOUT[card.id]}
                />
              );
            })}
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default AdmissionDetails;
