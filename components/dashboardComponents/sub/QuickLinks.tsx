import Link from "next/link";
import { useT } from "@/lib/i18n/useT";
import {
  Calendar,
  Users,
  Activity,
  UserCheck,
  FileText,
  ArrowRight,
} from "lucide-react";

const QuickLinks = () => {
  const t: any = useT("dashboard");
  const quickLinks = [
    {
      name: t("dashboardComponentsC.quickLinks.patientRegistration"),
      description: t("dashboardComponentsC.quickLinks.patientRegistrationDesc"),
      href: "/dashboard/patientCreation",
      icon: UserCheck,
    },
    {
      name: t("dashboardComponentsC.quickLinks.appointments"),
      description: t("dashboardComponentsC.quickLinks.appointmentsDesc"),
      href: "/dashboard/appointmentCreation",
      icon: Calendar,
    },
    {
      name: t("dashboardComponentsC.quickLinks.serviceManagement"),
      description: t("dashboardComponentsC.quickLinks.serviceManagementDesc"),
      href: "/dashboard/serviceCreation",
      icon: Activity,
    },
    {
      name: t("dashboardComponentsC.quickLinks.doctorManagement"),
      description: t("dashboardComponentsC.quickLinks.doctorManagementDesc"),
      href: "/dashboard/doctorCreation",
      icon: Users,
    },
    {
      name: t("dashboardComponentsC.quickLinks.invoicing"),
      description: t("dashboardComponentsC.quickLinks.invoicingDesc"),
      href: "/dashboard/invoiceCreation",
      icon: FileText,
    },
  ];

  return (
    <div className="rounded-2xl bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-red-100 px-6 py-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {t("dashboardComponentsC.quickLinks.title")}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {t("dashboardComponentsC.quickLinks.subtitle")}
          </p>
        </div>

        <div className="hidden md:flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
          ⚡ {t("dashboardComponentsC.quickLinks.quickAccess")}
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-2 gap-5 p-6 md:grid-cols-3 xl:grid-cols-5">
        {quickLinks.map((link, idx) => {
          const Icon = link.icon;

          return (
            <Link
              key={idx}
              href={link.href}
              className="group relative overflow-hidden rounded-2xl border border-red-100 bg-gradient-to-br rtl:bg-gradient-to-bl from-white to-red-50 p-5 transition-all duration-300 hover:border-red-300 hover:shadow-xl"
            >
              {/* Background Circle */}
              <div className="absolute -end-8 -top-8 h-24 w-24 rounded-full bg-red-100 opacity-40 transition-all duration-300 group-hover:scale-125" />

              {/* Icon */}
              <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-xl bg-red-600 text-white shadow-md transition-transform duration-300 group-hover:scale-110">
                <Icon size={28} />
              </div>

              {/* Content */}
              <div className="relative z-10 mt-5">
                <h3 className="font-semibold text-gray-900">
                  {link.name}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {link.description}
                </p>
              </div>

              {/* Footer */}
              <div className="relative z-10 mt-5 flex items-center justify-between text-red-600">
                <span className="text-sm font-medium">
                  {t("dashboardComponentsC.quickLinks.open")}
                </span>

                <ArrowRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default QuickLinks;
