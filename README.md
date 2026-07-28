# PUSU

**Cyber Noir Mafia Tycoon** — Mafia RPG + Tycoon + Business Simulator + Economy Simulator + Strategy MMO.

React Native ile geliştirilen, App Store'da görülebilecek AAA kalitesinde premium bir mobil oyun istemcisi.

> **Tasarım Anayasası:** Referans mockup tek doğruluk kaynağıdır.
> Renk, spacing, radius, glow, blur, tipografi ve component hiyerarşisi birebir
> uygulanır. Yeni ekran üretilirken **önce mevcut componentler** kullanılır;
> yeni component ancak tasarım sistemine uyduğu doğrulandıktan sonra eklenir.

---

## Durum / Nerede Kaldık

### Tamamlanan temel

| # | Aşama | Durum |
|---|-------|-------|
| A | Proje iskeleti + tasarım token sistemi | ✅ |
| B | Ortak component kütüphanesi | ✅ |
| C | Navigasyon (floating blur bottom nav + native stack) | ✅ |
| D | Ekranlar 1–10 (+ Daha Fazlası hub'ı) | ✅ |
| E | Expo SDK 54'e geçiş + çalışan Bolt tüneli | ✅ |

### Ürün yol haritası

Aşağıdaki sıralama ürün önceliklendirmesidir. **Sırayla, faz faz ilerlenir.**
Her faz bitince bu tablo ve altındaki "Faz günlüğü" güncellenir.

| Faz | Kapsam | Durum |
|-----|--------|-------|
| **0** | **Veri katmanı sınırı — Supabase hazırlığı** | ✅ Tamam |
| **1** | Sinematik görsel sistemi + Netflix tarzı şirket kartları | ✅ Tamam |
| **2** | Dashboard genişletme (Battle Pass, üretim, haber, ekonomi) | ✅ Tamam |
| **P** | **Performans geçişi** (akıcılık şikayeti üzerine) | ✅ Tamam |
| **3** | Şirket detay sayfası — oyunun amiral gemisi ekranı | 🔜 Sıradaki |
| **4** | Ar-Ge teknoloji ağacı (liste değil, gerçek ağaç) | ⏳ |
| **5** | Holding sistemi | ⏳ |
| **6** | Şehir haritası büyütme (canlı cyberpunk şehir) | ⏳ |
| **7** | Profil — karakter renderı + ekipman | ⏳ |
| **8** | Banka (kredi risk puanı, gerçek bankacılık mantığı) | ⏳ |
| **9** | Borsa (mum grafiği, hacim, haber) | ⏳ |
| **10** | Karaborsa — çok daha karanlık, neon | ⏳ |
| **11** | Yeni sistemler (18 adet, alt gruplara bölünmüş) | ⏳ |

---

## Faz Planı — Detay

### Faz 0 — Veri katmanı sınırı ⚠️ ÖNCELİKLİ

**Neden senin sıralamandan önce:** Şu an ekranlar `src/data/mock.ts`'i
doğrudan import ediyor. Bunun üstüne 11 faz UI yığılırsa Supabase'e geçerken
20+ ekranı tek tek elden geçirmek gerekir. Sınırı **şimdi** çizmek bir günlük
iş; sonra çizmek haftalık.

- `GameSource` arayüzü — tüm veri erişiminin tek sözleşmesi (async)
- `mockSource` — mevcut mock verisiyle arayüzü karşılayan implementasyon
- `GameProvider` + `useGameState()` / `usePlayer()` / `useVenues()` hook'ları
- Ekranlar `mock.ts` yerine hook'lardan okur
- Mutasyonlar (`collectIncome`, `upgradeVenue`, `startResearch`, `trade`)
  arayüz üzerinden geçer

**Supabase'e geçiş bundan sonra:** `supabaseSource.ts` yazılır, `GameProvider`
içindeki tek satır değişir. Ekranlara dokunulmaz.

### Faz 1 — Sinematik görsel sistemi

Şirket kartları "kart" olmaktan çıkıp **poster** olacak (Netflix mantığı).

- `VenueArt` — mekan türüne göre prosedürel sinematik sahne
  (otopark, gece kulübü, kumarhane, restoran, fabrika, lojistik, yazılım,
  ar-ge, banka, rafineri, liman, veri merkezi …)
- Her sahne: katmanlı siluet + neon tabela + ışık huzmeleri + vignette,
  tone sisteminden renklenir
- Kartın üst ~%40'ı görsel, altına gradient scrim, üzerine başlık
- **Gerçek görsel geldiğinde:** `Venue.artwork?: {uri}` alanı doluysa
  prosedürel sahne yerine o basılır. Supabase Storage URL'i tek alan.

### Faz 2 — Dashboard genişletme
Günlük görevler (var) · Battle Pass · aktif araştırma (var) · aktif üretim ·
bekleyen gelir toplamı · son saldırılar · haber akışı · şehir ekonomisi.

### Faz 3 — Şirket detay sayfası
Büyük sinematik kapak · premium blur header · canlı istatistikler
(doluluk, personel, müşteri memnuniyeti, güvenlik, temizlik, VIP) ·
personel yönetimi · yükseltmeler · gelir grafikleri · animasyonlu ilerleme ·
büyük aksiyon butonları.

### Faz 4 — Ar-Ge teknoloji ağacı
Liste değil, gerçek ağaç: düğümler, bağlantı çizgileri, kilitli/açık
durumlar, ön koşullar. Clash of Clans laboratuvarı mantığı.

### Faz 5 — Holding
Servet · şirket sayısı · çalışan · CEO · alt şirketler hiyerarşisi.
Gerçekten holding hissi verecek.

### Faz 6 — Şehir haritası
Canlı, animasyonlu cyberpunk şehir. District'ler, oyuncular, mekanlar,
kontrol bölgeleri. Skia'ya geçiş burada olacak.

### Faz 7 — Profil
Karakter renderı (takım elbise, silah, saat, araba, malikane) · rozetler ·
ünvanlar.

### Faz 8 — Banka
Net servet · nakit · kasa · yatırım · krediler · **kredi risk puanı** ve
**çekilebilir kredi** — gerçek bankacılık mantığıyla.

### Faz 9 — Borsa
Canlı mum grafiği · hacim · son haberler · yükselen hisseler.

### Faz 10 — Karaborsa
Çok daha karanlık. Kasalar, silah, elmas, altın, kaçak elektronik,
uyuşturucu. Canlı fiyat.

### Faz 11 — Yeni sistemler

Tek fazda değil, üç dalgada:

| Dalga | Sistemler |
|-------|-----------|
| 11a — Suç döngüsü | Hastane · Hapishane · Polis · Avukat · Sigorta · Casusluk |
| 11b — Ticaret | Müzayede · Açık Pazar · Kargo · Depolar |
| 11c — Sanayi | Fabrikalar · Elektrik Santrali · Liman · Havalimanı · Reklam Ajansı · Veri Merkezi · Siber Güvenlik · Yapay Zekâ Merkezi |

---

## Faz Günlüğü

Her faz burada, ne yapıldığı ve nerede kalındığıyla kaydedilir.

### Faz 0 — Veri katmanı sınırı · ✅ Tamam

**Ne yapıldı**

| Dosya | Rol |
|-------|-----|
| `src/data/source.ts` | `GameSource` arayüzü + `GameSnapshot` + domain sonuç tipleri |
| `src/data/mockSource.ts` | Arayüzün in-memory implementasyonu |
| `src/data/GameProvider.tsx` | Provider + okuma hook'ları + aksiyonlar |
| `src/utils/refusal.ts` | Ret sebebi → Türkçe metin eşlemesi |

**Kurallar (bunlara uyulduğu sürece Supabase sorunsuz takılır)**

1. **Ekranlar `mock.ts` import etmez.** Sadece `@/data/GameProvider`
   hook'larından okur. 9 ekranın tamamı geçirildi.
2. **`GameSource`'un her metodu async.** Mock bile 180 ms gecikme simüle
   ediyor — böylece loading/disabled durumları geliştirme sırasında
   gerçekten test ediliyor, Supabase bağlanınca keşfedilmiyor.
3. **Veri katmanı sunum bilmez.** Mutasyonlar renk/ikon/metin döndürmez;
   makine-okunur `RefusalReason` döndürür. Sunucu bir toast tonu
   döndürmeyeceği için sözleşme baştan öyle kuruldu.
4. **Her mutasyon `patch` döner.** Provider onu snapshot'a uygular.
   Supabase'de bu, güncellenen satırların dönmesine birebir karşılık gelir.

**Mutasyonlar artık gerçek.** Gelir topla → `pending` sıfırlanır, kasa artar,
olay akışına düşer. Yükselt → seviye, saatlik gelir, doluluk ve bir sonraki
maliyet güncellenir. Suç işle → enerji düşer, XP artar, başarı `successRate`
ile hesaplanır. Al/sat → stok ve kasa değişir, komisyon uygulanır.

**Supabase'e geçiş adımları (ileride)**

```
1. src/data/supabaseSource.ts yaz — GameSource'u karşıla
2. App.tsx → <GameProvider source={supabaseSource}>
3. Bitti. Hiçbir ekrana dokunulmaz.
```

`GameSnapshot` alanları hedef tablo şemasıdır:

| Snapshot alanı | Supabase tablosu |
|----------------|------------------|
| `player` | `players` (1 satır, auth.uid ile) |
| `events` / `profileHistory` | `events` (player_id, created_at) |
| `crimes` | `crimes` (statik katalog) |
| `districts` + `cityControl` | `districts` + `district_control` |
| `venues` | `venues` (player_id FK) |
| `activeResearch` / `availableResearch` | `research` + `player_research` |
| `marketGoods` + `marketRefreshAt` | `market_goods` (fiyatlar cron ile tick) |
| `achievements` | `achievements` + `player_achievements` |
| `dailyTasks` / `quickActions` | `daily_tasks` / statik katalog |

Mutasyonlar Postgres fonksiyonu / Edge Function olmalı — istemci `cash`
kolonunu doğrudan yazamamalı. `RefusalReason` değerleri fonksiyonun hata
kodlarına birebir karşılık gelecek.

---

### Faz 1 — Sinematik görsel sistemi · ✅ Tamam

**Ne yapıldı**

| Dosya | Rol |
|-------|-----|
| `src/components/decor/scenes.ts` | 12 sahnenin geometrisi + paylaşılan ışıklandırma sabitleri |
| `src/components/decor/VenueArt.tsx` | Sahne renderer'ı — ışık, vignette, scrim |
| `src/components/VenuePosterCard.tsx` | Netflix tarzı poster kart |
| `src/components/Rating.tsx` | Yıldız derecelendirme (yarım yıldız destekli) |

**Sahneler (12)**
`parking` `nightclub` `casino` `restaurant` `factory` `logistics` `software`
`lab` `bank` `refinery` `port` `datacenter`

Her sahne 100×60 grid üzerinde dört katmandan kurulu:

```
sky     → ortam ışığı (tone'dan gelir, zeminde söner)
shapes  → siluet bantları: far → mid → near, açıktan koyuya
neon    → tone renginde parlayan çizgiler/dolgular
lights  → yumuşak nokta ışıklar + tavandan ışık huzmeleri
```

Zemin çizgisi her sahnede y≈48. **12 farklı mekanın tek sanat yönetimi gibi
görünmesini sağlayan şey bu ortaklık.**

**Işıklandırma tek yerden yönetiliyor** — `SCENE_LIGHTING`. Ortam ışığı
zemine varmadan sönüyor; kadrajın altında parlak kalan tek şey neon. Renkli
şekil değil, ışık kaynağı gibi okunmasının sebebi bu.

**Netflix kart yapısı**

```
┌────────────────────────┐
│  [ SİNEMATİK GÖRSEL ]  │ ← 148px, kartın ~%40'ı
│  SEVİYE 5    $360,000  │ ← köşe çipleri
│                        │
│  GECE KULÜBÜ           │ ← başlık scrim üzerinde
│  ★★★★★  EĞLENCE        │
├────────────────────────┤
│ SAATLİK  DOLULUK  PERS.│
│ $15,000    %95    25/30│
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓░░        │
│ [   GELİRİ TOPLA   ]   │ ← kartı terk etmeden topla
└────────────────────────┘
```

**Gerçek görsel geldiğinde ne olacak**

`Venue.artwork = {uri}` alanı dolduğu an prosedürel sahne devre dışı kalıyor,
yerine o görsel basılıyor — aynı scrim, aynı yerleşim, aynı kart. Supabase
Storage URL'i doğrudan bu alana yazılır. **Hiçbir ekran değişmez.**

**Doğrulama yöntemi:** sahneler körlemesine yazılmadı. `SCENE_LIGHTING` ve
`SCENES` başlıksız bir HTML önizlemesine derlenip Chromium ile ekran
görüntüsü alındı, üç tur bakılıp düzeltildi. İlk turda her şey fazla açıktı
(noir değil, gündüz gibi); ikinci turda otopark soyut şeritlere düşüyordu,
yazılım sahnesinde dikey dikiş vardı, kulüp kalabalığı scrim altında
kayboluyordu. Üçüncü tur bunları çözdü. Önizleme aracı da uygulama da aynı
`SCENE_LIGHTING` sabitlerini okuyor — yani bakılan şey ile gönderilen şey
aynı.

**Bilinen zayıflık:** `port` sahnesi hâlâ diğerlerinden daha soyut okunuyor.
Faz 11c'de o mekan gerçekten oyuna girdiğinde yeniden çizilecek.

---

### Faz 2 — Dashboard genişletme · ✅ Tamam

**Senin listendeki 8 madde**

| İstenen | Durum | Nasıl |
|---------|-------|-------|
| Günlük görevler | ✅ | Zaten vardı, yerinde korundu |
| Battle Pass | ✅ | Yeni `BattlePassCard` — yatay sezon rayı |
| Aktif araştırma | ✅ | "Devam Edenler" bölümüne taşındı |
| Aktif üretim | ✅ | Yeni `Production` modeli, `ProgressCard` ile |
| Bekleyen gelir | ✅ | En üstte, tek dokunuşla "Tümünü Topla" |
| Son saldırılar | ✅ | Yeni `Attack` modeli, süren saldırı nabız atar |
| Haber akışı | ✅ | Yeni `NewsCard` + yatay ray |
| Şehir ekonomisi | ✅ | Yeni `CityEconomy`, `StatsCard` rayı |

**Bölüm sırası aciliyete göre, ilginçliğe göre değil**

```
1  Oyuncu başlığı          kimlik + kaynaklar
2  Bekleyen gelir          ← ekrandaki en değerli dokunuş
3  Battle Pass             ilerleme kancası
4  Günlük görevler         ilerleme kancası
5  Devam Edenler           üretim + araştırma, canlı geri sayım
6  Son Saldırılar          savunma aciliyeti
7  Şehir Ekonomisi         dünya durumu
8  Haber Akışı             dünya rengi
9  Son Olaylar             oyuncu geçmişi
10 Hızlı Aksiyonlar        her zaman orada, o yüzden en altta
```

**Yeni component sadece 2 tane.** Tasarım anayasası gereği önce mevcut
sistemle çözülüp çözülemeyeceğine bakıldı:

- Şehir ekonomisi → `StatsCard` zaten işaretli değişim (`delta`) render
  ediyordu; yatay `ScrollView` içine dizmek yetti. **Yeni component yok.**
- Aktif üretim → `ProgressCard` zaten kendi geri sayımını yönetiyordu.
  **Yeni component yok.**
- Son saldırılar → `ListItem` + `Badge`. **Yeni component yok.**
- Battle Pass → gerçekten yeni bir desen (kilitli/alınabilir/alınmış
  düğümlerden oluşan yatay ray). `BattlePassCard` eklendi.
- Haber → gazete kupürü gibi okunması gerekiyordu, `ListItem` karşılamıyordu.
  `NewsCard` eklendi.

**Battle Pass detayları:** ray oyuncunun mevcut seviyesine otomatik ortalanır
— dashboard açıldığında seviye 1 değil, şu an alınabilir olan görünür. Düğüm
durumu etiket okumadan anlaşılır: alınmış sönük + tik, alınabilir kendi
tonunda parlar, kilitli gri, premium altın halkalı.

**Üç yeni mutasyon veri katmanından geçiyor** (Faz 0 kuralları korundu):
`collectAllIncome` · `claimBattlePassTier` · `collectProduction`.
Üç yeni ret sebebi eklendi: `not-ready`, `already-claimed`,
`premium-required`.

Fixture'lar üç yolu da ilk açılışta gösterilebilir yapıyor: seviye 24 ödülü
alınabilir, 25 premium (reddedilir), 26+ henüz gelmedi (reddedilir); bir
üretim koşusu tamamlanmış durumda başlıyor.

**Doğrulama:** `expo export` iOS 1413 modül · typecheck temiz · lint temiz.
Dashboard'ın görsel yoğunluğu telefonda kontrol edilmedi — 10 bölüm uzun bir
kaydırma, sıralamanın doğru hissettirip hissettirmediğini görmek gerek.

---

### Faz P — Performans geçişi · ✅ Tamam

Cihazda (iPhone 15 Pro Max) kasma bildirildi. Altı ayrı sebep bulundu.

#### ⚠️ 1. 120 Hz hiç açık değildi

iOS'ta ProMotion, `Info.plist`'te `CADisableMinimumFrameDurationOnPhone`
anahtarı yoksa **devreye girmez** — o anahtar olmadan 120 Hz cihazlar dahil
her şey 60 Hz'e kilitlenir. `app.json` → `ios.infoPlist` içine eklendi.

> **Expo Go'da bu fark görünmez.** Expo Go kendi `Info.plist`'i ile çalışır,
> bizim ayarımız uygulanmaz. 120 Hz'i doğrulamak için **development build**
> gerekiyor: `npx expo run:ios` veya EAS build.

#### 2. Her gradient bir SVG idi

`Gradient` primitivi `<Svg><Rect>` çiziyordu. Bu primitive her butonun, her
ilerleme çubuğunun, her kartın ve her ekranın arkasında — dashboard'da aynı
anda 15+ rasterize eden SVG view demekti.

`expo-linear-gradient`'e geçirildi: tek native gradient katmanı (iOS'ta
`CAGradientLayer`). **Props aynı kaldı, o yüzden tek dosya değişti ve tüm
uygulama düzeldi.** Tasarım sisteminin karşılığını verdiği yer burası.

