import { MapPin } from "lucide-react";
import { InfoCard, InfoGrid } from "./Infocard";
import { formatPhone, val } from "@/utils/Patientformatters";
import { useT } from "@/lib/i18n/useT";

const AddressBlock = ({ title, address, badge }) => {
  const t = useT("patient");
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-slate-800">{title}</h4>

        {badge && (
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-600">
            {badge}
          </span>
        )}
      </div>

      <InfoGrid
        cols="sm:grid-cols-2"
        items={[
          {
            label: t("detail.address.mobile"),
            value: <bdi>{formatPhone(address?.contactNumber1)}</bdi>,
          },
          {
            label: t("detail.address.landline"),
            value: <bdi>{formatPhone(address?.landline)}</bdi>,
          },
          {
            label: t("detail.address.building"),
            value: val(address?.address1),
          },
          { label: t("detail.address.street"), value: val(address?.address2) },
          {
            label: t("detail.address.country"),
            value: val(address?.countryName),
          },
          { label: t("detail.address.state"), value: val(address?.stateName) },
          { label: t("detail.address.city"), value: val(address?.cityName) },
          { label: t("detail.address.area"), value: val(address?.areaName) },
          {
            label: t("detail.address.zip"),
            value: <bdi>{val(address?.postCode)}</bdi>,
          },
        ]}
      />
    </div>
  );
};

const PatientAddressTab = ({ correspondence, permanent, isSameAddress }) => {
  const t = useT("patient");
  return (
    <InfoCard icon={MapPin} title={t("detail.address.title")}>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <AddressBlock
          title={t("detail.address.correspondence")}
          address={correspondence}
        />

        <AddressBlock
          title={t("detail.address.permanent")}
          address={permanent}
          badge={
            isSameAddress ? t("detail.address.sameAsCorrespondence") : null
          }
        />
      </div>
    </InfoCard>
  );
};

export default PatientAddressTab;
