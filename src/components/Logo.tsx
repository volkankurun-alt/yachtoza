import Link from 'next/link';

export default function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5 text-2xl font-bold tracking-wider text-white">
      {/* Favicon ile Birebir Uyumlu Marka İkonu */}
      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C5A059]/40 bg-[#112240] text-[#C5A059] shadow-sm transition group-hover:border-[#C5A059] group-hover:bg-[#C5A059] group-hover:text-[#0A192F]">
        <svg
          xmlns="http://w3.org"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <circle cx="12" cy="5" r="3" />
          <line x1="12" y1="22" x2="12" y2="8" />
          <path d="M5 12H2a10 10 0 0 0 20 0h-3" />
        </svg>
      </span>
      <span>YACHTOZA</span>
    </Link>
  );
}
