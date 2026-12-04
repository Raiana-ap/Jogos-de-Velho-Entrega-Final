import { Suspense } from "react";

export default function ComSuspense({ children }) {
  return <Suspense fallback={<p>Carregando...</p>}>{children}</Suspense>;
}
