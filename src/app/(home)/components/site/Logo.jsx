
import logo from "@/public/images/faima-logo.png";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

export function Logo({ className, invert = false }) {
  return (
    <Link
      href="/"
      className={cn("flex items-center gap-2", className)}
      aria-label="FAIMA home"
    >
      <Image
        src={logo}
        alt="FAIMA — Hospital Management System AI"
        className={cn("h-9 w-auto md:h-10", invert && "brightness-0 invert")}
        width={160}
        height={104}
      />
    </Link>
  );
}