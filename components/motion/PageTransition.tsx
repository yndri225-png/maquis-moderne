/**
 * Conteneur de page léger sans démontage/remontage React (0 ms de latence).
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return <div className="flex-1">{children}</div>;
}