#### 3. Kaydırılan içerikte 13 native blur

Şehir haritasında tek `ScrollView` içinde 13 blur yüzeyi vardı. Blur her
karede arkasını yeniden örneklemek zorunda.

`GlassSurface`'e `blur` anahtarı eklendi. **Kartlar artık varsayılan olarak
blur kullanmıyor**; gerçek blur sadece içeriğin *altından geçtiği* sabit
katmanlarda kaldı: tab bar, header, bottom sheet, dialog, toast.

Koyu zeminde bu görsel olarak neredeyse fark etmiyor — tint + beyaz film +
hairline zaten cam gibi okunuyor.

#### 4. 39 ikon gölgesi = 39 offscreen render geçişi

`Icon glow` sarmalayıcı View'a `shadowRadius` koyuyordu. iOS gölgeyi alfadan
türetmek için alt ağacı offscreen rasterize etmek zorunda.

Bloom artık **aynı SVG'nin içinde**, glyph'in altına çizilen kalın ve soluk
iki kopya olarak. Ek native view yok, offscreen geçiş yok.

#### 5. Kart gölgeleri de offscreen'e düşüyordu

`Lift` sarmalayıcısının arka planı yoktu, çocuğu ise `overflow: hidden`.
iOS gölge yolunu hesaplayamayıp her kartı offscreen çiziyordu. Sarmalayıcıya
opak dolgu + eşleşen radius verildi → yuvarlatılmış dikdörtgen hızlı yolu.
Cam kartlar dolgu olarak uygulama arka planını alıyor, böylece görünüm
bozulmuyor.

