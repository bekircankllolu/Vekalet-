import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Bell,
  Briefcase,
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  ClipboardCheck,
  Clock,
  CreditCard,
  Flower2,
  Gift,
  HandHeart,
  Home,
  Image,
  Leaf,
  LocateFixed,
  Map,
  MapPin,
  Menu,
  MessageCircle,
  Navigation,
  Plus,
  Route,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Star,
  Send,
  Upload,
  UserRound,
  WalletCards,
} from 'lucide-react';

type Page =
  | 'home'
  | 'graves'
  | 'graveForm'
  | 'services'
  | 'schedule'
  | 'summary'
  | 'payment'
  | 'success'
  | 'requests'
  | 'proof'
  | 'map'
  | 'messages'
  | 'notifications'
  | 'providerJobs'
  | 'providerActive'
  | 'earnings'
  | 'profile';

type Role = 'seeker' | 'provider';

const graves = [
  {
    id: 'ahmet',
    name: 'Merhum Ahmet Yılmaz',
    cemetery: 'Zincirlikuyu Mezarlığı',
    city: 'İstanbul',
    plot: 'Ada: 12   Parsel: 45   Mezar: 12',
  },
  {
    id: 'fatma',
    name: 'Merhume Fatma Yılmaz',
    cemetery: 'Alanya Belediye Mezarlığı',
    city: 'Antalya',
    plot: 'Kapı 2, sol yol, 4. sıra',
  },
];

const services = [
  {
    id: 'clean',
    title: 'Mezar Temizliği',
    price: 500,
    text: 'Taş yüzeyi, çevre düzeni ve genel temizlik',
    icon: Sparkles,
  },
  {
    id: 'dua',
    title: 'Fatiha Okunması',
    price: 300,
    text: 'Kabir başında saygıyla yerine getirilir',
    icon: HandHeart,
  },
  {
    id: 'flower',
    title: 'Çiçek Bırakma',
    price: 200,
    text: 'Taze çiçek teslimi ve yerleştirme',
    icon: Flower2,
  },
  {
    id: 'proof',
    title: 'Fotoğraf / Video Kanıtı',
    price: 100,
    text: 'Zaman ve konum bilgisiyle teslim kanıtı',
    icon: Camera,
  },
  {
    id: 'package',
    title: 'Bayram Paketi',
    price: 900,
    text: 'Temizlik, çiçek ve dua birlikte',
    icon: Gift,
  },
];

const requests = [
  { no: '#TLP-2024-0157', status: 'Yolda', date: 'Bugün 10:42', service: 'Temizlik + Fatiha', total: 960 },
  { no: '#TLP-2024-0148', status: 'Tamamlandı', date: '12 Mayıs', service: 'Çiçek + Fotoğraf', total: 720 },
  { no: '#TLP-2024-0132', status: 'Onaylandı', date: '28 Nisan', service: 'Bayram Paketi', total: 1080 },
];

const providerJobs = [
  { id: 'PJ-204', cemetery: 'Alanya Belediye Mezarlığı', distance: '2,4 km', service: 'Temizlik + Fatiha', payout: 800 },
  { id: 'PJ-205', cemetery: 'Oba Mezarlığı', distance: '5,1 km', service: 'Çiçek + Kanıt', payout: 420 },
];

const seekerNav = [
  { page: 'home', label: 'Ana Sayfa', icon: Home },
  { page: 'map', label: 'Harita', icon: Map },
  { page: 'requests', label: 'Talepler', icon: ScrollText },
  { page: 'messages', label: 'Mesajlar', icon: MessageCircle },
  { page: 'profile', label: 'Profil', icon: UserRound },
] satisfies Array<{ page: Page; label: string; icon: typeof Home }>;

const providerNav = [
  { page: 'providerJobs', label: 'Yakın İşler', icon: Briefcase },
  { page: 'providerActive', label: 'İşim', icon: Route },
  { page: 'messages', label: 'Mesajlar', icon: MessageCircle },
  { page: 'earnings', label: 'Kazancım', icon: Banknote },
  { page: 'profile', label: 'Profil', icon: UserRound },
] satisfies Array<{ page: Page; label: string; icon: typeof Home }>;

