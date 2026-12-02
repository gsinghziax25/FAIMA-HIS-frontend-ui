'use client';

import { Header } from "./(home)/components/site/Header";
import { Footer } from "./(home)/components/site/Footer";
import { usePathname } from "next/navigation";

export default function SiteShell({ children }) {
  const pathname = usePathname();
  const hideSiteChrome = pathname.startsWith('/login');
  // const hideSiteChrome1 = pathname.startsWith('/dashboard');
  

  if (hideSiteChrome) { 
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