#### 6. Geri sayımlar saniyede bir tüm kartı yeniden çiziyordu

Dashboard'da 5 `ProgressCard` × saniyede 1 re-render, her biri SVG gradient
yeniden kuruyordu.

- İlerleme dolgusu artık **UI thread'de** doğrusal olarak süpürüyor
  (`ProgressBar.sweepMs`) — saniyede sıfır JS işi.
- Sayaç etiketi `CountdownLabel` adlı memoize edilmiş bir yaprağa taşındı;
  saniyede sadece bir `Text` düğümü yenileniyor.
- `ProgressCard`, `ListItem`, `StatsCard`, `NewsCard`, `VenuePosterCard`,
  `BattlePassCard` memoize edildi.

#### Ek düzeltmeler

- Header'ın blur katmanı artık opacity animasyonu yapmıyor (bir
  `UIVisualEffectView`'ı fade etmek her karede efekti yeniden çizdirir);
  bunun yerine üstündeki düz tint katmanı fade oluyor.
- Sekme geçişi `shift` → `fade`. `shift` yeni ekran mount olurken tüm sahneyi
  ötelemeye çalışıyordu — "top bar geçişi kasıyor" şikayetinin doğrudan
  kaynağı.
- Ekran arka planı iki gradientten bire indi.

#### Dürüst uyarı

