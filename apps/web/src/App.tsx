import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  ClipboardCheck,
  Flower2,
  HandHeart,
  Leaf,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  WalletCards,
} from 'lucide-react';

const services = [
  { id: 'clean', title: 'Kabir temizliği', price: 500, icon: Sparkles },
  { id: 'dua', title: 'Fatiha ve dua', price: 300, icon: HandHeart },
  { id: 'flower', title: 'Çiçek bırakma', price: 200, icon: Flower2 },
  { id: 'proof', title: 'Fotoğraf kanıtı', price: 100, icon: Camera },
];

const steps = [
  'Mezarlık ve kabir bilgisi alınır.',
  'Doğrulanmış hizmet veren görevlendirilir.',
  'Fotoğraf, konum ve zaman bilgisiyle teslim kanıtı paylaşılır.',
];

const reviews = [
  {
    name: 'Merve K.',
    city: 'İstanbul',
    text: 'Antalya’daki aile mezarımız için talep oluşturdum. Fotoğraflar ve mesaj akışı çok güven verdi.',
  },
  {
    name: 'Ahmet S.',
    city: 'Ankara',
    text: 'Bayram öncesi yoğunlukta bile saat aralığı netti. Ödeme ve teslim onayı sade ilerledi.',
  },
];

export function App() {
  const [selected, setSelected] = useState(['clean', 'dua', 'proof']);
  const [city, setCity] = useState('İstanbul');

  const total = useMemo(
    () => services.filter((service) => selected.includes(service.id)).reduce((sum, service) => sum + service.price, 0),
    [selected],
  );

  const toggleService = (id: string) => {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  return (
    <main className="min-h-screen bg-[#f8f3ea] text-[#241f19]">
      <header className="sticky top-0 z-40 border-b border-[#e7dccb] bg-[#fffdf8]/92 backdrop-blur">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 md:px-8">
          <a href="#hero" className="flex items-center gap-3 font-extrabold" aria-label="Vekalet ana sayfa">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-leaf text-white">
              <Leaf size={24} />
            </span>
            <span className="text-xl">Vekalet</span>
          </a>
          <nav className="hidden items-center gap-7 text-sm font-bold text-[#61584f] md:flex">
            <a href="#services">Hizmetler</a>
            <a href="#process">Süreç</a>
            <a href="#trust">Güven</a>
            <a href="#contact">İletişim</a>
          </nav>
          <div className="flex items-center gap-2">
            <a
              href="#request"
              className="hidden rounded-full bg-leaf px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#274d1e] sm:inline-flex"
            >
              Talep oluştur
            </a>
            <button className="grid h-11 w-11 place-items-center rounded-full border border-[#dccfbc] md:hidden" aria-label="Menü">
              <Menu size={21} />
            </button>
          </div>
        </div>
      </header>

      <section id="hero" className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-14 pt-10 md:grid-cols-[1.02fr_0.98fr] md:px-8 md:pb-20 md:pt-16">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d9cdbb] bg-white px-4 py-2 text-sm font-extrabold text-leaf">
              <ShieldCheck size={18} />
              Doğrulanmış hizmet veren ağı
            </div>
            <h1 className="mt-7 max-w-3xl text-4xl font-black leading-[1.06] tracking-normal text-[#211d18] sm:text-5xl lg:text-6xl">
              Uzaktaki sevdikleriniz için saygılı kabir bakım hizmeti
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#655c51]">
              Vekalet, kabir temizliği, dua, çiçek ve teslim kanıtı süreçlerini tek ekranda birleştirir. Talebi
              oluşturun, hizmeti takip edin, kanıtları güvenle görüntüleyin.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#request"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-leaf px-6 text-base font-extrabold text-white shadow-[0_14px_28px_rgba(49,93,38,0.26)] transition hover:bg-[#274d1e]"
              >
                Hemen talep oluştur
                <ArrowRight size={20} />
              </a>
              <a
                href="#process"
                className="inline-flex h-14 items-center justify-center rounded-full border border-[#cfc1ad] bg-white px-6 text-base font-extrabold text-[#332b23]"
              >
                Süreci incele
              </a>
            </div>
          </div>

          <div className="relative">
            <img
              src="/cemetery-care.svg"
              alt="Kabir bakım hizmeti yapılan sakin bir mezarlık alanı"
              className="h-auto w-full rounded-[28px] border border-[#e0d4c1] bg-white object-cover shadow-soft"
            />
            <div className="absolute bottom-5 left-5 right-5 grid gap-3 rounded-2xl border border-white/65 bg-white/92 p-4 shadow-soft backdrop-blur sm:left-auto sm:w-80">
              <div className="flex items-center justify-between gap-3">
                <span className="font-extrabold">Aktif teslim kanıtı</span>
                <span className="rounded-full bg-[#edf4e8] px-3 py-1 text-xs font-extrabold text-leaf">Onaylandı</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold text-[#675d51]">
                <ProofItem icon={Camera} label="3 fotoğraf" />
                <ProofItem icon={MapPin} label="Konum" />
                <ProofItem icon={CalendarDays} label="Saat" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="request" className="border-y border-[#e7dccb] bg-paper">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-[0.88fr_1.12fr] md:px-8">
          <div className="self-center">
            <p className="text-sm font-black uppercase tracking-[0.16em] text-moss">Talep paneli</p>
            <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">Hizmeti birkaç adımda planlayın</h2>
            <p className="mt-4 text-base leading-7 text-[#655c51]">
              Kullanıcı dostu form, fiyatı anında gösterir. Hizmet veren kabul ettiğinde mesaj, konum ve kanıt akışı aynı
              talep içinde tutulur.
            </p>
          </div>

          <div className="rounded-[24px] border border-line bg-white p-5 shadow-soft">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-extrabold text-[#655c51]">Mezarlık şehri</span>
                <span className="flex h-13 items-center justify-between rounded-2xl border border-line bg-[#fbf8f1] px-4 font-bold">
                  <select value={city} onChange={(event) => setCity(event.target.value)} className="w-full bg-transparent outline-none">
                    <option>İstanbul</option>
                    <option>Antalya</option>
                    <option>Ankara</option>
                    <option>İzmir</option>
                  </select>
                  <ChevronDown size={18} />
                </span>
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-extrabold text-[#655c51]">Tercih edilen zaman</span>
                <span className="flex h-13 items-center gap-3 rounded-2xl border border-line bg-[#fbf8f1] px-4 font-bold">
                  <CalendarDays size={19} className="text-leaf" />
                  Yarın 10:00 - 12:00
                </span>
              </label>
            </div>

            <div id="services" className="mt-5 grid gap-3 sm:grid-cols-2">
              {services.map((service) => {
                const Icon = service.icon;
                const active = selected.includes(service.id);
                return (
                  <button
                    key={service.id}
                    onClick={() => toggleService(service.id)}
                    className={[
                      'flex min-h-24 items-center gap-4 rounded-2xl border p-4 text-left transition',
                      active ? 'border-leaf bg-[#f4f8ef] ring-1 ring-leaf' : 'border-line bg-white hover:border-[#b8aa95]',
                    ].join(' ')}
                  >
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#fff7e8] text-leaf">
                      <Icon size={25} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-extrabold">{service.title}</span>
                      <span className="mt-1 block text-sm font-bold text-[#70675c]">{service.price.toLocaleString('tr-TR')} TL</span>
                    </span>
                    <span className={active ? 'check-dot check-dot-active' : 'check-dot'}>
                      {active && <Check size={16} />}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-col gap-4 rounded-2xl bg-[#2f2a24] p-5 text-white sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-bold text-white/70">{city} için tahmini hizmet bedeli</p>
                <p className="mt-1 text-3xl font-black">{total.toLocaleString('tr-TR')} TL</p>
              </div>
              <button className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-white px-5 font-extrabold text-[#241f19]">
                Devam et
                <ArrowRight size={19} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="process" className="mx-auto max-w-7xl px-5 py-14 md:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.16em] text-moss">Süreç</p>
            <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">Takibi kolay, dili özenli bir akış</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step} className="rounded-[20px] border border-line bg-white p-5 shadow-sm">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-leaf text-sm font-black text-white">{index + 1}</span>
                <p className="mt-5 font-extrabold leading-6">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="trust" className="bg-[#efe7d9]">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 md:grid-cols-3 md:px-8">
          <TrustCard icon={ShieldCheck} title="Kimlik doğrulama" text="Hizmet verenler kimlik ve bölge kontrollerinden geçirilir." />
          <TrustCard icon={WalletCards} title="Güvenli ödeme" text="Ödeme, teslim kanıtı ve onay akışı talep içinde takip edilir." />
          <TrustCard icon={MessageCircle} title="Tek talep mesajlaşması" text="Tüm konuşmalar ilgili hizmet kaydıyla birlikte saklanır." />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-5 py-14 md:grid-cols-2 md:px-8">
        {reviews.map((review) => (
          <article key={review.name} className="rounded-[22px] border border-line bg-white p-6 shadow-sm">
            <div className="flex gap-1 text-[#c88a3d]" aria-label="5 yıldız değerlendirme">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} size={18} fill="currentColor" />
              ))}
            </div>
            <p className="mt-4 text-lg leading-8 text-[#3a332b]">{review.text}</p>
            <p className="mt-5 font-black">{review.name}</p>
            <p className="text-sm font-bold text-[#70675c]">{review.city}</p>
          </article>
        ))}
      </section>

      <footer id="contact" className="border-t border-[#e7dccb] bg-[#211d18] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-leaf">
              <Leaf size={23} />
            </span>
            <div>
              <p className="text-lg font-black">Vekalet</p>
              <p className="text-sm text-white/66">Kabir bakım hizmetleri platformu</p>
            </div>
          </div>
          <div className="flex flex-col gap-3 text-sm font-bold text-white/78 sm:flex-row sm:items-center">
            <span className="inline-flex items-center gap-2">
              <Phone size={17} />
              0850 000 00 00
            </span>
            <span>destek@vekalet.app</span>
          </div>
        </div>
      </footer>
    </main>
  );
}

function ProofItem({ icon: Icon, label }: { icon: typeof Camera; label: string }) {
  return (
    <span className="grid gap-1 rounded-xl border border-[#eadfce] bg-white p-2">
      <Icon className="mx-auto text-leaf" size={18} />
      {label}
    </span>
  );
}

function TrustCard({ icon: Icon, title, text }: { icon: typeof ShieldCheck; title: string; text: string }) {
  return (
    <div className="rounded-[22px] border border-[#d8cbb9] bg-paper p-6 shadow-sm">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#edf4e8] text-leaf">
        <Icon size={25} />
      </span>
      <h3 className="mt-5 text-xl font-black">{title}</h3>
      <p className="mt-3 leading-7 text-[#655c51]">{text}</p>
    </div>
  );
}
