import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Plus, Trash2, ArrowRight, ChevronDown } from 'lucide-react';
import {
  addServiceArea,
  deleteServiceArea,
  listServiceAreas,
  type ServiceArea,
} from '../lib/api';
import { TURKISH_CITIES } from '../lib/cities';

export function ProviderOnboarding() {
  const navigate = useNavigate();
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function load() {
    listServiceAreas()
      .then(setAreas)
      .catch((err) => setError(err instanceof Error ? err.message : 'Bölgeler alınamadı.'));
  }

  useEffect(load, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!city) return;
    setError(null);
    setBusy(true);
    try {
      await addServiceArea({ city, district: district.trim() || undefined });
      setCity('');
      setDistrict('');
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bölge eklenemedi.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(areaId: string) {
    await deleteServiceArea(areaId);
    load();
  }

  return (
    <section className="mx-auto max-w-xl px-4 py-24">
      <h1 className="font-display text-2xl font-bold text-ink">Hizmet Bölgeleriniz</h1>
      <p className="mt-1 text-sm text-muted">
        Hangi şehirlerde hizmet verebileceğinizi ekleyin. Yakındaki işler bu bölgelere göre
        listelenir.
      </p>

      <form onSubmit={handleAdd} className="card mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone" htmlFor="city">
            Şehir *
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
              {TURKISH_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-stone/50" size={16} />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone" htmlFor="district">
            İlçe (opsiyonel)
          </label>
          <input
            id="district"
            className="input-field"
            placeholder="ör. Alanya"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
          />
        </div>

        {error && <p className="text-sm text-red-700">{error}</p>}

        <button type="submit" disabled={busy} className="btn-primary w-full justify-center py-3">
          <Plus size={18} />
          {busy ? 'Ekleniyor...' : 'Bölge Ekle'}
        </button>
      </form>

      {areas.length > 0 && (
        <div className="mt-6 space-y-2">
          {areas.map((area) => (
            <div key={area.id} className="card flex items-center justify-between py-3">
              <div className="flex items-center gap-2">
                <MapPin className="text-sage" size={16} />
                <span className="text-sm font-semibold text-ink">
                  {area.city}
                  {area.district ? ` / ${area.district}` : ''}
                </span>
              </div>
              <button
                onClick={() => handleDelete(area.id)}
                className="text-stone/50 transition-colors hover:text-red-600"
                aria-label="Bölgeyi sil"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => navigate('/saglayici/isler')}
        disabled={areas.length === 0}
        className="btn-primary mt-8 w-full justify-center py-3 disabled:opacity-50"
      >
        İşleri Gör
        <ArrowRight size={18} />
      </button>
    </section>
  );
}
