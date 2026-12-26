'use client';

import { PropsWithChildren } from 'react';
import { usePathname } from 'next/navigation';

type GateProps = PropsWithChildren<{
  blockPaths?: string[];
}>;

export default function ImagePopupGate({ children, blockPaths = ['/ar/newsletter-subscribe'] }: GateProps) {
  const pathname = usePathname();

  // Simple exact-match block; expand to startsWith if needed
  if (blockPaths.includes(pathname)) {
    return null;
  }

  return <>{children}</>;
}
