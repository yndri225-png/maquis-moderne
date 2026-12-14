export default function PublicLoading() {
  return (
    <div
      className="min-h-[65vh] bg-[#1A120B] flex items-center justify-center"
      aria-busy="true"
      aria-label="Chargement de la page"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#F5EBDD]/20 bg-[#1A120B]/85 shadow-2xl backdrop-blur-xl">
        <div className="relative flex h-11 w-11 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-[#F5EBDD]/15 border-t-[#E8742C] border-r-[#E8742C]/60 animate-spin"
          />
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-[#E8742C]"
            aria-hidden="true"
          >
            <path d="M12 3c.5 2.5 3 3.5 3 6.5a3 3 0 1 1-6 0c0-1.5.7-2.8 1.5-3.8" />
            <path d="M4 16h16" />
            <path d="M5 16a7 7 0 0 1 14 0" />
            <path d="M3 19h18" />
          </svg>
        </div>
      </div>
    </div>
  );
}