export function App() {
  const [role, setRole] = useState<Role>('seeker');
  const [page, setPage] = useState<Page>('home');
  const [selectedGraveId, setSelectedGraveId] = useState(graves[0]!.id);
  const [selectedServices, setSelectedServices] = useState(['clean', 'dua', 'proof']);
  const [schedule, setSchedule] = useState('Yarın 10:00 - 12:00');
  const [paymentReceived, setPaymentReceived] = useState(false);
  const [messageDraft, setMessageDraft] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, from: 'Hizmet veren', text: 'Mezarlığa doğru yola çıktım. Varınca konum kaydı alacağım.', time: '10:38' },
    { id: 2, from: 'Siz', text: 'Teşekkür ederim. Çiçeğin mezar taşının sol tarafına bırakılması mümkün mü?', time: '10:40' },
  ]);

  const selectedGrave = graves.find((item) => item.id === selectedGraveId) ?? graves[0]!;
  const subtotal = useMemo(
    () =>
      services
        .filter((service) => selectedServices.includes(service.id))
        .reduce((sum, service) => sum + service.price, 0),
    [selectedServices],
  );
  const platformFee = Math.round(subtotal * 0.2);
  const total = subtotal + platformFee;

  const navigate = (next: Page) => setPage(next);
  const setMode = (nextRole: Role) => {
    setRole(nextRole);
    setPage(nextRole === 'provider' ? 'providerJobs' : 'home');
  };

  const toggleService = (id: string) => {
    setSelectedServices((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };
  const sendMessage = () => {
    const text = messageDraft.trim();
    if (!text) return;
    setMessages((current) => [...current, { id: Date.now(), from: 'Siz', text, time: 'Şimdi' }]);
    setMessageDraft('');
  };

  return (
    <main className="min-h-screen bg-[#f5efe4] px-4 py-6 text-[#1f241d] md:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[420px_1fr]">
        <PhoneFrame>
          <ScreenHeader
            page={page}
            role={role}
            onBack={() => navigate(role === 'provider' ? 'providerJobs' : 'home')}
            onMenu={() => navigate(role === 'provider' ? 'providerJobs' : 'graves')}
            onNotifications={() => navigate('notifications')}
          />

          <section className="screen-scroll">
            {page === 'home' && (
              <HomeScreen
                selectedGrave={selectedGrave}
                onCreate={() => navigate('graves')}
                onOpenProof={() => navigate('proof')}
                onOpenMap={() => navigate('map')}
                onOpenMessages={() => navigate('messages')}
              />
            )}
            {page === 'graves' && (
              <GravesScreen
                selectedGraveId={selectedGraveId}
                onSelect={(id) => {
                  setSelectedGraveId(id);
                  navigate('services');
                }}
                onAdd={() => navigate('graveForm')}
              />
            )}
            {page === 'graveForm' && <GraveFormScreen onSave={() => navigate('services')} />}
            {page === 'services' && (
              <ServicesScreen
                selectedGrave={selectedGrave}
                selectedServices={selectedServices}
                subtotal={subtotal}
                onToggle={toggleService}
                onContinue={() => navigate('schedule')}
              />
            )}
            {page === 'schedule' && (
              <ScheduleScreen schedule={schedule} onSelect={setSchedule} onContinue={() => navigate('summary')} />
            )}
            {page === 'summary' && (
              <SummaryScreen
                selectedGrave={selectedGrave}
                selectedServices={selectedServices}
                schedule={schedule}
                subtotal={subtotal}
                platformFee={platformFee}
                total={total}
                onPay={() => navigate('payment')}
              />
            )}
            {page === 'payment' && <PaymentScreen total={total} onConfirm={() => { setPaymentReceived(true); navigate('success'); }} />}
            {page === 'success' && <SuccessScreen total={total} onRequests={() => navigate('requests')} onNotifications={() => navigate('notifications')} />}
            {page === 'requests' && <RequestsScreen onOpenProof={() => navigate('proof')} onOpenMessages={() => navigate('messages')} />}
            {page === 'proof' && <ProofScreen selectedGrave={selectedGrave} onOpenMessages={() => navigate('messages')} />}
            {page === 'map' && <MapScreen selectedGraveId={selectedGraveId} onSelect={(id) => { setSelectedGraveId(id); navigate('graves'); }} />}
            {page === 'messages' && <MessagesScreen messages={messages} draft={messageDraft} onDraft={setMessageDraft} onSend={sendMessage} role={role} />}
            {page === 'notifications' && <NotificationsScreen paymentReceived={paymentReceived} total={total} onMessages={() => navigate('messages')} />}
            {page === 'providerJobs' && <ProviderJobsScreen onAccept={() => navigate('providerActive')} />}
            {page === 'providerActive' && <ProviderActiveScreen onComplete={() => navigate('proof')} onOpenMessages={() => navigate('messages')} />}
            {page === 'earnings' && <EarningsScreen />}
            {page === 'profile' && <ProfileScreen role={role} onRoleChange={setMode} />}
          </section>

          <BottomNav current={page} items={role === 'provider' ? providerNav : seekerNav} onNavigate={navigate} />
        </PhoneFrame>

        <aside className="hidden content-start gap-5 lg:grid">
          <div className="rounded-[28px] border border-[#ded5c6] bg-white/75 p-7 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#6f8a45]">Vekalet Ön İzleme</p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight">Uçtan uca mobil prototip</h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#615b51]">
              Talep oluşturma, fiyat özeti, ödeme onayı, kanıt teslimi, harita, mesajlaşma ve hizmet veren iş akışı
              aynı ekranda test edilebilir hale getirildi.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setMode('seeker')}
                className={modeButton(role === 'seeker')}
              >
                Talep sahibi modu
              </button>
              <button
                onClick={() => setMode('provider')}
                className={modeButton(role === 'provider')}
              >
                Hizmet veren modu
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <InfoTile title="Saygılı Dil" text="Dua ve hizmet metinleri ticari tondan uzak, sade ve mahremiyetli." />
            <InfoTile title="Güven Akışı" text="Hizmet veren doğrulaması, konum, zaman damgası ve kanıt galerisi görünür." />
            <InfoTile title="Test Edilebilir" text="Ana akışlar butonlarla gezilebilir ve konsol hatası olmadan çalışır." />
          </div>
        </aside>
      </div>
    </main>
  );
}

function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[420px] rounded-[42px] border border-[#ded5c6] bg-[#fffdf8] p-3 shadow-[0_24px_80px_rgba(58,45,25,0.18)]">
      <div className="relative overflow-hidden rounded-[34px] border border-[#ebe4d8] bg-[#fffdf8]">
        <div className="flex h-10 items-center justify-between px-7 pt-3 text-sm font-extrabold">
          <span>9:41</span>
          <span className="h-6 w-20 rounded-full bg-black" />
          <span>{'▰▰'}</span>
        </div>
        {children}
      </div>
    </div>
  );
}

