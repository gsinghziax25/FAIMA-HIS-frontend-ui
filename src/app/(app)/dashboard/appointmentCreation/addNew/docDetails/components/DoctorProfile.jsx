import { FaUser } from "react-icons/fa";
import { useT } from "@/lib/i18n/useT";

const DoctorProfile = ({ doctor }) => {
  const t = useT("appointment");

  return (
    <div className="p-6 grid grid-cols-1">
      <div className="flex items-center gap-2">
        <div className="bg-(--main-bg) px-2 py-5 rounded-lg w-full">
          <div className="grid grid-cols-1 text-gray-500 lg:grid-cols-2">
            <div className="p-5">
              <div className="flex items-center gap-2">
                <FaUser className="w-5 h-5 text-(--primary-red)" />
                <p className="font-semibold text-lg">
                  {t("slots.profile.heading")}
                </p>
              </div>

              <p className="my-5 border-b-2 pb-5 border-gray-200 xl:text-base md:text-sm text-xs">
                {doctor.profile ||
                  t("slots.profile.defaultSummary", {
                    name: doctor.name,
                    specialty:
                      doctor.specialty || t("slots.profile.generalSpecialty"),
                    interpolation: { escapeValue: false },
                  })}
              </p>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-2">
                <FaUser className="w-5 h-5 text-(--primary-red)" />
                <p className="font-semibold text-lg">
                  {t("slots.profile.qualification")}
                </p>
              </div>

              <p className="my-4 pb-4 xl:text-base md:text-sm border-b-2 border-gray-200 text-xs">
                {doctor.qualification || <bdi>MBBS, MD</bdi>}
              </p>

              <div className="mt-5">
                <div className="flex items-center gap-2">
                  <FaUser className="w-5 h-5 text-(--primary-red)" />
                  <p className="font-semibold text-lg">
                    {t("slots.profile.specialties")}
                  </p>
                </div>

                <p className="my-4 pb-4 border-b-2 border-gray-200 xl:text-base md:text-sm text-xs">
                  {doctor?.specializationName}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;