**FPS'i buradan ölçemedim.** Bu ortamda cihaz yok; doğrulamam typecheck,
lint ve `expo export` ile sınırlı. Yukarıdakiler bilinen ve belgelenmiş
iOS/RN darboğazları, ama gerçek kazanımı ancak sen cihazda görebilirsin.
Hâlâ kasıyorsa söyle — sıradaki şüpheliler `react-native-svg` ikonları
(uygulama genelinde çok sayıda) ve `Screen` başına düşen mount maliyeti.

---

---

## Çalıştırma — Tünel Kuralı (ÖNEMLİ)

Bu proje **Claude Code on the web** (bulut sandbox) üzerinde geliştiriliyor.
Telefon bu sandbox'a tünel olmadan bağlanamaz.

### ✅ Kullanılacak komut — Bolt (Expo'nun kendi WebSocket tüneli)

```bash
EXPO_FORCE_WEBCONTAINER_ENV=1 npx expo start
# veya kısayol:
npm run tunnel
```

`--tunnel` bayrağına **gerek yok**. `EXPO_FORCE_WEBCONTAINER_ENV=1` tek başına
yeterli.

Metro şunu basar:

```
Waiting on http://<rastgele-alt-alan>.boltexpo.dev
```

Expo Go'da açılacak bağlantı — şemayı `exp://` yap:

```
exp://<rastgele-alt-alan>.boltexpo.dev
```

> Alt alan adı **her `expo start` çalıştırmasında değişir**. O session'da
> Metro'nun bastığı satırdan oku.

### ❌ Denenmeyecek komut — ngrok

```bash
npx expo start --tunnel   # ÇALIŞMAZ
```

`ngrok tunnel took too long to connect` ile düşer ve Metro'yu da beraberinde
götürür. Kök neden: sandbox'ın zorunlu egress proxy'si ngrok'un
sertifika-pinning'ini desteklemiyor. Bolt zaten çalıştığı için bu komuta hiç
gerek yok — token ve zaman kaybetme.

### Sadece sandbox içi doğrulama (dışarıdan görünmez)

```bash
npx expo start --clear
```

### Bolt tam olarak nedir

ngrok değil — `@expo/cli`'nin içinde yerleşik bir mekanizma.
`BundlerDevServer.js`:

```js
if (hostType === 'tunnel' && …) { tünel başlat }
else if (envIsWebcontainer())  { tünel başlat }   // ← --tunnel'dan BAĞIMSIZ

this.tunnel = envIsWebcontainer()
  ? new AsyncWsTunnel(…)   // "Bolt" — wss://boltexpo.dev
  : new AsyncNgrok(…);     // varsayılan — ngrok
```