function ScreenHeader({
  page,
  role,
  onBack,
  onMenu,
  onNotifications,
}: {
  page: Page;
  role: Role;
  onBack: () => void;
  onMenu: () => void;
  onNotifications: () => void;
}) {
  const titles: Record<Page, string> = {
    home: 'Vekalet',
    graves: 'Mezar Seçimi',
    graveForm: 'Mezar Ekle',
    services: 'Hizmet Seçimi',
    schedule: 'Zaman Seçimi',
    summary: 'Talep Özeti',
    payment: 'Ödeme',
    success: 'Talep Alındı',
    requests: 'Taleplerim',
    proof: 'Kanıt ve Teslim',
    map: 'Mezarlık Haritası',
    messages: 'Mesajlar',
    notifications: 'Bildirimler',
    providerJobs: 'Yakın İşler',
    providerActive: 'Aktif İş',
    earnings: 'Kazancım',
    profile: 'Profil',
  };
  const isRoot = role === 'provider'
    ? ['providerJobs', 'providerActive', 'earnings', 'messages', 'profile'].includes(page)
    : ['home', 'map', 'graves', 'requests', 'messages', 'profile'].includes(page);

  return (
    <header className="flex h-20 items-center justify-between border-b border-[#eee7da] px-6">
      <button
        className="grid h-10 w-10 place-items-center rounded-full text-[#26391f] transition hover:bg-[#f3edde]"
        onClick={isRoot ? onMenu : onBack}
        aria-label={isRoot ? 'Menü' : 'Geri'}
      >
        {isRoot ? <Menu size={22} /> : <ArrowLeft size={23} />}
      </button>
      <div className="flex min-w-0 items-center gap-2">
        {page === 'home' && <Leaf className="text-[#315d26]" size={29} />}
        <h2 className="truncate text-xl font-extrabold tracking-tight">{titles[page]}</h2>
      </div>
      <button
        onClick={onNotifications}
        className="grid h-10 w-10 place-items-center rounded-full text-[#26391f] transition hover:bg-[#f3edde]"
        aria-label="Bildirimler"
      >
        {page === 'proof' ? <ShieldCheck size={22} /> : <Bell size={22} />}
      </button>
    </header>
  );
}

function HomeScreen({
  selectedGrave,
  onCreate,
  onOpenProof,
  onOpenMap,
  onOpenMessages,
}: {
  selectedGrave: (typeof graves)[number];
  onCreate: () => void;
  onOpenProof: () => void;
  onOpenMap: () => void;
  onOpenMessages: () => void;
}) {
  return (
    <div className="grid gap-5 px-5 py-5">
      <div>
        <p className="text-xl font-bold">Hoş geldiniz</p>
        <p className="mt-1 text-sm leading-6 text-[#6b6358]">Sevdikleriniz için, gönül rahatlığıyla.</p>
      </div>

      <NoticeCard icon={ShieldCheck} title="Doğrulanmış hizmet veren" text="Kimlik ve hizmet alanı kontrol edilmiş hizmet veren yolda." />

      <div className="grid grid-cols-2 gap-3">
        <button onClick={onOpenMap} className="flex min-h-24 flex-col justify-between rounded-[18px] border border-[#e8dfd1] bg-white p-4 text-left shadow-sm">
          <Map className="text-[#315d26]" size={26} />
          <span className="font-extrabold">Mezarlıkları Haritada Gör</span>
        </button>
        <button onClick={onOpenMessages} className="flex min-h-24 flex-col justify-between rounded-[18px] border border-[#e8dfd1] bg-white p-4 text-left shadow-sm">
          <MessageCircle className="text-[#315d26]" size={26} />
          <span className="font-extrabold">Hizmet Verenle Yazış</span>
        </button>
      </div>

      <div className="rounded-[22px] border border-[#e8dfd1] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-extrabold">Aktif Talep</h3>
          <span className="rounded-full bg-[#f1eee7] px-3 py-1 text-xs font-bold">#TLP-2024-0157</span>
        </div>
        <CemeteryVisual className="mt-4 h-44" />
        <div className="mx-auto -mt-6 flex w-max items-center gap-2 rounded-xl bg-[#315d26] px-4 py-2 text-sm font-extrabold text-white shadow-lg">
          <HandHeart size={18} />
          Temizlik + Fatiha
        </div>
        <div className="mt-5 grid gap-2 border-b border-[#eee7da] pb-4 text-sm">
          <div className="flex items-center gap-2">
            <MapPin size={18} className="text-[#315d26]" />
            <span>{selectedGrave.cemetery}</span>
          </div>
          <p className="pl-7 text-[#6b6358]">{selectedGrave.plot}</p>
        </div>
        <div className="mt-4 grid grid-cols-3 items-start text-center text-xs text-[#6b6358]">
          <TimelineStep done label="Kabul Edildi" time="10:15" />
          <TimelineStep active label="Yolda" time="10:42" />
          <TimelineStep label="Tamamlandı" />
        </div>
        <button onClick={onOpenProof} className="mt-5 flex h-14 w-full items-center justify-between rounded-2xl border border-[#e8dfd1] px-4 text-left font-bold transition hover:bg-[#faf6ed]">
          Detayları Gör
          <ChevronRight size={21} />
        </button>
      </div>

      <button onClick={onCreate} className="h-14 rounded-2xl bg-[#315d26] text-base font-extrabold text-white shadow-[0_10px_22px_rgba(49,93,38,0.28)] transition hover:bg-[#274d1e]">
        Yeni Talep Oluştur
      </button>
    </div>
  );
}

