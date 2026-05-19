insert into public.services (name, description, base_price_kurus)
values
  ('Mezar Temizleme', 'Mezar taşı ve çevresinin özenli temizliği.', 50000),
  ('Çiçek Bırakma', 'Mezara taze çiçek bırakılması.', 30000),
  ('Dua Okuma (Fatiha)', 'Kabir başında Fatiha okunması ve video ile belgelenmesi.', 20000),
  ('Fotoğraf/Video Belgeleme', 'Hizmet sonrası fotoğraf veya kısa video paylaşımı.', 10000)
on conflict do nothing;

insert into public.service_addons (name, price_kurus)
values
  ('Ekstra çiçek', 15000),
  ('Mum', 5000),
  ('Temizlik malzemesi', 7500)
on conflict do nothing;