`envIsWebcontainer()` → `EXPO_FORCE_WEBCONTAINER_ENV=1` ile tetiklenir.
Normalde StackBlitz gibi tarayıcı-içi WebContainer ortamları için var; ngrok
binary'si veya hesabı gerektirmediği için kısıtlı ağlarda ilk tercih.

Kendi bilgisayarında (`git pull` sonrası) zorunlu egress proxy olmadığı için
ngrok (`--tunnel`) da sorunsuz çalışır — ama Bolt komutu oradan da çalışır.

---

---

## Teknoloji

| Katman | Seçim |
|--------|-------|
| Platform | **Expo SDK 54** (New Architecture) |
| Framework | React Native 0.81.5 · React 19.1 |
| Dil | TypeScript (strict) |
| Navigasyon | React Navigation 7 (native-stack + bottom-tabs) |
| Animasyon | Reanimated 4.1 + react-native-worklets |
| Dokunma | Gesture Handler 2.28 |
| 2D | React Native Skia 2.2, React Native SVG 15.12 |
| Liste | FlashList 2 |
| Blur | `expo-blur` (iOS `UIVisualEffectView`, Android Dimezis RenderEffect) |

Tüm sürümler `npx expo install` ile SDK 54'e sabitlendi; `expo-doctor` 18/18
geçiyor.

### Expo Go uyumluluğu

Kullanılan native modüllerin tamamı Expo Go'da gömülü geliyor — tünelden
açtığında hiçbir şey eksik kalmıyor.

**MMKV kaldırıldı.** Orijinal spec'te vardı ama Expo Go'da gömülü değil ve
kodda hiçbir yerden import edilmiyordu; bırakmak `expo-doctor`'ı kirletiyordu.
Kalıcı depolama Aşama 6'da geliyor — o noktada ya `expo-sqlite` (Expo Go'da
çalışır) ya da bir **development build** ile MMKV tercih edilecek. Bu bir
kapsam daralması: seni bilgilendirmek için not düşüyorum.