function GravesScreen({ selectedGraveId, onSelect, onAdd }: { selectedGraveId: string; onSelect: (id: string) => void; onAdd: () => void }) {
  return (
    <div className="grid gap-4 px-5 py-5">
      <StepPill current={1} total={5} label="Talep oluşturma" />
      {graves.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect(item.id)}
          className={cardClass(selectedGraveId === item.id)}
        >
          <div className="flex gap-4">
            <CemeteryVisual className="h-24 w-24 shrink-0" compact />
            <div className="grid content-center gap-1">
              <p className="text-lg font-extrabold">{item.name}</p>
              <p className="text-sm text-[#5f584f]">{item.cemetery}</p>
              <p className="flex items-center gap-2 text-sm text-[#5f584f]">
                <MapPin size={16} />
                {item.city}
              </p>
            </div>
          </div>
        </button>
      ))}
      <button onClick={onAdd} className="flex h-14 items-center justify-center gap-2 rounded-2xl border border-dashed border-[#b8aa95] bg-[#fffaf0] font-extrabold text-[#315d26]">
        <Plus size={20} />
        Yeni Mezar Bilgisi Ekle
      </button>
    </div>
  );
}

function GraveFormScreen({ onSave }: { onSave: () => void }) {
  return (
    <div className="grid gap-4 px-5 py-5">
      <StepPill current={1} total={5} label="Mezar bilgisi" />
      <Field label="Merhum / merhume adı" value="Ahmet Yılmaz" />
      <Field label="Mezarlık" value="Zincirlikuyu Mezarlığı" />
      <Field label="Şehir / ilçe" value="İstanbul / Şişli" />
      <Field label="Ada, parsel, mezar no" value="Ada 12, Parsel 45, Mezar 12" />
      <div className="rounded-[20px] border border-[#e8dfd1] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="font-extrabold">Konum pini</span>
          <span className="rounded-full bg-[#edf4e8] px-3 py-1 text-xs font-extrabold text-[#315d26]">Konum hazır</span>
        </div>
        <div className="mt-3 grid h-36 place-items-center rounded-2xl bg-[#eef1e7] text-[#315d26]">
          <LocateFixed size={34} />
          <span className="text-sm font-bold">Haritadan konum seç</span>
        </div>
      </div>
      <button onClick={onSave} className="h-14 rounded-2xl bg-[#315d26] font-extrabold text-white">Kaydet ve Devam Et</button>
    </div>
  );
}

function ServicesScreen({
  selectedGrave,
  selectedServices,
  subtotal,
  onToggle,
  onContinue,
}: {
  selectedGrave: (typeof graves)[number];
  selectedServices: string[];
  subtotal: number;
  onToggle: (id: string) => void;
  onContinue: () => void;
}) {
  return (
    <div className="grid gap-4 px-5 py-5">
      <StepPill current={2} total={5} label="Hizmet seçimi" />
      <MiniGraveCard item={selectedGrave} />
      {services.map((service) => {
        const Icon = service.icon;
        const selected = selectedServices.includes(service.id);
        return (
          <button key={service.id} onClick={() => onToggle(service.id)} className={serviceClass(selected)}>
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#f8f4ea] text-[#3f4c28]">
              <Icon size={34} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-extrabold">
                {service.title} <span className="ml-2 text-[#315d26]">{money(service.price)}</span>
              </span>
              <span className="mt-1 block text-sm leading-5 text-[#5f584f]">{service.text}</span>
            </span>
            <span className={checkClass(selected)}>
              <Check size={19} />
            </span>
          </button>
        );
      })}
      <StickyAction meta={`Ara toplam ${money(subtotal)}`} label="Devam Et" onClick={onContinue} />
    </div>
  );
}

function ScheduleScreen({ schedule, onSelect, onContinue }: { schedule: string; onSelect: (value: string) => void; onContinue: () => void }) {
  const slots = ['Yarın 10:00 - 12:00', 'Yarın 14:00 - 16:00', 'Cuma 09:00 - 11:00', 'Hafta sonu 11:00 - 13:00'];
  return (
    <div className="grid gap-4 px-5 py-5">
      <StepPill current={3} total={5} label="Zaman aralığı" />
      <NoticeCard icon={CalendarDays} title="Esnek zaman seçimi" text="Hizmet veren bu aralıkta mezarlıkta olur ve başlangıçta konum kaydı alınır." />
      {slots.map((slot) => (
        <button key={slot} onClick={() => onSelect(slot)} className={cardClass(schedule === slot)}>
          <div className="flex items-center gap-4">
            <Clock className="text-[#315d26]" size={24} />
            <div>
              <p className="font-extrabold">{slot}</p>
              <p className="mt-1 text-sm text-[#6b6358]">Müsait hizmet veren aranacak</p>
            </div>
          </div>
        </button>
      ))}
      <StickyAction meta={schedule} label="Özete Geç" onClick={onContinue} />
    </div>
  );
}

function SummaryScreen({
  selectedGrave,
  selectedServices,
  schedule,
  subtotal,
  platformFee,
  total,
  onPay,
}: {
  selectedGrave: (typeof graves)[number];
  selectedServices: string[];
  schedule: string;
  subtotal: number;
  platformFee: number;
  total: number;
  onPay: () => void;
}) {
  const chosen = services.filter((service) => selectedServices.includes(service.id));
  return (
    <div className="grid gap-4 px-5 py-5">
      <StepPill current={4} total={5} label="Kontrol ve onay" />
      <MiniGraveCard item={selectedGrave} />
      <SummaryBlock title="Seçilen hizmetler">
        {chosen.map((service) => (
          <PriceRow key={service.id} label={service.title} value={money(service.price)} />
        ))}
      </SummaryBlock>
      <SummaryBlock title="Zaman">
        <div className="flex items-center gap-3 text-sm font-bold text-[#3d3934]">
          <CalendarDays className="text-[#315d26]" size={20} />
          {schedule}
        </div>
      </SummaryBlock>
      <SummaryBlock title="Fiyat özeti">
        <PriceRow label="Hizmet bedeli" value={money(subtotal)} />
        <PriceRow label="Platform hizmet bedeli" value={money(platformFee)} />
        <div className="mt-3 border-t border-[#eee7da] pt-3">
          <PriceRow label="Ödenecek toplam" value={money(total)} strong />
        </div>
      </SummaryBlock>
      <NoticeCard icon={ShieldCheck} title="Mahremiyet ve saygı" text="Kanıt görselleri sadece talep sahibi tarafından görülür." />
      <StickyAction meta={`Toplam ${money(total)}`} label="Ödemeye Geç" onClick={onPay} />
    </div>
  );
}

