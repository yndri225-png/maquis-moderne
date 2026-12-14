/**
 * Enveloppe interactive légère en pur CSS (0 JS, aucun listener mousemove).
 */
export function MagneticButton({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`inline-block transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98] ${className}`}
    >
      {children}
    </div>
  );
}
