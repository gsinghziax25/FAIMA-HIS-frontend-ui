import { FaFacebook, FaInstagram, FaLinkedinIn } from "react-icons/fa";

const platformConfig = {
  facebook: {
    icon: FaFacebook,
    color: "#1877F2",
  },
  instagram: {
    icon: FaInstagram,
    color: "#E1306C",
  },
  linkedin: {
    icon: FaLinkedinIn,
    color: "#0A66C2",
  },
};

const PlatformIcon = ({ platform }) => {
  const key = platform?.trim()?.toLowerCase();

  const config = platformConfig[key];

  if (!config) {
    return null;
  }

  const Icon = config.icon;

  return (
    <div
      className="w-10 h-10 rounded-lg flex items-center justify-center"
      style={{
        backgroundColor: `${config.color}1A`,
        border: `1px solid ${config.color}4D`,
      }}
    >
      <Icon className="text-[20px]" style={{ color: config.color }} />
    </div>
  );
};

export default PlatformIcon;