function PaymentScreen({ total, onConfirm }: { total: number; onConfirm: () => void }) {
  return (
    <div className="grid gap-4 px-5 py-5">
      <StepPill current={5} total={5} label="Ödeme" />
      <div className="rounded-[24px] bg-[#315d26] p-5 text-white shadow-[0_18px_35px_rgba(49,93,38,0.28)]">
        <p className="text-sm font-bold opacity-80">iyzico güvenli ödeme</p>
        <p className="mt-3 text-4xl font-extrabold">{money(total)}</p>
        <p className="mt-2 text-sm opacity-80">Kart bilgileriniz platformda saklanmaz.</p>
      </div>
      <Field label="Kart sahibi" value="Bekir Yılmaz" />
      <Field label="Kart numarası" value="**** **** **** 4242" />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Son kullanma" value="12/29" />
        <Field label="CVC" value="***" />
      </div>
      <button onClick={onConfirm} className="h-16 rounded-2xl bg-[#315d26] text-lg font-extrabold text-white shadow-[0_10px_22px_rgba(49,93,38,0.28)]">
        Güvenli Ödemeyi Tamamla
      </button>
    </div>
  );
}

function SuccessScreen({ total, onRequests, onNotifications }: { total: number; onRequests: () => void; onNotifications: () => void }) {
  return (
    <div className="grid min-h-[650px] content-center gap-5 px-5 py-5 text-center">
      <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-[#315d26] text-white">
        <Check size={48} />
      </div>
      <div>
        <h3 className="text-2xl font-extrabold">Talebiniz alındı</h3>
        <p className="mt-3 text-sm leading-6 text-[#6b6358]">
          Ödemeniz alındı. Uygun hizmet veren bulunduğunda kabul bilgisi ve zaman çizelgesi size bildirilecek.
        </p>
      </div>
      <div className="rounded-[18px] border border-[#e8dfd1] bg-white p-4 text-left shadow-sm">
        <p className="font-extrabold">Ödeme alındı bildirimi</p>
        <p className="mt-1 text-sm text-[#6b6358]">{money(total)} tutarındaki ödeme güvenli şekilde alındı.</p>
      </div>
      <button onClick={onNotifications} className="h-14 rounded-2xl border border-[#315d26] font-extrabold text-[#315d26]">Bildirimleri Gör</button>
      <button onClick={onRequests} className="h-14 rounded-2xl bg-[#315d26] font-extrabold text-white">Talebi Takip Et</button>
    </div>
  );
}

function RequestsScreen({ onOpenProof, onOpenMessages }: { onOpenProof: () => void; onOpenMessages: () => void }) {
  return (
    <div className="grid gap-4 px-5 py-5">
      {requests.map((request) => (
        <button key={request.no} onClick={onOpenProof} className="rounded-[20px] border border-[#e8dfd1] bg-white p-4 text-left shadow-sm transition hover:border-[#315d26]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-extrabold">{request.no}</p>
              <p className="mt-2 text-sm text-[#5f584f]">{request.service}</p>
              <p className="mt-1 text-sm text-[#5f584f]">{request.date}</p>
            </div>
            <span className="rounded-full bg-[#edf4e8] px-3 py-1 text-xs font-extrabold text-[#315d26]">{request.status}</span>
          </div>
          <div className="mt-4 flex gap-2">
            <span className="rounded-full bg-[#f2ecdf] px-3 py-1 text-xs font-bold text-[#5f584f]">Kanıtı gör</span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onOpenMessages();
              }}
              className="rounded-full bg-[#edf4e8] px-3 py-1 text-xs font-extrabold text-[#315d26]"
            >
              Mesaj yaz
            </button>
          </div>
        </button>
      ))}
    </div>
  );
}

