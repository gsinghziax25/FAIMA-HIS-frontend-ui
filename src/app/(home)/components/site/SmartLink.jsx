import Link from "next/link";

export function SmartLink({
  to,
  hash,
  children,
  ...props
}) {
  const href = hash ? `${to}#${hash}` : to;

  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}