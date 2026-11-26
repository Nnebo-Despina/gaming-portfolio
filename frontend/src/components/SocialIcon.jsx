import { BsBehance, BsGithub, BsInstagram, BsLinkedin, BsTelegram, BsTiktok, BsTwitterX, BsWhatsapp, BsLink45Deg } from "react-icons/bs";
import { MdMail } from "react-icons/md";
import { SiFiverr } from "react-icons/si";

const ICONS = {
  behance: BsBehance, twitter: BsTwitterX, linkedin: BsLinkedin, github: BsGithub,
  instagram: BsInstagram, whatsapp: BsWhatsapp, fiverr: SiFiverr, tiktok: BsTiktok,
  telegram: BsTelegram, email: MdMail, other: BsLink45Deg,
};

export default function SocialIcon({ platform, size = 16 }) {
  const Icon = ICONS[platform] || BsLink45Deg;
  return <Icon size={size} aria-hidden="true" />;
}
