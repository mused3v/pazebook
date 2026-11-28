import Link from "next/link";

export default function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="logo" aria-label="Pazebook home">
          <span className="logo-mark">P</span>
          <span className="logo-word">pazebook</span>
        </Link>

        <nav className="header-nav" aria-label="Main">
          <Link href="/search">Shop</Link>
          <Link href="/escrow">Escrow</Link>
          <Link href="/premium">Premium</Link>
          <Link href="/for-pages">For Page Owners</Link>
        </nav>
      </div>
    </header>
  );
}
