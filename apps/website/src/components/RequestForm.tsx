import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Send,
  CheckCircle2,
  ChevronDown,
  User,
  MessageSquare,
  Calendar,
  Sparkles,
  Flower2,
  Crown,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { buildPackage, getServices, type ServiceCatalog } from '../lib/api';
import { savePendingOrder, submitPendingOrder } from '../lib/order';

const cities = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Aksaray', 'Amasya', 'Ankara', 'Antalya',
  'Ardahan', 'Artvin', 'Aydın', 'Balıkesir', 'Bartın', 'Batman', 'Bayburt', 'Bilecik',
  'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı', 'Çorum',
  'Denizli', 'Diyarbakır', 'Düzce', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir',
  'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkari', 'Hatay', 'Iğdır', 'Isparta', 'İstanbul',
  'İzmir', 'Kahramanmaraş', 'Karabük', 'Karaman', 'Kars', 'Kastamonu', 'Kayseri', 'Kilis',
  'Kırıkkale', 'Kırklareli', 'Kırşehir', 'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa',
  'Mardin', 'Mersin', 'Muğla', 'Muş', 'Nevşehir', 'Niğde', 'Ordu', 'Osmaniye', 'Rize',
  'Sakarya', 'Samsun', 'Şanlıurfa', 'Siirt', 'Sinop', 'Şırnak', 'Sivas', 'Tekirdağ',
  'Tokat', 'Trabzon', 'Tunceli', 'Uşak', 'Van', 'Yalova', 'Yozgat', 'Zonguldak',
];

const packages = [
  {
    id: 'temel',
    label: 'Temel Bakım',
    sublabel: 'Temizlik + Fatiha + Fotoğraf',
    price: 750,
    icon: Sparkles,
    iconBg: 'bg-emerald-light',
    iconColor: 'text-emerald',
    popular: false,
  },
  {
    id: 'tam',
    label: 'Tam Bakım',
    sublabel: 'Temel + Taze çiçek bırakma',
    price: 950,
    icon: Flower2,
    iconBg: 'bg-gold-light',
    iconColor: 'text-gold',
    popular: true,
  },
  {
    id: 'premium',
    label: 'Bayram & Premium',
    sublabel: 'Tam Bakım + Öncelikli hizmet',
    price: 1350,
    icon: Crown,
    iconBg: 'bg-parchment',
    iconColor: 'text-sage',
    popular: false,
  },
];

const PLATFORM_FEE = 0.2;

type FormState = 'idle' | 'submitting' | 'success' | 'error';

