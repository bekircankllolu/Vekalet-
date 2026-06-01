import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, Heart, HandHeart, UserPlus } from 'lucide-react';
import { useAuth } from '../lib/auth';

const roles = [
  {
    id: 'seeker' as const,
    label: 'Mezar bakımı istiyorum',
    desc: 'Sevdiğinizin kabri için hizmet talep edin.',
    icon: Heart,
  },
  {
    id: 'provider' as const,
    label: 'Hizmet vermek istiyorum',
    desc: 'Bulunduğunuz şehirde iş alıp gelir elde edin.',
    icon: HandHeart,
  },
];

export function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<'seeker' | 'provider'>('seeker');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signUp({ email, password, fullName, phone, role });
      navigate(role === 'provider' ? '/saglayici/onboarding' : '/panel', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kayıt başarısız.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-24">
      <div className="card">
        <h1 className="font-display text-2xl font-bold text-ink">Kayıt Ol</h1>
        <p className="mt-1 text-sm text-muted">Önce ne yapmak istediğinizi seçin.</p>

        <div className="mt-5 grid gap-3">
          {roles.map((r) => {
            const Icon = r.icon;
            const active = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id)}
                className={[
                  'flex items-center gap-3 rounded-2xl border p-4 text-left transition-all',
                  active
                    ? 'border-emerald bg-emerald-light ring-1 ring-emerald/30'
                    : 'border-line bg-white hover:border-sage/40',
                ].join(' ')}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${active ? 'bg-emerald' : 'bg-parchment'}`}
                >
                  <Icon className={active ? 'text-white' : 'text-sage'} size={20} />
                </div>
                <div>
                  <p className={`text-sm font-bold ${active ? 'text-emerald' : 'text-ink'}`}>
                    {r.label}
                  </p>
                  <p className="text-xs text-muted">{r.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone" htmlFor="fullName">
              Ad Soyad
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone/50" size={16} />
              <input
                id="fullName"
                className="input-field pl-10"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                minLength={2}
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone" htmlFor="phone">
              Telefon
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone/50" size={16} />
              <input
                id="phone"
                type="tel"
                className="input-field pl-10"
                placeholder="0532 000 00 00"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                minLength={10}
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone" htmlFor="email">
              E-posta
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone/50" size={16} />
              <input
                id="email"
                type="email"
                className="input-field pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone" htmlFor="password">
              Şifre
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone/50" size={16} />
              <input
                id="password"
                type="password"
                className="input-field pl-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
          </div>

          <p className="text-2xs leading-5 text-muted">
            Kayıt olarak KVKK kapsamında kişisel verilerinizin işlenmesine açık rıza
            gösteriyorsunuz.
          </p>

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button type="submit" disabled={busy} className="btn-primary w-full justify-center py-3">
            <UserPlus size={18} />
            {busy ? 'Kayıt yapılıyor...' : 'Kayıt Ol'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted">
          Zaten hesabınız var mı?{' '}
          <Link to="/giris" className="font-bold text-emerald">
            Giriş yapın
          </Link>
        </p>
      </div>
    </section>
  );
}
