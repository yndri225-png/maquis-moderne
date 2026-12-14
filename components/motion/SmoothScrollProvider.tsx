/**
 * Composant conservé en passthrough léger (0 KB JS, aucun GSAP)
 * pour garantir un défilement natif et des transitions instantanées.
 */
export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
