import { FaFacebook, FaInstagram, FaSnapchatGhost } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";

const platforms = {
  googleads: {
    label: "Google Ads",
    Icon: FcGoogle,
    containerClass: "bg-gray-50 border border-gray-200",
    iconWrapClass: "",
    iconClass: "text-[22px]",
  },
  snapchat: {
    label: "Snapchat",
    Icon: FaSnapchatGhost,
    containerClass: "bg-yellow-50",
    iconWrapClass: "w-7 h-7 rounded-lg bg-[#FFFC00]",
    iconClass: "text-white text-[16px]",
    style: { stroke: "#000", strokeWidth: 20, paintOrder: "stroke" },
  },
  facebook: {
    label: "Facebook",
    Icon: FaFacebook,
    containerClass: "bg-blue-50",
    iconWrapClass: "",
    iconClass: "text-[#1877F2] text-[24px]",
  },
  instagram: {
    label: "Instagram",
    Icon: FaInstagram,
    containerClass: "bg-pink-50",
    iconWrapClass:
      "w-7 h-7 rounded-lg bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600",
    iconClass: "text-white text-[16px]",
  },
};

const ALIASES = {
  instagramads: "instagram",
  facebookads: "facebook",
  google: "googleads",
};

export default function PlatformIcon({ platform }) {
  const key = String(platform || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
  const config = platforms[ALIASES[key] || key];

  if (!config) {
    return <span className="text-gray-500">{platform || "--"}</span>;
  }

  const { Icon, label, containerClass, iconWrapClass, iconClass, style } =
    config;

  return (
    <div
      role="img"
      aria-label={label}
      title={label}
      className={`inline-flex items-center gap-2.5 rounded-xl px-3 py-1.5 ${containerClass}`}
    >
      <span className={`flex items-center justify-center ${iconWrapClass}`}>
        <Icon aria-hidden="true" className={iconClass} style={style} />
      </span>
      <span className="text-sm font-medium text-gray-700">{label}</span>
    </div>
  );
}