function ProofScreen({ selectedGrave, onOpenMessages }: { selectedGrave: (typeof graves)[number]; onOpenMessages: () => void }) {
  const checks = [
    { title: 'Fotoğraflar yüklendi', text: '3 fotoğraf başarıyla eklendi', icon: Image },
    { title: 'Konum doğrulandı', text: 'Konum hizmet alanıyla eşleşti', icon: MapPin },
    { title: 'Hizmet tamamlandı', text: 'Tüm işlemler eksiksiz yapıldı', icon: ClipboardCheck },
  ];

  return (
    <div className="grid gap-5 px-5 py-5">
      <div className="relative overflow-hidden rounded-[22px]">
        <CemeteryVisual className="h-96" large />
        <div className="absolute left-4 top-4 flex items-center gap-2 rounded-xl bg-[#315d26]/90 px-3 py-2 text-sm font-extrabold text-white">
          <ShieldCheck size={18} />
          Konum Doğrulandı
        </div>
        <button className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-xl bg-black/62 px-4 py-3 text-sm font-extrabold text-white backdrop-blur">
          <Camera size={19} />
          Kanıt Galerisi
        </button>
      </div>
      <MiniGraveCard item={selectedGrave} />
      <div className="rounded-[22px] border border-[#e8dfd1] bg-white p-4 shadow-sm">
        <h3 className="text-xl font-extrabold">Teslim Kontrol Listesi</h3>
        <div className="mt-4 grid gap-3">
          {checks.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-4 rounded-2xl border border-[#eee7da] p-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#315d26] text-white">
                  <Check size={23} />
                </span>
                <Icon className="text-[#3f4c28]" size={27} />
                <span>
                  <span className="block font-extrabold">{item.title}</span>
                  <span className="text-sm text-[#6b6358]">{item.text}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <button onClick={onOpenMessages} className="h-14 rounded-2xl border border-[#315d26] font-extrabold text-[#315d26]">
        Hizmet Verenle Mesajlaş
      </button>
      <button className="h-16 rounded-2xl bg-[#315d26] text-lg font-extrabold text-white shadow-[0_10px_22px_rgba(49,93,38,0.28)]">
        Teslimi Onayla
      </button>
    </div>
  );
}

function MapScreen({ selectedGraveId, onSelect }: { selectedGraveId: string; onSelect: (id: string) => void }) {
  return (
    <div className="grid gap-4 px-5 py-5">
      <NoticeCard icon={Map} title="Mezarlık haritası" text="Kayıtlı mezarlar ve hizmet verenlerin kapsadığı mezarlıklar harita üzerinde gösterilir." />
      <div className="cemetery-map">
        <div className="map-road map-road-one" />
        <div className="map-road map-road-two" />
        {graves.map((item, index) => (
          <button
            key={item.id}
            onClick={() => onSelect(item.id)}
            className={[
              'map-marker',
              index === 0 ? 'left-[23%] top-[30%]' : 'left-[62%] top-[58%]',
              selectedGraveId === item.id ? 'map-marker-active' : '',
            ].join(' ')}
            aria-label={`Haritada ${item.cemetery} pini`}
          >
            <MapPin size={20} />
          </button>
        ))}
      </div>
      {graves.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect(item.id)}
          className={cardClass(selectedGraveId === item.id)}
          aria-label={item.cemetery}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-extrabold">{item.cemetery}</p>
              <p className="mt-1 text-sm text-[#6b6358]">{item.city} · {item.plot}</p>
            </div>
            <span className="rounded-full bg-[#edf4e8] px-3 py-1 text-xs font-extrabold text-[#315d26]">Seç</span>
          </div>
        </button>
      ))}
    </div>
  );
}