`@react-native-community/blur` → `expo-blur` ile değiştirildi. Android'de
gerçekten bulanıklaşması için `experimentalBlurMethod="dimezisBlurView"`
gerekiyor; olmadan düz yarı-saydam bir katman çiziyor.

### Platform hedefleri

**iOS** — SwiftUI seviyesinde görünüm, Apple HIG, SF Pro Display, glassmorphism,
native blur, spring animasyonlar, large title davranışı.

**Android** — Material Design 3 hissiyatı, Jetpack Compose kalitesi, native
ripple, native elevation, Material Motion.

Kullanıcı bunun React Native olduğunu anlamamalıdır.

---

## Tasarım Sistemi

### Renk (`src/theme/palette.ts`)

Her renk mockup'tan örneklenmiştir. **Ekranlar asla hex yazmaz** — eksik bir
renk varsa önce buraya eklenir.

| Rol | Değer |
|-----|-------|
| Background | `#090909` |
| Secondary Surface | `#131313` |
| Card | `#171717` |
| Raised / Pressed | `#1E1E1E` |
| Stroke | `#2A2A2A` |
| Glass | Blur + %10 beyaz film + hairline |
| Primary — Neon Crimson | `#E2142F` (bright `#FF2E4D`) |
| Accent — Gold | `#E8B23A` (bright `#F7CE63`) |
| Success — Green | `#2DD47E` |
| Warning — Amber | `#FFB020` |
| Danger — Red | `#FF3B30` |
| Violet (gece hayatı) | `#A76AFF` |
| Cyan (teknoloji / Ar-Ge) | `#38D0FF` |

Her renk bir **ramp**'tir: `wash → line → deep → base → bright → glow`.
Componentler renk değil **tone** alır (`crimson`, `gold`, `green`, `amber`,
`danger`, `violet`, `cyan`, `neutral`). On ekranın tek bir tasarım sistemi gibi
görünmesini sağlayan kural budur.

### Spacing (`src/theme/spacing.ts`)

8pt grid. Hairline ve ikon optik düzeltmeleri dışında grid dışına çıkılmaz.

`2 · 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 56`

**Radius:** `8 · 12 · 16 · 20 · 24 (imza değeri) · 32 · pill`
**Buton yükseklikleri:** `40 / 52 / 60` · **Input:** `52` · **Tab bar:** `64`

### Tipografi (`src/theme/typography.ts`)

Sistem yüzü kullanılır — iOS'ta SF Pro Display, Android'de Roboto. Bundle'da
webfont yoktur; native görünmesinin sebebi budur.

`wordmark · displayLarge · title · navTitle · cardTitle · sectionLabel · body ·
bodySmall · caption · button · buttonSmall · numeralLarge · numeral ·
numeralSmall · timer · tabLabel`

Başlıklar kalın, kart başlıkları medium, bilgiler regular, rakamlar bold.
Kaynak değerleri yeşil / kırmızı / altın ile vurgulanır.

### Elevation & Glow (`src/theme/elevation.ts`)

`none · soft · card · floating · overlay` — iOS'ta renkli `shadowColor`,
Android'de gerçek `elevation` + renkli gölge. Her tone için ayrı `glow`.

Kartlar yüzer hisseder; hiçbir component birbirine yapışık görünmez.

### Motion (`src/theme/motion.ts`)

Hiçbir şey sert kesmez. Parmakla sürülen her şey **spring**, sistemin
sürdüğü her şey **eased timing**. Spring'ler `duration + dampingRatio` ile
tanımlıdır — 60 Hz ve 120 Hz'de aynı davranırlar. Tümü OS "reduce motion"
ayarına uyar.

`spring: press · standard · bouncy · sheet · hero`
`timing: instant · fast · base · slow · pulse · shimmer`

---

## Component Kütüphanesi

Ekranlar **yalnızca** `@/components`'ten import eder.

**Primitives** — `Text` `Icon` `Gradient` `GlassSurface` `PressableScale` `Divider`
**Layout** — `Screen` `ScreenHeader` `LargeTitle` `SectionHeader`
**Surfaces** — `ElevatedCard` `GlassCard` `InteractiveCard` `StatsCard` `ResourcePill` `ProgressCard`
**Controls** — `Button` `Chip` `ChipRow` `Tag` `SegmentedControl` `Input` `SearchBar` `Dropdown` `FloatingAction`
**Data** — `ProgressBar` `SegmentedProgress` `RingProgress` `Badge` `DotBadge` `CountBadge` `Avatar` `ListItem`
**Overlays** — `BottomSheet` `Dialog` `ToastProvider` / `useToast`

