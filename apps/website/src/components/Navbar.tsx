import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Leaf, LogOut } from 'lucide-react';
import { useAuth } from '../lib/auth';

const landingLinks = [
  { href: '/#hizmetler', label: 'Hizmetlerimiz' },
  { href: '/#nasil-calisir', label: 'Nasıl Çalışır?' },
  { href: '/#guven', label: 'Güven & Güvenlik' },
  { href: '/#yorumlar', label: 'Yorumlar' },
];

export function Navbar() {
  const { session, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  async function handleSignOut() {
    await signOut();
    setOpen(false);
    navigate('/');
  }

  // Rol bazlı menü bağlantıları
  const authedLinks =
    profile?.role === 'provider'
      ? [
          { to: '/saglayici/isler', label: 'İşler' },
          { to: '/saglayici/aktif', label: 'Aktif İşlerim' },
          { to: '/saglayici/onboarding', label: 'Bölgelerim' },
        ]
      : [
          { to: '/siparislerim', label: 'Siparişlerim' },
          { to: '/talep', label: 'Yeni Talep' },
        ];

  return (
    <header
      className={[
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled ? 'bg-cream/95 shadow-soft backdrop-blur-md' : 'bg-transparent',
      ].join(' ')}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group" aria-label="Vekalet ana sayfa">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald shadow-green transition-transform duration-200 group-hover:scale-105">
            <Leaf className="text-white" size={20} />
          </span>
          <div className="leading-none">
            <span className="block text-lg font-bold text-ink tracking-tight">Vekalet</span>
            <span className="block text-[10px] font-medium text-muted tracking-wide">
              Kabir Bakım Hizmeti
            </span>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Ana navigasyon">
          {session
            ? authedLinks.map((link) => (
                <Link key={link.to} to={link.to} className="nav-link rounded-lg px-3 py-2">
                  {link.label}
                </Link>
              ))
            : landingLinks.map((link) => (
                <a key={link.href} href={link.href} className="nav-link rounded-lg px-3 py-2">
                  {link.label}
                </a>
              ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 lg:flex">
          {session ? (
            <button onClick={handleSignOut} className="btn-secondary py-2.5 px-4 text-sm">
              <LogOut size={16} />
              Çıkış
            </button>
          ) : (
            <>
              <Link to="/giris" className="nav-link rounded-lg px-3 py-2">
                Giriş
              </Link>
              <a href="/#talep-formu" className="btn-primary py-2.5 px-5 text-sm">
                Talep Oluştur
              </a>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white text-stone transition-colors hover:bg-parchment lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={[
          'overflow-hidden transition-all duration-300 lg:hidden',
          open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0',
        ].join(' ')}
      >
        <nav className="border-t border-line bg-cream/98 px-4 py-4 backdrop-blur-md">
          <div className="flex flex-col gap-1">
            {session
              ? authedLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-semibold text-stone transition-colors hover:bg-parchment hover:text-ink"
                  >
                    {link.label}
                  </Link>
                ))
              : landingLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-semibold text-stone transition-colors hover:bg-parchment hover:text-ink"
                  >
                    {link.label}
                  </a>
                ))}

            <div className="mt-3 border-t border-line pt-3">
              {session ? (
                <button
                  onClick={handleSignOut}
                  className="btn-secondary w-full justify-center text-sm"
                >
                  <LogOut size={16} />
                  Çıkış
                </button>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/giris"
                    onClick={() => setOpen(false)}
                    className="btn-secondary w-full justify-center text-sm"
                  >
                    Giriş
                  </Link>
                  <a
                    href="/#talep-formu"
                    onClick={() => setOpen(false)}
                    className="btn-primary w-full justify-center text-sm"
                  >
                    Talep Oluştur
                  </a>
                </div>
              )}
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
