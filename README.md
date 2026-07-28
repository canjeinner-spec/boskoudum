# PUSU

**Cyber Noir Mafia Tycoon** — Mafia RPG + Tycoon + Business Simulator + Economy Simulator + Strategy MMO.

React Native ile geliştirilen, App Store'da görülebilecek AAA kalitesinde premium bir mobil oyun istemcisi.

> **Tasarım Anayasası:** Referans mockup tek doğruluk kaynağıdır.
> Renk, spacing, radius, glow, blur, tipografi ve component hiyerarşisi birebir
> uygulanır. Yeni ekran üretilirken **önce mevcut componentler** kullanılır;
> yeni component ancak tasarım sistemine uyduğu doğrulandıktan sonra eklenir.

---

## Durum / Nerede Kaldık

| # | Aşama | Durum |
|---|-------|-------|
| 0 | Proje iskeleti (RN 0.86 + TS + Reanimated 4 + Skia 2 + Nav 7) | ✅ Tamam |
| 1 | Tasarım token sistemi (renk, spacing, tipografi, elevation, motion) | ✅ Tamam |
| 2 | Ortak component kütüphanesi | ✅ Tamam |
| 3 | Navigasyon (floating blur bottom nav + native stack) | ✅ Tamam |
| 4 | Ekranlar 1–10 (+ Daha Fazlası hub'ı) | ✅ Tamam |
| 5 | Mock veri katmanı + formatlayıcılar | ✅ Tamam |
| 6 | MMKV kalıcı store + gerçek oyun state'i | ⏳ Sırada |
| 7 | Skia efektleri (parçacık, neon shader, harita ışıklandırma) | ⏳ Sırada |
| 8 | FlashList'e geçiş (uzun listeler) + Hero transition | ⏳ Sırada |

**Sıradaki adım:** Aşama 6 — `src/data/mock.ts` yerine MMKV destekli gerçek
oyun state'i; ekranlar `useGameState` üzerinden okuyacak, mock modülü tek
değiştirilecek yer olacak.

### Doğrulama durumu

| Kontrol | Sonuç |
|---------|-------|
| `npm run typecheck` | ✅ temiz |
| `npm run lint` | ✅ temiz |
| Metro bundle (Android) | ✅ 2.6 MB |
| Metro bundle (iOS) | ✅ başarılı |

> Cihazda çalıştırma bu ortamda denenmedi (Xcode / Android SDK yok).
> Doğrulama typecheck, lint ve iki platform için Metro bundle ile sınırlı.

---

## Teknoloji

| Katman | Seçim |
|--------|-------|
| Framework | React Native 0.86 (New Architecture) |
| Dil | TypeScript (strict) |
| Navigasyon | React Navigation 7 (native-stack + bottom-tabs) |
| Animasyon | React Native Reanimated 4 + Worklets |
| Jest / Dokunma | Gesture Handler 3 |
| 2D | React Native Skia 2, React Native SVG 15 |
| Liste | FlashList 2 |
| Depolama | MMKV 4 |
| Blur | `@react-native-community/blur` (iOS `UIVisualEffectView`, Android RenderEffect) |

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
npm run pods      # yalnızca iOS
npm run ios       # veya: npm run android
```

Doğrulama:

```bash
npm run typecheck
npm run lint
```

> Reanimated 4 yalnızca New Architecture ile çalışır (RN 0.86'da varsayılan).
