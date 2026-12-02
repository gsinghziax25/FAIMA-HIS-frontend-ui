import Link from "next/link";
import {
  CalendarDays,
  Search,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { useDoctorAvailabilityGetAllQuery } from "@/features/api/doctorApi";

// Day keys (dictionary: dashboardComponentsC.days.<key>), indexed Sunday = 0.
const dayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const DoctorAvailability = ({
  availabilitySearch,
  setAvailabilitySearch,
}) => {
  const t: any = useT("dashboard");
  const { date } = useLocaleFormat();
  const {
    data: providerAvailability = [],
    isLoading,
  } = useDoctorAvailabilityGetAllQuery({});

  const filteredDoctors = providerAvailability.filter((doctor) => {
    if (!availabilitySearch) return true;

    const value = availabilitySearch.toLowerCase();

    return (
      doctor.name.toLowerCase().includes(value) ||
      doctor.specializationName.toLowerCase().includes(value)
    );
  });

  return (
    <div className="rounded-xl bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-red-100 px-5 py-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {t("dashboardComponentsC.doctorAvailability.title")}
          </h2>

          <p className="text-sm text-gray-500">
            {t("dashboardComponentsC.doctorAvailability.subtitle")}
          </p>
        </div>

        <Link
          href="/dashboard/providerAvailabilityCreation"
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
        >
          {t("dashboardComponentsC.doctorAvailability.manage")}
        </Link>
      </div>

      {/* Search */}

      <div className="relative p-4 pb-2">
        <Search
          size={18}
          className="absolute start-7 top-9 -translate-y-1/2 text-gray-400"
        />

        <input
          value={availabilitySearch}
          onChange={(e) =>
            setAvailabilitySearch(e.target.value)
          }
          placeholder={t("dashboardComponentsC.doctorAvailability.searchPlaceholder")}
          className="w-full rounded-lg border border-gray-200 py-2 ps-10 pe-4 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
        />
      </div>

      {/* List */}

      <div className="max-h-[420px] space-y-3 overflow-y-auto px-4 pb-4">
        {isLoading && (
          <p className="py-10 text-center text-gray-500">
            {t("common.loading")}
          </p>
        )}

        {!isLoading &&
          filteredDoctors.map((doctor) => (
            <div
              key={doctor.providerId}
              className="rounded-xl border border-gray-100 bg-white p-4 transition hover:border-gray-300 hover:bg-gray-50/40"
            >
              {/* Top */}

              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-red-100 p-2 text-red-600">
                      <UserRound size={18} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {doctor.name}
                      </h3>

                      <p className="text-sm text-gray-500">
                        {doctor.designation}
                      </p>
                    </div>
                  </div>
                </div>

                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                  {doctor.specializationName}
                </span>
              </div>

              {/* Date */}

              <div className="mt-4 flex items-center gap-2 text-sm text-gray-700">
                <CalendarDays
                  size={16}
                  className="text-red-500"
                />

                <span>
                  <strong>{t("dashboardComponentsC.doctorAvailability.available")}</strong>{" "}
                  <bdi>
                    {date(doctor.startDate)} - {date(doctor.endDate)}
                  </bdi>
                </span>
              </div>

              {/* Days */}

              <div className="mt-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Stethoscope
                    size={16}
                    className="text-red-500"
                  />
                  {t("dashboardComponentsC.doctorAvailability.workingDays")}
                </div>

                <div className="flex flex-wrap gap-2">
                  {dayKeys.map((day, index) => {
                    const active =
                      doctor.availableDays.includes(index);

                    return (
                      <span
                        key={day}
                        className={`rounded-md px-3 py-1 text-xs font-medium transition
                          ${
                            active
                              ? "bg-green-600 text-white"
                              : "bg-gray-100 text-gray-400"
                          }`}
                      >
                        {t(`dashboardComponentsC.days.${day}`)}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}

        {!isLoading && filteredDoctors.length === 0 && (
          <div className="py-10 text-center text-gray-500">
            {t("dashboardComponentsC.doctorAvailability.noDoctors")}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorAvailability;
