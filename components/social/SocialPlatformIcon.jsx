import { FaFacebookF, FaInstagram, FaTiktok } from "react-icons/fa6";

export default function SocialPlatformIcon({ account, small = false }) {
  const size = small ? "h-8 w-8 rounded-lg" : "h-12 w-12 rounded-xl";
  const glyph = small ? "h-6 w-6" : "h-9 w-9";
  const base = `relative flex shrink-0 items-center justify-center overflow-hidden ${size}`;

  if (account.id === "facebook") {
    return (
      <span
        aria-hidden="true"
        className={`${base} bg-[#1877f2] text-white shadow-sm`}
      >
        <FaFacebookF
          className={`${
            small ? "h-7 w-7" : "h-10 w-10"
          } absolute -bottom-1 left-1/2 -translate-x-1/2`}
        />
      </span>
    );
  }
  if (account.id === "instagram") {
    return (
      <span
        aria-hidden="true"
        className={`${base} bg-[radial-gradient(circle_at_28%_105%,#ffdc80_0%,#fcaf45_20%,#f77737_35%,#e1306c_55%,#c13584_70%,#833ab4_90%)] text-white shadow-sm`}
      >
        <FaInstagram className={glyph} />
      </span>
    );
  }
  if (account.id === "googleAds") {
    return (
      <span
        aria-hidden="true"
        className={`${base} border border-slate-100 bg-white`}
      >
        <svg viewBox="0 0 48 48" className={small ? "h-7 w-7" : "h-11 w-11"}>
          <path
            d="M24 13 10 37"
            fill="none"
            stroke="#fbbc04"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <path
            d="m24 13 14 24"
            fill="none"
            stroke="#4285f4"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <circle cx="10" cy="37" r="6.5" fill="#34a853" />
        </svg>
      </span>
    );
  }
  if (account.id === "tiktok") {
    return (
      <span aria-hidden="true" className={`${base} bg-black shadow-sm`}>
        <FaTiktok
          className={`${glyph} absolute -translate-x-[1.5px] -translate-y-[1px] text-[#25f4ee]`}
        />
        <FaTiktok
          className={`${glyph} absolute translate-x-[1.5px] translate-y-[1px] text-[#fe2c55]`}
        />
        <FaTiktok className={`${glyph} relative text-white`} />
      </span>
    );
  }
  const Icon = account.icon;
  return (
    <span aria-hidden="true" className={`${base} border ${account.iconClass}`}>
      <Icon className={small ? "h-5 w-5" : "h-7 w-7"} />
    </span>
  );
}
