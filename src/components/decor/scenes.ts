/**
 * Cinematic scene library.
 *
 * Each venue kind gets a hand-composed scene on a 100×60 grid, drawn from
 * four layers that together produce depth without a single bitmap:
 *
 *   sky     — vertical gradient, the light the room sits in
 *   shapes  — silhouette bands, `far` → `near`, lightest to darkest
 *   neon    — glowing strokes in the venue's tone
 *   lights  — soft point sources, plus optional shafts from above
 *
 * Atmospheric perspective does the heavy lifting: far shapes are lighter
 * than near ones, so the eye reads depth even though everything is flat.
 * Ground line sits at y≈48 in every scene, which is what makes six
 * different places feel like one art direction.
 */

export type SceneDepth = 'far' | 'mid' | 'near';

export type SceneShape = {
  d: string;
  depth: SceneDepth;
  opacity?: number;
};

export type SceneNeon = {
  d: string;
  /** Stroke weight; omit for a filled shape. */
  width?: number;
  filled?: boolean;
  opacity?: number;
  /** Uses the accent stop instead of the venue tone. */
  accent?: boolean;
};

export type Scene = {
  /** Point lights: x, y, radius, opacity. */
  lights?: [number, number, number, number][];
  /** Light shafts from the ceiling: x centre, half-width at the floor. */
  shafts?: [number, number][];
  shapes: SceneShape[];
  neon: SceneNeon[];
};

export type SceneKind =
  | 'parking'
  | 'nightclub'
  | 'casino'
  | 'restaurant'
  | 'factory'
  | 'logistics'
  | 'software'
  | 'lab'
  | 'bank'
  | 'refinery'
  | 'port'
  | 'datacenter';

/**
 * Shared lighting.
 *
 * These are the numbers that decide whether a scene reads as Cyber Noir or
 * as a bright illustration. The ambient wash has to die out well before the
 * floor, so the neon is the only thing still bright at the bottom of the
 * frame — that is what makes the accents read as light sources rather than
 * as coloured shapes.
 *
 * `VenueArt` and the offline preview tool both read from here, so what gets
 * eyeballed is what ships.
 */
export const SCENE_LIGHTING = {
  /** Ambient tone wash, top of frame. */
  skyTop: 0.24,
  /** …and where it has already fallen to near nothing. */
  skyMidOffset: 0.4,
  skyMid: 0.1,
  /** Void opacity at the floor. */
  skyBottom: 0.99,

  /** Bottom scrim the title sits on. */
  scrimStart: 0.3,
  scrimMidOffset: 0.62,
  scrimMid: 0.6,
  scrimBottom: 0.98,

  /** Corner darkening, applied over everything. */
  vignette: 0.5,

  /** Silhouette fills, far → near. Atmospheric perspective. */
  depth: {
    far: '#1B1317',
    mid: '#0D090B',
    near: '#040304',
  },
} as const;

/** Floor line shared by every scene. */
const FLOOR = 'M0 48h100v12H0z';