export function RequestForm() {
  const navigate = useNavigate();
  const { session, profile } = useAuth();
  const revealRef = useRef<HTMLDivElement>(null);
  const [selectedPackage, setSelectedPackage] = useState<string>('tam');
  const [city, setCity] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [cemeteryName, setCemeteryName] = useState('');
  const [plotInfo, setPlotInfo] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [note, setNote] = useState('');
  const [formState, setFormState] = useState<FormState>('idle');
  const [catalog, setCatalog] = useState<ServiceCatalog | null>(null);

  useEffect(() => {
    getServices()
      .then(setCatalog)
      .catch((err) => console.error('Hizmet kataloğu alınamadı:', err));
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('visible')),
      { threshold: 0.06 },
    );
    revealRef.current?.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const selectedPkg = packages.find((p) => p.id === selectedPackage) ?? packages[1]!;
  // Fiyatı katalogdan hesapla (otorite API'de); katalog gelmeden paket etiketini göster.
  const built = catalog ? buildPackage(selectedPackage, catalog) : null;
  const subtotal = built ? Math.round(built.subtotalKurus / 100) : selectedPkg.price;
  const platformFee = Math.round(subtotal * PLATFORM_FEE);
  const total = subtotal + platformFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackage || !city || !name || !phone || !scheduledDate) return;

    const payload = {
      selectedPackage,
      city,
      name,
      phone,
      cemeteryName,
      plotInfo,
      note,
      scheduledDate,
    };

    // Giriş yapılmamışsa: talebi sakla, kayda yönlendir; auth sonrası tamamlanır.
    if (!session) {
      savePendingOrder(payload);
      navigate('/kayit');
      return;
    }

    // Sağlayıcılar talep oluşturamaz.
    if (profile?.role === 'provider') {
      navigate('/saglayici/isler');
      return;
    }

    if (!catalog) {
      setFormState('error');
      return;
    }

    setFormState('submitting');
    try {
      const orderId = await submitPendingOrder(payload, catalog);
      navigate(`/odeme/${orderId}`);
    } catch (err) {
      console.error('Sipariş oluşturulamadı:', err);
      setFormState('error');
    }
  };

  if (formState === 'success') {
    return (
      <section id="talep-formu" className="py-24 sm:py-32 bg-cream">
        <div className="mx-auto max-w-lg px-4 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-light">
            <CheckCircle2 className="text-emerald" size={44} />
          </div>
          <h2 className="mt-6 font-display text-3xl font-bold text-ink">
            Talebiniz Alındı
          </h2>
          <p className="mt-4 text-base leading-7 text-muted">
            En kısa sürede uygun bir hizmet veren bulup sizinle iletişime geçeceğiz.
            Telefon numaranıza bilgilendirme SMS'i gönderilecektir.
          </p>
          <p className="mt-3 text-sm font-medium text-stone">
            Rabbimiz, rahmetini, mağfiretini geçmişlerimizin üzerine daim eylesin. Âmîn.
          </p>
          <button
            className="btn-primary mt-8"
            onClick={() => setFormState('idle')}
          >
            Yeni Talep Oluştur
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      id="talep-formu"
      ref={revealRef}
      className="py-24 sm:py-32"
      style={{ background: 'linear-gradient(180deg, #FAF7F2 0%, #F3EDE3 100%)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="reveal mx-auto max-w-2xl text-center">
          <span className="section-label">Talep Oluştur</span>
          <h2 className="section-title mt-3">
            Birkaç Adımda{' '}
            <span className="text-emerald">Talebinizi Oluşturun</span>
          </h2>
          <p className="section-subtitle mt-4">
            Formu doldurun, uygun fiyatı anında görün. Size en yakın doğrulanmış hizmet verenimiz
            belirlenen gün ve saatte mezarlıkta olacak.
          </p>
        </div>

        {/* Form grid */}
        <div className="reveal mt-14 grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Left — Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Personal info */}
            <div className="card">
              <h3 className="text-base font-bold text-ink flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald text-white text-xs font-black">1</span>
                Kişisel Bilgiler
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone" htmlFor="name">
                    Ad Soyad *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone/50" size={16} />
                    <input
                      id="name"
                      type="text"
                      className="input-field pl-10"
                      placeholder="Adınız ve soyadınız"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone" htmlFor="phone">
                    Telefon Numarası *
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
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Grave info */}
            <div className="card">
              <h3 className="text-base font-bold text-ink flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald text-white text-xs font-black">2</span>
                Mezar Bilgileri
              </h3>
              <div className="mt-4 grid gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone" htmlFor="city">
                    Mezarlığın Bulunduğu Şehir *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone/50" size={16} />
                    <select
                      id="city"
                      className="input-field cursor-pointer appearance-none pl-10 pr-10"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    >
                      <option value="">Şehir seçiniz</option>
                      {cities.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-stone/50" size={16} />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-stone" htmlFor="cemetery">
                      Mezarlık Adı
                    </label>
                    <input
                      id="cemetery"
                      type="text"
                      className="input-field"
                      placeholder="ör. Zincirlikuyu Mezarlığı"
                      value={cemeteryName}
                      onChange={(e) => setCemeteryName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-stone" htmlFor="plot">
                      Ada / Parsel / Mezar No
                    </label>
                    <input
                      id="plot"
                      type="text"
                      className="input-field"
                      placeholder="ör. Ada 12, Parsel 45, Mezar 7"
                      value={plotInfo}
                      onChange={(e) => setPlotInfo(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone" htmlFor="date">
                    Tercih Edilen Tarih *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone/50" size={16} />
                    <input
                      id="date"
                      type="date"
                      min={new Date().toISOString().slice(0, 10)}
                      className="input-field pl-10"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Package */}
            <div className="card">
              <h3 className="text-base font-bold text-ink flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald text-white text-xs font-black">3</span>
                Paket Seçimi *
              </h3>
              <p className="mt-1 text-xs text-muted">Bir paket seçin</p>
              <div className="mt-4 grid gap-3">
                {packages.map((pkg) => {
                  const Icon = pkg.icon;
                  const active = selectedPackage === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPackage(pkg.id)}
                      className={[
                        'flex items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-150',
                        active
                          ? 'border-emerald bg-emerald-light ring-1 ring-emerald/30'
                          : 'border-line bg-white hover:border-sage/40 hover:bg-parchment',
                      ].join(' ')}
                    >
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${active ? 'bg-emerald' : pkg.iconBg}`}>
                        <Icon className={active ? 'text-white' : pkg.iconColor} size={20} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className={`text-sm font-bold ${active ? 'text-emerald' : 'text-ink'}`}>
                            {pkg.label}
                          </p>
                          {pkg.popular && (
                            <span className="rounded-full bg-gold px-2 py-0.5 text-2xs font-bold text-white">Popüler</span>
                          )}
                        </div>
                        <p className="text-xs text-muted mt-0.5">{pkg.sublabel}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`text-base font-black ${active ? 'text-emerald' : 'text-ink'}`}>
                          {pkg.price.toLocaleString('tr-TR')} ₺
                        </p>
                      </div>
                      <div className={[
                        'h-5 w-5 shrink-0 rounded-full border-2 transition-all',
                        active ? 'border-emerald bg-emerald' : 'border-line',
                      ].join(' ')}>
                        {active && (
                          <svg viewBox="0 0 20 20" fill="white" className="h-full w-full">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Notes */}
            <div className="card">
              <h3 className="text-base font-bold text-ink flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald text-white text-xs font-black">4</span>
                Ek Notlar
              </h3>
              <div className="mt-4">
                <div className="relative">
                  <MessageSquare className="absolute left-3.5 top-3.5 text-stone/50" size={16} />
                  <textarea
                    className="input-field min-h-[100px] pl-10 pt-3 resize-none"
                    placeholder="Özel istekleriniz, mezarın konumu veya ek bilgiler varsa buraya yazabilirsiniz..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={4}
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={formState === 'submitting' || !selectedPackage}
              className={[
                'btn-primary w-full justify-center py-4 text-base',
                formState === 'submitting' ? 'opacity-70 cursor-not-allowed' : '',
              ].join(' ')}
            >
              {formState === 'submitting' ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Sipariş oluşturuluyor...
                </>
              ) : formState === 'error' ? (
                <>
                  <Send size={18} />
                  Tekrar Dene
                </>
              ) : (
                <>
                  <Send size={18} />
                  {session ? 'Talebi Oluştur ve Öde' : 'Devam Et'}
                </>
              )}
            </button>

            {formState === 'error' && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                Talebiniz iletilirken bir sorun oluştu. Lütfen tekrar deneyin veya bizi arayın: <a href="tel:08500000000" className="font-bold">0850 000 00 00</a>
              </div>
            )}
          </form>

          {/* Right — Price summary */}
          <div className="space-y-4">
            {/* Price card */}
            <div className="sticky top-24 card">
              <h3 className="text-base font-bold text-ink">Fiyat Özeti</h3>

              <div className="mt-4">
                {(() => {
                  const Icon = selectedPkg.icon;
                  return (
                    <div className={`flex items-center gap-3 rounded-2xl p-3 ${selectedPkg.iconBg}`}>
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/60`}>
                        <Icon className={selectedPkg.iconColor} size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-ink">{selectedPkg.label}</p>
                        <p className="text-xs text-muted">{selectedPkg.sublabel}</p>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="mt-4 border-t border-line pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Hizmet bedeli</span>
                  <span className="font-semibold text-ink">{subtotal.toLocaleString('tr-TR')} ₺</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Platform hizmet bedeli (%20)</span>
                  <span className="font-semibold text-ink">{platformFee.toLocaleString('tr-TR')} ₺</span>
                </div>
                <div className="flex justify-between rounded-2xl bg-emerald-light px-3 py-2.5">
                  <span className="font-bold text-emerald">Toplam</span>
                  <span className="font-black text-emerald">{total.toLocaleString('tr-TR')} ₺</span>
                </div>
              </div>

              {/* Trust notes */}
              <div className="mt-4 space-y-2">
                {[
                  'Ödeme hizmet onayından sonra alınır',
                  'Doğrulanmış hizmet veren güvencesi',
                  'Fotoğraflı teslim kanıtı',
                ].map((note) => (
                  <div key={note} className="flex items-center gap-2 text-xs text-muted">
                    <CheckCircle2 className="shrink-0 text-emerald" size={13} />
                    {note}
                  </div>
                ))}
              </div>
            </div>

            {/* Dua note */}
            <div className="rounded-3xl border border-gold/20 bg-gold-light p-5">
              <p className="text-xs font-medium text-stone leading-6 italic text-center">
                "Kim bir Müslüman kardeşinin ihtiyacını giderirse, Allah da onun ihtiyacını giderir."
              </p>
              <p className="mt-2 text-center text-2xs font-semibold text-bark">
                — Hz. Muhammed (s.a.v.)
              </p>
            </div>

            {/* Contact */}
            <div className="card text-center">
              <p className="text-sm font-semibold text-ink">Sorunuz mu var?</p>
              <p className="mt-1 text-xs text-muted">Hemen arayın, size yardımcı olalım.</p>
              <a href="tel:08500000000" className="mt-3 flex items-center justify-center gap-2 text-sm font-bold text-emerald">
                <Phone size={15} />
                0850 000 00 00
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
