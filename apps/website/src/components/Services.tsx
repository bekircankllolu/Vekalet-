import { useEffect, useRef } from 'react';
import { Sparkles, HandHeart, Flower2, Camera, Gift, CheckCircle2, ArrowRight } from 'lucide-react';

const services = [
  {
    icon: Sparkles,
    title: 'Mezar Temizliği',
    description:
      'Mezar taşı, çevresi ve zemin özenle temizlenir. Biriken yaprak, toz ve yabani otlar alınır. Kabrin genel görünümü itinalı biçimde düzenlenir.',
    price: '500',
    duration: '45–60 dk',
    includes: ['Taş yüzey temizliği', 'Çevre düzenleme', 'Yabani ot temizleme', 'Genel bakım'],
    accent: 'emerald',
    popular: false,
  },
  {
    icon: HandHeart,
    title: 'Fatiha ve Dua',
    description:
      'Hizmet verenimiz kabir başında El-Fatiha okur, geçmişleriniz için dua eder. Tüm süreç video ile belgelenerek size iletilir.',
    price: '300',
    duration: '15–20 dk',
    includes: ['El-Fatiha okunması', 'Kabir duası', 'Video belgeleme', 'Konum kaydı'],
    accent: 'gold',
    popular: true,
  },
  {
    icon: Flower2,
    title: 'Çiçek Bırakma',
    description:
      'Taze çiçekler mezara özenle yerleştirilir. Çiçek türü tercihlerinize göre belirlenir; gül, karanfil veya mevsim çiçekleri seçilebilir.',
    price: '200',
    duration: '15 dk',
    includes: ['Taze çiçek temini', 'Özenli yerleştirme', 'Fotoğraflı kanıt', 'Seçim esnekliği'],
    accent: 'emerald',
    popular: false,
  },
  {
    icon: Camera,
    title: 'Fotoğraf / Video Kanıtı',
    description:
      'Her hizmet, zaman damgalı fotoğraf ve videolarla belgelenir. Konum bilgisi de eklenerek platformda güvenle saklanan kanıtlar size iletilir.',
    price: '100',
    duration: 'Tüm süreç',
    includes: ['Zaman damgalı fotoğraflar', 'Konum kaydı', 'Güvenli saklama', 'Anlık bildirim'],
    accent: 'sage',
    popular: false,
  },
  {
    icon: Gift,
    title: 'Bayram Paketi',
    description:
      'Dini bayramlar öncesinde özel hazırlanmış komple bakım paketi. Temizlik, çiçek bırakma ve dua hizmetleri bir arada, özel bayram indirimiyle.',
    price: '900',
    duration: '90–120 dk',
    includes: ['Tam mezar temizliği', 'Taze çiçek', 'Fatiha ve dua', 'Komple belgeleme'],
    accent: 'gold',
    popular: false,
    badge: 'Bayram Özel',
  },
];

const accentMap: Record<string, { bg: string; text: string; border: string; tagBg: string; tagText: string }> = {
  emerald: {
    bg: 'bg-emerald-light',
    text: 'text-emerald',
    border: 'border-emerald/20',
    tagBg: 'bg-emerald-light',
    tagText: 'text-emerald',
  },
  gold: {
    bg: 'bg-gold-light',
    text: 'text-gold',
    border: 'border-gold/20',
    tagBg: 'bg-gold-light',
    tagText: 'text-gold',
  },
  sage: {
    bg: 'bg-emerald-light',
    text: 'text-sage',
    border: 'border-sage/20',
    tagBg: 'bg-parchment',
    tagText: 'text-stone',
  },
};

const defaultAccent = accentMap.emerald!;

export function Services() {
  const revealRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { threshold: 0.08 },
    );
    const els = revealRef.current?.querySelectorAll('.reveal');
    els?.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="hizmetler" ref={revealRef} className="bg-cream py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="reveal mx-auto max-w-2xl text-center">
          <span className="section-label">Hizmetlerimiz</span>
          <h2 className="section-title mt-3">
            Her İhtiyaca Uygun{' '}
            <span className="text-emerald">Kabir Bakım Hizmeti</span>
          </h2>
          <p className="section-subtitle mt-4">
            Sevdiklerinize olan saygı ve sevginizi en iyi şekilde ifade etmeniz için kapsamlı
            hizmet seçeneklerimiz hazır. Tek tek ya da birlikte tercih edebilirsiniz.
          </p>
        </div>

        {/* Services grid */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => {
            const Icon = service.icon;
            const accent = accentMap[service.accent] ?? defaultAccent;
            return (
              <div
                key={service.title}
                className={[
                  'reveal card-hover relative flex flex-col',
                  `reveal-delay-${Math.min(i + 1, 4)}`,
                  service.popular ? 'ring-2 ring-gold/40' : '',
                ].join(' ')}
              >
                {/* Popular badge */}
                {service.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold px-4 py-1 text-xs font-bold text-white shadow-sm">
                      En Çok Tercih Edilen
                    </span>
                  </div>
                )}
                {/* Bayram badge */}
                {service.badge && (
                  <div className="absolute -top-3 right-4">
                    <span className="inline-flex items-center rounded-full bg-gold-light px-3 py-1 text-xs font-bold text-gold border border-gold/20">
                      {service.badge}
                    </span>
                  </div>
                )}

                {/* Icon */}
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${accent.bg}`}>
                  <Icon className={accent.text} size={24} />
                </div>

                {/* Content */}
                <div className="mt-4 flex-1">
                  <h3 className="text-lg font-bold text-ink">{service.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{service.description}</p>

                  {/* Includes */}
                  <ul className="mt-4 space-y-1.5">
                    {service.includes.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-sm text-stone">
                        <CheckCircle2 className="shrink-0 text-emerald" size={14} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Footer */}
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                  <div>
                    <span className="text-2xl font-bold text-ink">{service.price}₺</span>
                    <span className="ml-1 text-xs text-muted">başlangıç</span>
                  </div>
                  <span className={`tag ${accent.tagBg} ${accent.tagText}`}>
                    {service.duration}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Custom package card */}
          <div className="reveal reveal-delay-4 card flex flex-col items-center justify-center bg-gradient-to-br from-emerald/5 to-emerald/10 text-center border-emerald/20 border-2 border-dashed">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-light">
              <Gift className="text-emerald" size={26} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-ink">Özel Paket Oluşturun</h3>
            <p className="mt-2 text-sm text-muted leading-6">
              İhtiyaçlarınıza özel bir bakım paketi oluşturmak için bizimle iletişime geçin.
            </p>
            <a href="#talep-formu" className="btn-primary mt-5 text-sm py-2.5">
              Paket Oluştur
              <ArrowRight size={15} />
            </a>
          </div>
        </div>

        {/* Bottom note */}
        <div className="reveal mt-12 rounded-3xl border border-gold/20 bg-gold-light px-6 py-5 text-center">
          <p className="text-sm font-semibold text-stone">
            <span className="font-bold text-gold-700 mr-1" style={{ color: '#A07030' }}>Not:</span>
            Tüm hizmetlerimiz, dini hassasiyetlere uygun, saygılı ve özenli biçimde gerçekleştirilmektedir.
            Hizmet verenlerimiz Müslüman hassasiyetlerine ve kabir ziyareti adabına hakim kişilerden oluşmaktadır.
          </p>
        </div>
      </div>
    </section>
  );
}
