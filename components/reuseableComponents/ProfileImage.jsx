"use client";

import { useState } from "react";
import Image from "next/image";

export default function ProfileImage({
  src,
  alt = "",
  fallbackSrc = "/images/default-thumbnail.png",
  className = "h-16 w-16 rounded-lg bg-gray-100",
  imageClassName = "object-cover",
  sizes = "64px",
}) {
  return (
    <ProfileImageContent
      key={src || fallbackSrc}
      src={src}
      alt={alt}
      fallbackSrc={fallbackSrc}
      className={className}
      imageClassName={imageClassName}
      sizes={sizes}
    />
  );
}

function ProfileImageContent({ src, alt, fallbackSrc, className, imageClassName, sizes }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative shrink-0 overflow-hidden ${className}`}>
      <Image
        src={!failed && src ? src : fallbackSrc}
        alt={alt}
        fill
        unoptimized
        className={imageClassName}
        sizes={sizes}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
