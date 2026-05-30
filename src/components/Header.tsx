import Link from "next/link";

export function Header({ minimal = false }: { minimal?: boolean }) {
  return (
    <header className="pf-border border-b-2 border-t-0 border-x-0 bg-white sticky top-0 z-50">
      <div className="flex items-stretch justify-between">
        <Link
          href="/"
          className="px-4 py-3 font-bold uppercase tracking-widest border-r-2 border-black hover:bg-black hover:text-white transition-colors"
        >
          PaperFront
        </Link>
        {!minimal && (
          <nav className="flex items-stretch text-xs uppercase tracking-wider">
            <Link
              href="/search"
              className="px-4 flex items-center border-r-2 border-black hover:bg-black hover:text-white"
            >
              Search
            </Link>
            <span className="px-4 flex items-center text-[#666] border-r-2 border-black">
              v1.0 · Free APIs
            </span>
          </nav>
        )}
      </div>
    </header>
  );
}
