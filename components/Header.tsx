export default function Header() {
  return (
    <header className="border-b border-cream-line bg-surface">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-6 py-4">
        <svg
          width="26"
          height="26"
          viewBox="0 0 26 26"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-clay-500"
        >
          <circle cx="13" cy="13" r="4" />
          <path d="M13 2v4M13 20v4M2 13h4M20 13h4M4.8 4.8l2.6 2.6M18.6 18.6l2.6 2.6M4.8 21.2l2.6-2.6M18.6 7.4l2.6-2.6" />
        </svg>

        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">
            SolarDesign AI
          </h1>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            AI Powered Solar Design Platform
          </p>
        </div>
      </div>
    </header>
  );
}