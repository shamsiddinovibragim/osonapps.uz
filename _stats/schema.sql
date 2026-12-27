-- osonapps.uz statistikasi (Cloudflare D1, baza nomi: osonapps-stats).
-- Har bir qator - bir kunlik yig'indi (shaxsiy ma'lumot, IP, cookie saqlanmaydi).
--   kind = 'pv'    sahifa ko'rish,          k = sahifa yo'li (/ru/cad/)
--   kind = 'visit' tashrif (tashqaridan kirish), k = kirilgan sahifa, ref = qayerdan kelgan (domen)
--   kind = 'dl'    yuklab olish,            k = cad | pdf | bumbu, ref = sayt tili (uz/ru/en/tg)
--   kind = 'upd'   BUMBU ichidan yangilanish, k = bumbu, ref = versiya
--   kind = 'game'  BUMBU signali,           k = yangi | kun | ochildi | daqiqa (n - daqiqalar), ref = versiya
-- day - Toshkent vaqti bo'yicha (UTC+5), YYYY-MM-DD.
CREATE TABLE IF NOT EXISTS hits (
  day TEXT NOT NULL,
  kind TEXT NOT NULL,
  k TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT '',
  ref TEXT NOT NULL DEFAULT '',
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, kind, k, country, ref)
);
CREATE INDEX IF NOT EXISTS hits_kind_day ON hits (kind, day);

-- Panelga noto'g'ri kirish urinishlari (k - IP'ning kunlik xeshi, n - soni, t - oyna boshlangan vaqt, unix)
CREATE TABLE IF NOT EXISTS auth_fail (
  k TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  t INTEGER NOT NULL
);
