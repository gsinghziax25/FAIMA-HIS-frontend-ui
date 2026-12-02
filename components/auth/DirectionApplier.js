'use client';

import { useDirection } from '@/context/DirectionContext';

export default function DirectionApplier({ children }) {
  const { direction } = useDirection();
  return <div dir={direction}>{children}</div>;
}