`Button` altı varyantı kapsar (Primary / Secondary / Glass / Danger / Success /
Golden) ve dört `emphasis` seviyesi ile boyanır (`solid` / `tonal` / `outline` /
`ghost`).

`Icon` 24×24 grid üzerinde, 1.75 stroke, round cap ile çizilmiş ~70 glyph içerir
(`src/components/primitives/icons.ts`). Tek aile gibi okunur.

---

## Ekranlar

Referanstaki on ekranın tamamı + beşinci sekmeyi karşılayan bir hub:

| # | Ekran | Dosya | Öne çıkan |
|---|-------|-------|-----------|
| 1 | Splash | `SplashScreen.tsx` | Prosedürel skyline, wordmark letter-spacing açılımı, boot bar |
| 2 | Login / Register | `AuthScreen.tsx` | Tek form, segmented control ile mod değişimi |
| 3 | Dashboard | `DashboardScreen.tsx` | Kimlik header + kaynak pill'leri, olay akışı, günlük görev, 2'li özet, hızlı aksiyon grid'i |
| 4 | Suçlar | `CrimesScreen.tsx` | Enerji kartı, zorluk filtresi, suç kartları, brifing sheet'i |
| 5 | Şehir Haritası | `CityMapScreen.tsx` | Oransal konumlu node haritası, tedarik hatları, bölge sheet'i |
| 6 | Mekanlar | `VenuesScreen.tsx` | Toplam gelir kartı, kategori filtresi, verimlilik ring'leri, FAB |
| 7 | Şirket Detayı | `VenueDetailScreen.tsx` | Hero panel, 3'lü stat şeridi, yönetim listesi, gelir sparkline'ı |
| 8 | Ar-Ge Merkezi | `ResearchScreen.tsx` | Canlı geri sayımlı aktif projeler + başlatılabilir projeler |
| 9 | Karaborsa | `BlackMarketScreen.tsx` | Canlı fiyat tablosu, arama, al/sat sheet'i |
| 10 | Profil | `ProfileScreen.tsx` | Kimlik hero'su + İstatistikler / Rozetler / Geçmiş sekmeleri |
| — | Daha Fazlası | `MoreScreen.tsx` | Holding, borsa, PvP, aile, lojistik — 5. sekme hub'ı |

Karaborsa, Ar-Ge ve Profil native stack üzerinden push edilir; iOS'ta geri
kaydırma jesti platformun kendisidir.

### Navigasyon

`ANA SAYFA · SUÇLAR · ŞEHİR · MEKANLAR · DAHA FAZLASI`

Floating glass plate, ekran kenarından yukarıda duruyor. Aktif ikon kırmızı
neon + halo, pasif ikon gri. Aktif yuvanın animasyonu Reanimated ile UI
thread'de sürülür — sekme değişiminde yeni ekran mount olurken bile kare
düşmez.

---

## Proje Yapısı

```
src/
├── theme/          Tasarım token'ları — tek doğruluk kaynağı
├── components/     Ortak component kütüphanesi
│   ├── primitives/ Text, Icon, Gradient, GlassSurface, PressableScale
│   └── decor/      CitySkyline, Crest, Sparkline (prosedürel — asset yok)
├── hooks/          useCountdown
├── utils/          format (para, yüzde, göreli zaman)
├── data/           Oyun tipleri + mock state
├── navigation/     RootNavigator, BottomTabBar, types
└── screens/        11 ekran
```

Uygulama hiçbir bitmap asset içermez. Skyline, arma ve grafiklerin tamamı
SVG ile çizilir: çözünürlükten bağımsız, tema ile yeniden renklendirilebilir
ve bundle'a kilobayt bile eklemez.

---

## Kurulum

```bash
npm install
npm run tunnel     # → exp://<alt-alan>.boltexpo.dev · Expo Go ile aç
```

Doğrulama:

```bash
npm run typecheck
npm run lint
npx expo-doctor
npx expo export --platform ios      # bundle gerçekten derleniyor mu
```

> Reanimated 4 yalnızca New Architecture ile çalışır — SDK 54'te varsayılan
> açık (`newArchEnabled: true`).