export const SCENES: Record<SceneKind, Scene> = {
  // ── Otopark — çok katlı, içi aydınlık, araçlar siluet ────────────────
  //
  // The decks are lit and the structure is dark, so the cars read as
  // silhouettes against the strip lighting. Drawing it the other way round
  // — dark interior, lit edges — collapses into abstract stripes.
  parking: {
    shapes: [
      {d: 'M4 10h92v38H4z', depth: 'far'},
      // Deck soffits, dark, separating the lit bands.
      {d: 'M4 20h92v4H4zM4 32h92v4H4z', depth: 'mid'},
      // Columns, full height.
      {d: 'M14 10h5v38h-5zM40 10h5v38h-5zM66 10h5v38h-5zM90 10h5v38h-5z', depth: 'near'},
      // Cars: cabin over a longer body, so they read at 340 px wide.
      {
        d: 'M22 15.5h9l2.5 3h2v3.5H20v-3.5l2-3zM48 15.5h9l2.5 3h2v3.5H46v-3.5l2-3zM74 15.5h9l2.5 3h2v3.5H72v-3.5l2-3zM22 27.5h9l2.5 3h2V34H20v-3.5l2-3zM48 27.5h9l2.5 3h2V34H46v-3.5l2-3z',
        depth: 'near',
      },
      // Ramp barrier across the ground level.
      {d: 'M4 44h92v4H4z', depth: 'near'},
      {d: FLOOR, depth: 'near'},
    ],
    neon: [
      // The lit decks themselves.
      {d: 'M4 11h92v9H4z', filled: true, opacity: 0.16},
      {d: 'M4 24h92v8H4z', filled: true, opacity: 0.13},
      {d: 'M4 36h92v8H4z', filled: true, opacity: 0.1},
      // Strip lights along each ceiling.
      {d: 'M8 12.4h84', width: 0.8, opacity: 0.9, accent: true},
      {d: 'M8 25.2h84', width: 0.7, opacity: 0.7, accent: true},
      {d: 'M8 37h84', width: 0.6, opacity: 0.5, accent: true},
      // Barrier arm at the entrance.
      {d: 'M34 45.6h32', width: 1.4, opacity: 0.95},
      {d: 'M4 9h92', width: 1.2, accent: true},
    ],
    lights: [
      [24, 16, 11, 0.34],
      [76, 16, 11, 0.3],
      [50, 28, 12, 0.24],
    ],
  },

  // ── Gece kulübü — mor neon, DJ kabini, kalabalık ─────────────────────
  nightclub: {
    shapes: [
      {d: 'M0 18h100v30H0z', depth: 'far'},
      // Speaker stacks flanking the booth.
      {d: 'M8 24h12v24H8zM80 24h12v24H80z', depth: 'mid'},
      // DJ booth.
      {d: 'M38 30h24v9H38z', depth: 'mid'},
      // Crowd — heads and shoulders, sitting high enough to clear the title
      // scrim. Anything below y≈42 is swallowed by it.
      {
        d: 'M2 42c1-4 3-5.2 5-5.2s4 1.2 5 5.2zM14 42c1-4.8 3.5-6 5.5-6s4.5 1.2 5.5 6zM27 42c1-4 3-5.2 5-5.2s4 1.2 5 5.2zM39 42c1-5.4 3.5-6.6 5.5-6.6s4.5 1.2 5.5 6.6zM52 42c1-4 3-5.2 5-5.2s4 1.2 5 5.2zM64 42c1-4.8 3.5-6 5.5-6s4.5 1.2 5.5 6zM77 42c1-4 3-5.2 5-5.2s4 1.2 5 5.2zM89 42c1-4.8 3-6 5-6s4 1.2 5 6z',
        depth: 'near',
      },
      {d: 'M0 42h100v6H0z', depth: 'near'},
      {d: FLOOR, depth: 'near'},
    ],
    neon: [
      // Arches over the dance floor.
      {d: 'M18 26c10-12 54-12 64 0', width: 1.2, opacity: 0.9},
      {d: 'M26 21c8-8 40-8 48 0', width: 0.9, opacity: 0.6, accent: true},
      // Booth face.
      {d: 'M40 32h20v1.6H40z', filled: true},
      {d: 'M40 36h20v1.2H40z', filled: true, opacity: 0.55, accent: true},
      // Floor wash the crowd is silhouetted against.
      {d: 'M0 41h100v1.4H0z', filled: true, opacity: 0.5, accent: true},
    ],
    lights: [
      [50, 20, 20, 0.5],
      [22, 30, 12, 0.34],
      [78, 30, 12, 0.34],
      [50, 40, 26, 0.3],
    ],
    shafts: [
      [34, 9],
      [50, 11],
      [66, 9],
    ],
  },

  // ── Kumarhane — altın detay, kemerli giriş, makineler ────────────────
  casino: {
    shapes: [
      {d: 'M4 16h92v32H4z', depth: 'far'},
      // Arched entrance.
      {d: 'M36 48V30a14 14 0 0 1 28 0v18z', depth: 'mid'},
      // Slot machine banks.
      {d: 'M8 30h9v18H8zM20 30h9v18h-9zM71 30h9v18h-9zM83 30h9v18h-9z', depth: 'near'},
      {d: FLOOR, depth: 'near'},
    ],
    neon: [
      // Marquee arc + the sign band above the door.
      {d: 'M34 48V30a16 16 0 0 1 32 0v18', width: 1.3, opacity: 0.95},
      {d: 'M40 20h20v2.4H40z', filled: true, accent: true},
      // Machine screens.
      {d: 'M9.5 32.5h6v4h-6zM21.5 32.5h6v4h-6zM72.5 32.5h6v4h-6zM84.5 32.5h6v4h-6z', filled: true, opacity: 0.95},
      {d: 'M4 15h92', width: 1.2, opacity: 0.7, accent: true},
    ],
    lights: [
      [50, 30, 18, 0.5],
      [50, 14, 12, 0.35],
    ],
  },

  // ── Restoran — tenteli cephe, sıcak pencereler ───────────────────────
  restaurant: {
    shapes: [
      {d: 'M6 18h88v30H6z', depth: 'far'},
      // Awning, scalloped along its lower edge.
      {d: 'M4 22h92v6H4zM4 28c4 3 8 3 12 0s8 3 12 0 8 3 12 0 8 3 12 0 8 3 12 0 8 3 12 0 8 3 12 0v-1H4z', depth: 'mid'},
      // Window frames.
      {d: 'M14 32h22v16H14zM64 32h22v16H64z', depth: 'mid'},
      // Seated silhouettes in the left window.
      {d: 'M19 48c0-4 2-5.5 3.5-5.5S26 44 26 48zM28 48c0-3.5 1.8-5 3.2-5s3.2 1.5 3.2 5z', depth: 'near'},
      {d: 'M42 34h16v14H42z', depth: 'near'},
      {d: FLOOR, depth: 'near'},
    ],
    neon: [
      {d: 'M4 21h92', width: 1.2, opacity: 0.9},
      // Warm glass.
      {d: 'M15 33h20v14H15zM65 33h20v14H65z', filled: true, opacity: 0.6, accent: true},
      {d: 'M43 35h14v3h-14z', filled: true, opacity: 0.85},
    ],
    lights: [
      [25, 38, 13, 0.4],
      [75, 38, 13, 0.4],
      [50, 24, 14, 0.3],
    ],
  },

  // ── Kimya fabrikası — testere çatı, bacalar, borular ─────────────────
  factory: {
    shapes: [
      // Sawtooth roofline.
      {d: 'M4 34l10-10v10zM18 34l10-10v10zM32 34l10-10v10zM46 34l10-10v10z', depth: 'far'},
      {d: 'M4 34h56v14H4z', depth: 'mid'},
      // Chimneys and tanks.
      {d: 'M64 14h7v34h-7zM75 18h6v30h-6z', depth: 'mid'},
      {d: 'M85 28a7 7 0 0 1 14 0v20H85z', depth: 'near'},
      // Pipe run along the front.
      {d: 'M4 44h80v2.2H4z', depth: 'near'},
      {d: FLOOR, depth: 'near'},
    ],
    neon: [
      {d: 'M64 13h7M75 17h6', width: 1.2, opacity: 0.9},
      {d: 'M8 37h4v3H8zM22 37h4v3h-4zM36 37h4v3h-4zM50 37h4v3h-4z', filled: true, opacity: 0.75},
      {d: 'M4 43h80', width: 0.7, opacity: 0.55, accent: true},
      {d: 'M87 33h10', width: 0.9, opacity: 0.7},
    ],
    lights: [
      [67, 12, 10, 0.4],
      [92, 32, 11, 0.32],
    ],
  },

  // ── Lojistik — depo, yükleme rampası, tırlar ─────────────────────────
  logistics: {
    shapes: [
      {d: 'M2 22h54v26H2z', depth: 'far'},
      // Roller doors.
      {d: 'M8 30h13v18H8zM25 30h13v18H25zM42 30h11v18H42z', depth: 'mid'},
      // Truck: trailer, cab, wheels.
      {d: 'M58 28h26v14H58z', depth: 'mid'},
      {d: 'M84 33h10l4 5v4H84z', depth: 'near'},
      {
        d: 'M64 46a3.2 3.2 0 1 1 0-.1zM78 46a3.2 3.2 0 1 1 0-.1zM92 46a3.2 3.2 0 1 1 0-.1z',
        depth: 'near',
      },
      {d: FLOOR, depth: 'near'},
    ],
    neon: [
      {d: 'M2 21h54', width: 1.2, opacity: 0.85},
      {d: 'M9 31.5h11v2H9zM26 31.5h11v2H26z', filled: true, opacity: 0.7},
      {d: 'M60 30h22v1.6H60z', filled: true, opacity: 0.6, accent: true},
      {d: 'M96 36h2.5v2.5H96z', filled: true, opacity: 0.95},
    ],
    lights: [
      [30, 30, 14, 0.36],
      [96, 37, 8, 0.4],
    ],
  },

  // ── Yazılım şirketi — cam kule, pencere ızgarası, masalar ────────────
  software: {
    shapes: [
      // One continuous massing, stepped: a gap between two blocks reads as a
      // rendering seam rather than as two buildings.
      {d: 'M8 8h36v40H8zM44 16h48v32H44z', depth: 'far'},
      {d: 'M44 16h3v32h-3z', depth: 'mid'},
      // Floor slabs.
      {d: 'M8 18h36v1.6H8zM8 28h36v1.6H8zM8 38h36v1.6H8zM47 26h45v1.6H47zM47 36h45v1.6H47z', depth: 'mid'},
      // Desks and monitors on the near floor.
      {d: 'M50 42h9v4h-9zM64 42h9v4h-9zM78 42h9v4h-9z', depth: 'near'},
      {d: FLOOR, depth: 'near'},
    ],
    neon: [
      // Lit window cells — deliberately irregular, an office at night.
      {
        d: 'M11 11h5v5h-5zM20 11h5v5h-5zM38 11h5v5h-5zM29 21h5v5h-5zM11 21h5v5h-5zM11 31h5v5h-5zM36 31h5v5h-5zM20 41h5v5h-5zM50 19h5v5h-5zM59 19h5v5h-5zM77 19h5v5h-5zM50 29h5v5h-5zM68 29h5v5h-5zM86 29h5v5h-5zM59 39h5v5h-5z',
        filled: true,
        opacity: 0.75,
      },
      {d: 'M51 39h6v2.2h-6zM65 39h6v2.2h-6zM79 39h6v2.2h-6z', filled: true, accent: true},
      {d: 'M8 7h36M44 15h48', width: 1, opacity: 0.7},
    ],
    lights: [
      [27, 24, 16, 0.3],
      [71, 40, 12, 0.34],
    ],
  },

  // ── Ar-Ge — cyber lab, tanklar, ekran duvarı ─────────────────────────
  lab: {
    shapes: [
      {d: 'M0 16h100v32H0z', depth: 'far'},
      // Screen wall.
      {d: 'M8 20h34v18H8z', depth: 'mid'},
      // Culture tanks.
      {d: 'M52 22a6 6 0 0 1 12 0v26H52zM70 26a5 5 0 0 1 10 0v22H70zM86 24a5.5 5.5 0 0 1 11 0v24H86z', depth: 'mid'},
      // Console bench.
      {d: 'M6 40h40v8H6z', depth: 'near'},
      {d: FLOOR, depth: 'near'},
    ],
    neon: [
      // Monitor grid.
      {
        d: 'M11 23h9v6h-9zM23 23h9v6h-9zM35 23h5v6h-5zM11 32h14v4H11zM28 32h12v4H28z',
        filled: true,
        opacity: 0.8,
      },
      // Fluid levels.
      {d: 'M52 34h12v14H52zM70 36h10v12H70zM86 33h11v15H86z', filled: true, opacity: 0.45, accent: true},
      {d: 'M52 34h12M70 36h10M86 33h11', width: 0.8, accent: true},
      {d: 'M6 39h40', width: 0.8, opacity: 0.7},
    ],
    lights: [
      [25, 30, 17, 0.4],
      [58, 34, 10, 0.34],
      [91, 34, 10, 0.3],
    ],
  },

  // ── Banka — sütunlu cephe, kasa kapısı ───────────────────────────────
  bank: {
    shapes: [
      // Pediment.
      {d: 'M12 20 50 8l38 12z', depth: 'far'},
      {d: 'M12 20h76v4H12z', depth: 'mid'},
      // Columns.
      {d: 'M16 24h6v24h-6zM30 24h6v24h-6zM64 24h6v24h-6zM78 24h6v24h-6z', depth: 'mid'},
      // Vault door.
      {d: 'M40 48V38a10 10 0 0 1 20 0v10z', depth: 'near'},
      {d: FLOOR, depth: 'near'},
    ],
    neon: [
      {d: 'M12 19 50 7l38 12', width: 1.2, opacity: 0.85, accent: true},
      // Vault ring and spokes.
      {d: 'M50 30a9 9 0 1 1 0 18 9 9 0 0 1 0-18', width: 1.1},
      {d: 'M50 33v12M44 39h12', width: 0.7, opacity: 0.7},
      {d: 'M12 23h76', width: 0.7, opacity: 0.5, accent: true},
    ],
    lights: [
      [50, 39, 14, 0.45],
      [50, 14, 12, 0.28],
    ],
  },

  // ── Petrol rafinerisi — damıtma kuleleri, alev bacası ────────────────
  refinery: {
    shapes: [
      {d: 'M10 18h9v30h-9zM24 24h7v24h-7zM36 14h8v34h-8z', depth: 'far'},
      // Spherical storage tanks.
      {d: 'M54 48a9 9 0 1 1 18 0zM78 48a7 7 0 1 1 14 0z', depth: 'mid'},
      // Pipe bridge.
      {d: 'M8 40h84v2H8zM8 44h84v1.4H8z', depth: 'near'},
      {d: FLOOR, depth: 'near'},
    ],
    neon: [
      // Flare at the top of the tallest tower.
      {d: 'M40 14c-1.5-4 1-6 0-9 3 2.5 4.5 6 3 9z', filled: true, accent: true},
      {d: 'M10 17h9M24 23h7', width: 1, opacity: 0.85},
      {d: 'M8 39h84', width: 0.6, opacity: 0.55},
      {d: 'M12 28h5v2h-5zM26 30h3v2h-3zM38 24h4v2h-4z', filled: true, opacity: 0.8},
    ],
    lights: [
      [41, 8, 13, 0.5],
      [63, 44, 12, 0.28],
    ],
  },

  // ── Liman — vinçler, konteynerler, su ────────────────────────────────
  port: {
    shapes: [
      // Two gantry cranes: legs, cross-beam, and the jib reaching seaward.
      {d: 'M8 16h3.5v32H8zM30 16h3.5v32H30zM6 13h29.5v4H6zM35.5 13h14v2.6h-14z', depth: 'far'},
      {
        d: 'M54 20h3v28h-3zM72 20h3v28h-3zM52 17.5h25v3.2H52zM77 17.5h11v2.2H77z',
        depth: 'far',
        opacity: 0.75,
      },
      // Container stacks.
      {d: 'M12 34h13v6H12zM12 41h13v6H12zM27 38h11v9H27zM56 36h14v11H56zM72 40h11v7H72z', depth: 'near'},
      {d: FLOOR, depth: 'near'},
    ],
    neon: [
      {d: 'M6 12h29.5M52 16.5h25', width: 1, opacity: 0.85},
      {d: 'M13 35.5h11v1.6H13zM28 39.5h9v1.6h-9zM57 37.5h12v1.6H57z', filled: true, opacity: 0.7, accent: true},
      // Water line.
      {d: 'M0 50h100M0 54h100', width: 0.6, opacity: 0.45},
    ],
    lights: [
      [11, 12, 9, 0.4],
      [53, 12, 9, 0.34],
    ],
  },

  // ── Veri merkezi — rack koridoru, soğuk ışık ─────────────────────────
  datacenter: {
    shapes: [
      {d: 'M0 14h100v34H0z', depth: 'far'},
      // Racks receding toward a vanishing point at centre.
      {d: 'M4 18h14v30H4zM20 21h12v27H20zM34 24h9v24h-9z', depth: 'mid'},
      {d: 'M96 18H82v30h14zM80 21H68v27h12zM66 24h-9v24h9z', depth: 'mid'},
      {d: 'M45 27h10v21H45z', depth: 'near'},
      {d: FLOOR, depth: 'near'},
    ],
    neon: [
      // Status LEDs down each rack face.
      {
        d: 'M6 21h10v1.4H6zM6 26h10v1.4H6zM6 31h10v1.4H6zM6 36h10v1.4H6zM22 24h8v1.2h-8zM22 29h8v1.2h-8zM22 34h8v1.2h-8zM84 21h10v1.4H84zM84 26h10v1.4H84zM84 31h10v1.4H84zM70 24h8v1.2h-8zM70 29h8v1.2h-8z',
        filled: true,
        opacity: 0.85,
      },
      // Cold corridor floor glow.
      {d: 'M45 28h10v19H45z', filled: true, opacity: 0.35, accent: true},
      {d: 'M0 13h100', width: 1, opacity: 0.6, accent: true},
    ],
    lights: [
      [50, 34, 18, 0.42],
      [10, 28, 10, 0.25],
      [90, 28, 10, 0.25],
    ],
    shafts: [[50, 7]],
  },
};
