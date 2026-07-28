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
| 3 | Navigasyon (blur bottom nav + stack'ler) | ⏳ Sırada |
| 4 | Ekranlar 1–10 | ⏳ Sırada |
| 5 | Mock veri katmanı + MMKV store | ⏳ Sırada |

**Sıradaki adım:** Aşama 3 — floating blur bottom navigation ve stack yapısı.

---

## Teknoloji

| Katman | Seçim |
|--------|-------|
| Framework | React Native 0.86 (New Architecture) |
| Dil | TypeScript (strict) |
| Navigasyon | React Navigation 7 (native-stack + bottom-tabs) |
| Animasyon | React Native Reanimated 4 + Worklets |
| Jest | Gesture Handler 3 |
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

## Proje Yapısı

```
src/
├── theme/          Tasarım token'ları — tek doğruluk kaynağı
├── components/     Ortak component kütüphanesi
│   └── primitives/ Text, Icon, Gradient, Glass, Pressable
├── hooks/          useCountdown vb.
├── navigation/     Bottom nav + stack'ler
└── screens/        Ekranlar
```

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