function MessagesScreen({
  messages,
  draft,
  onDraft,
  onSend,
  role,
}: {
  messages: Array<{ id: number; from: string; text: string; time: string }>;
  draft: string;
  onDraft: (value: string) => void;
  onSend: () => void;
  role: Role;
}) {
  const contact = role === 'provider' ? 'Talep sahibi Bekir Y.' : 'Hizmet veren Ayşe K.';
  return (
    <div className="grid min-h-[690px] grid-rows-[auto_1fr_auto] gap-4 px-5 py-5">
      <div className="rounded-[20px] border border-[#e8dfd1] bg-white p-4 shadow-sm">
        <p className="font-extrabold">{contact}</p>
        <p className="mt-1 text-sm text-[#6b6358]">Görüşme sadece bu talep için saklanır.</p>
      </div>
      <div className="grid content-end gap-3">
        {messages.map((message) => {
          const mine = message.from === 'Siz';
          return (
            <div key={message.id} className={mine ? 'justify-self-end' : 'justify-self-start'}>
              <div className={mine ? 'message-bubble message-bubble-mine' : 'message-bubble'}>
                <p className="text-xs font-extrabold opacity-70">{message.from}</p>
                <p className="mt-1 text-sm leading-5">{message.text}</p>
                <p className="mt-1 text-[11px] opacity-60">{message.time}</p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex gap-2 rounded-[18px] border border-[#e8dfd1] bg-white p-2 shadow-sm">
        <input
          value={draft}
          onChange={(event) => onDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') onSend();
          }}
          placeholder="Mesajınızı yazın"
          className="min-w-0 flex-1 rounded-2xl bg-[#f8f4ea] px-4 text-sm font-bold outline-none"
        />
        <button onClick={onSend} className="grid h-12 w-12 place-items-center rounded-2xl bg-[#315d26] text-white" aria-label="Mesaj gönder">
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}

function NotificationsScreen({ paymentReceived, total, onMessages }: { paymentReceived: boolean; total: number; onMessages: () => void }) {
  const items = [
    paymentReceived
      ? { title: 'Ödeme alındı', text: `${money(total)} tutarındaki ödemeniz güvenli şekilde alındı.`, icon: CreditCard }
      : { title: 'Ödeme bekleniyor', text: 'Talep oluşturmak için ödeme adımını tamamlayın.', icon: CreditCard },
    { title: 'Hizmet veren yolda', text: 'Konum kaydı hizmet başladığında alınacak.', icon: Route },
    { title: 'Mesajınız var', text: 'Hizmet veren talep detayları için size yazdı.', icon: MessageCircle },
  ];

  return (
    <div className="grid gap-4 px-5 py-5">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button key={item.title} onClick={item.title === 'Mesajınız var' ? onMessages : undefined} className="flex gap-4 rounded-[18px] border border-[#e8dfd1] bg-white p-4 text-left shadow-sm">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#edf4e8] text-[#315d26]">
              <Icon size={24} />
            </span>
            <span>
              <span className="block font-extrabold">{item.title}</span>
              <span className="mt-1 block text-sm leading-5 text-[#6b6358]">{item.text}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ProviderJobsScreen({ onAccept }: { onAccept: () => void }) {
  return (
    <div className="grid gap-4 px-5 py-5">
      <NoticeCard icon={ShieldCheck} title="Hizmet veren doğrulandı" text="Kimlik onaylı hesabınızla bölgenizdeki talepleri kabul edebilirsiniz." />
      {providerJobs.map((job) => (
        <button key={job.id} onClick={onAccept} className="rounded-[20px] border border-[#e8dfd1] bg-white p-4 text-left shadow-sm transition hover:border-[#315d26]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-lg font-extrabold">{job.cemetery}</p>
              <p className="mt-2 text-sm text-[#5f584f]">{job.service}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-[#5f584f]">
                <Route size={16} />
                {job.distance}
              </p>
            </div>
            <span className="rounded-full bg-[#edf4e8] px-3 py-1 text-xs font-extrabold text-[#315d26]">{money(job.payout)}</span>
          </div>
        </button>
      ))}
    </div>
  );
}

function ProviderActiveScreen({ onComplete, onOpenMessages }: { onComplete: () => void; onOpenMessages: () => void }) {
  return (
    <div className="grid gap-4 px-5 py-5">
      <MiniGraveCard item={graves[1]!} />
      <SummaryBlock title="İş adımları">
        <ProviderStep done icon={Check} title="Talep kabul edildi" text="Saat 10:15" />
        <ProviderStep done icon={LocateFixed} title="Konum kaydı alındı" text="Konum doğrulandı" />
        <ProviderStep icon={Upload} title="Kanıt yükle" text="Fotoğraf veya kısa video ekleyin" />
      </SummaryBlock>
      <button className="h-14 rounded-2xl border border-[#315d26] font-extrabold text-[#315d26]">
        Fotoğraf / Video Yükle
      </button>
      <button onClick={onOpenMessages} className="h-14 rounded-2xl border border-[#315d26] font-extrabold text-[#315d26]">
        Talep Sahibiyle Mesajlaş
      </button>
      <button onClick={onComplete} className="h-16 rounded-2xl bg-[#315d26] text-lg font-extrabold text-white">
        Hizmeti Tamamla
      </button>
    </div>
  );
}

function EarningsScreen() {
  return (
    <div className="grid gap-4 px-5 py-5">
      <div className="rounded-[24px] bg-[#315d26] p-5 text-white shadow-[0_18px_35px_rgba(49,93,38,0.28)]">
        <p className="text-sm font-bold opacity-80">Bekleyen kazancınız</p>
        <p className="mt-3 text-4xl font-extrabold">{money(2420)}</p>
        <p className="mt-2 text-sm opacity-80">Onaylanan talepler banka transferine hazır olur.</p>
      </div>
      <PriceRow label="Bu hafta tamamlanan" value="4 hizmet" />
      <PriceRow label="Ortalama puan" value="4,8 / 5" />
      <PriceRow label="Son transfer" value={money(1800)} />
    </div>
  );
}

function ProfileScreen({ role, onRoleChange }: { role: Role; onRoleChange: (role: Role) => void }) {
  return (
    <div className="grid gap-4 px-5 py-5">
      <div className="rounded-[22px] border border-[#e8dfd1] bg-white p-5 shadow-sm">
        <p className="text-xl font-extrabold">Bekir Y.</p>
        <p className="mt-1 text-sm text-[#6b6358]">Telefon doğrulandı</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button onClick={() => onRoleChange('seeker')} className={modeButton(role === 'seeker')}>Talep Sahibi</button>
          <button onClick={() => onRoleChange('provider')} className={modeButton(role === 'provider')}>Hizmet Veren</button>
        </div>
      </div>
      <ProfileRow icon={ShieldCheck} title="KVKK ve açık rıza" text="Onay metinleri kayıt altında" />
      <ProfileRow icon={WalletCards} title="IBAN ve ödeme" text="Hizmet veren ödemeleri için doğrulama bekliyor" />
      <ProfileRow icon={Star} title="Güven puanı" text="Kimlik, hizmet alanı ve yorumlar birlikte değerlendirilir" />
    </div>
  );
}

function BottomNav({
  current,
  items,
  onNavigate,
}: {
  current: Page;
  items: Array<{ page: Page; label: string; icon: typeof Home }>;
  onNavigate: (page: Page) => void;
}) {
  return (
    <nav
      className="grid border-t border-[#eee7da] bg-white/92 px-1 py-3"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = current === item.page;
        return (
          <button
            key={item.page}
            onClick={() => onNavigate(item.page)}
            className={[
              'grid min-h-14 place-items-center gap-1 rounded-2xl text-[10px] font-bold transition',
              active ? 'text-[#315d26]' : 'text-[#3d3934] hover:bg-[#f7f1e6]',
            ].join(' ')}
          >
            <Icon size={24} fill={active ? '#315d26' : 'none'} />
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

function CemeteryVisual({ className = '', compact = false, large = false }: { className?: string; compact?: boolean; large?: boolean }) {
  return (
    <div className={`cemetery-visual ${className}`}>
      <div className="tree tree-left" />
      <div className="tree tree-right" />
      <div className={large ? 'stone stone-large' : compact ? 'stone stone-compact' : 'stone'}>
        <span>AHMET YILMAZ</span>
        <small>1945 - 2018</small>
        <em>RUHUNA FATİHA</em>
      </div>
      <div className="flowers" />
      <div className="vase" />
    </div>
  );
}

function MiniGraveCard({ item }: { item: (typeof graves)[number] }) {
  return (
    <div className="rounded-[18px] border border-[#e8dfd1] bg-white p-3 shadow-sm">
      <div className="flex gap-4">
        <CemeteryVisual className="h-28 w-28 shrink-0" compact />
        <div className="grid content-center gap-2">
          <p className="text-lg font-extrabold">{item.name}</p>
          <p className="text-[#504b43]">{item.cemetery}</p>
          <p className="flex items-center gap-2 text-sm text-[#504b43]">
            <MapPin size={17} />
            {item.city}
          </p>
        </div>
      </div>
    </div>
  );
}

function TimelineStep({ done, active, label, time }: { done?: boolean; active?: boolean; label: string; time?: string }) {
  return (
    <div className="relative grid justify-items-center gap-2">
      <span className={['z-10 grid h-10 w-10 place-items-center rounded-full border-4 border-white shadow-sm', done || active ? 'bg-[#315d26] text-white' : 'bg-white text-[#c8bfb1]'].join(' ')}>
        {done ? <Check size={22} /> : active ? <Navigation size={19} /> : null}
      </span>
      <span className="font-bold text-[#2b2a27]">{label}</span>
      {time && <span>{time}</span>}
    </div>
  );
}

function NoticeCard({ icon: Icon, title, text }: { icon: typeof ShieldCheck; title: string; text: string }) {
  return (
    <div className="flex gap-3 rounded-[18px] border border-[#e8dfd1] bg-[#fffaf0] p-4 shadow-sm">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#edf4e8] text-[#315d26]">
        <Icon size={23} />
      </span>
      <span>
        <span className="block font-extrabold">{title}</span>
        <span className="mt-1 block text-sm leading-5 text-[#6b6358]">{text}</span>
      </span>
    </div>
  );
}

function StepPill({ current, total, label }: { current: number; total: number; label: string }) {
  return (
    <div className="flex items-center justify-between rounded-full bg-[#f2ecdf] px-4 py-2 text-xs font-extrabold text-[#5f584f]">
      <span>{label}</span>
      <span>{current}/{total}</span>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <label className="grid gap-2 rounded-[18px] border border-[#e8dfd1] bg-white p-4 shadow-sm">
      <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#7a7165]">{label}</span>
      <input className="w-full bg-transparent text-base font-bold outline-none" value={value} readOnly />
    </label>
  );
}

function SummaryBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[20px] border border-[#e8dfd1] bg-white p-4 shadow-sm">
      <h3 className="mb-3 font-extrabold">{title}</h3>
      <div className="grid gap-2">{children}</div>
    </div>
  );
}

function PriceRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={['flex items-center justify-between text-sm', strong ? 'text-lg font-extrabold' : 'font-bold text-[#5f584f]'].join(' ')}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function StickyAction({ meta, label, onClick }: { meta: string; label: string; onClick: () => void }) {
  return (
    <div className="sticky bottom-0 -mx-5 bg-gradient-to-t from-[#fffdf8] via-[#fffdf8] px-5 pb-5 pt-2">
      <div className="mb-3 text-center text-sm font-bold text-[#5f584f]">{meta}</div>
      <button onClick={onClick} className="h-16 w-full rounded-2xl bg-[#315d26] text-lg font-extrabold text-white shadow-[0_10px_22px_rgba(49,93,38,0.28)] transition hover:bg-[#274d1e]">
        {label}
      </button>
    </div>
  );
}

function ProviderStep({ done, icon: Icon, title, text }: { done?: boolean; icon: typeof Check; title: string; text: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[#eee7da] p-3">
      <span className={['grid h-10 w-10 place-items-center rounded-full', done ? 'bg-[#315d26] text-white' : 'bg-[#f5efe4] text-[#315d26]'].join(' ')}>
        <Icon size={22} />
      </span>
      <span>
        <span className="block font-extrabold">{title}</span>
        <span className="text-sm text-[#6b6358]">{text}</span>
      </span>
    </div>
  );
}

function InfoTile({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[22px] border border-[#ded5c6] bg-white/72 p-5 shadow-sm">
      <p className="font-extrabold">{title}</p>
      <p className="mt-2 text-sm leading-6 text-[#615b51]">{text}</p>
    </div>
  );
}

function ProfileRow({ icon: Icon, title, text }: { icon: typeof ShieldCheck; title: string; text: string }) {
  return (
    <div className="flex items-center gap-4 rounded-[18px] border border-[#e8dfd1] bg-white p-4 shadow-sm">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#f6f1e8] text-[#315d26]">
        <Icon size={24} />
      </span>
      <span>
        <span className="block font-extrabold">{title}</span>
        <span className="text-sm text-[#6b6358]">{text}</span>
      </span>
    </div>
  );
}

function money(value: number) {
  return `${value.toLocaleString('tr-TR')}₺`;
}

function cardClass(selected: boolean) {
  return [
    'rounded-[20px] border bg-white p-4 text-left shadow-sm transition',
    selected ? 'border-[#315d26] ring-1 ring-[#315d26]' : 'border-[#e8dfd1] hover:border-[#315d26]',
  ].join(' ');
}

function serviceClass(selected: boolean) {
  return [
    'flex min-h-24 items-center gap-4 rounded-[18px] border bg-white p-4 text-left shadow-sm transition',
    selected ? 'border-[#315d26] ring-1 ring-[#315d26]' : 'border-[#e8dfd1] hover:border-[#cdbf9e]',
  ].join(' ');
}

function checkClass(selected: boolean) {
  return [
    'grid h-8 w-8 shrink-0 place-items-center rounded-full border',
    selected ? 'border-[#315d26] bg-[#315d26] text-white' : 'border-[#d2c8b9] text-transparent',
  ].join(' ');
}

function modeButton(active: boolean) {
  return [
    'rounded-2xl px-4 py-3 text-sm font-extrabold transition',
    active ? 'bg-[#315d26] text-white shadow-sm' : 'border border-[#d8cdbc] bg-white text-[#315d26]',
  ].join(' ');
}

