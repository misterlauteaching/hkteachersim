// Data-driven room definitions for the campus map (Phase 1: 2/F sample).
//
// DIMENSION SPEC — the contract every background must obey:
// - Stage is 16:9. Logical size 1280x720 (art rendered at 1600x900).
// - Grid is 16 cols x 9 rows; one tile = 80x80 logical px (100x100 in art).
// - Coordinates in this file are in TILE units, origin top-left, fractional
//   values allowed. A point (x, y) is a tile-space centre, not a corner.
// - Player sprite height is ~1.8 tiles (20% of stage height); student
//   sprites ~1.35 tiles seated at desks. Door openings are ~1 tile wide.
// - Backgrounds are shown with objectFit:'contain' on a 16:9 stage, so art
//   is never squashed; what you measure in the image is where things are.
//
// Phase 1 rebuilt 2/F (staffroom, corridor, 3A-4C classrooms) in one
// top-down 3/4 perspective; coordinates below were measured from the new
// art in art2f.ts. Other floors keep their old art and approximate legacy
// definitions until Phase 2 reuses this template — geography is unchanged.

import { ClassCode, RoomId } from '../types/game';
import { CLASSROOM_ART, CORRIDOR_2F_ART, STAFFROOM_2F_ART } from './art2f';

export const GRID_COLS = 16;
export const GRID_ROWS = 9;
export const PLAYER_RADIUS = 0.32; // tiles

export interface TilePoint {
  x: number;
  y: number;
}

export type Facing = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface SpawnPoint extends TilePoint {
  facing: Facing;
}

export interface BlockedRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type HotspotAction =
  | { kind: 'enter'; target: RoomId; spawn: SpawnPoint; costMinutes: number }
  | { kind: 'desk' }
  | { kind: 'coffee' }
  | { kind: 'snack' }
  | { kind: 'toast'; message: string };

export interface Hotspot {
  id: string;
  /** Centre of the thing in the art (door, desk, counter...), tile units. */
  at: TilePoint;
  /** Where the player stands to use it. Auto-walk goes here, then triggers. */
  approach: TilePoint;
  labelZh: string;
  accent?: string;
  /** Small always-visible plaque (class signs on doors). */
  sign?: string;
  action: HotspotAction;
}

export interface RoomNpc {
  id: string;
  nameZh: string;
  sprite: string;
  at: TilePoint;
}

export interface RoomDef {
  id: RoomId;
  bannerZh: string;
  background: string;
  /** True for the Phase 1 rebuilt 2/F sample rooms. */
  sample?: boolean;
  defaultSpawn: SpawnPoint;
  blocked: BlockedRect[];
  hotspots: Hotspot[];
  npcs: RoomNpc[];
  /** Classroom sign overlay position (template classroom only). */
  classSignAt?: TilePoint;
}

const enter = (
  target: RoomId,
  spawn: SpawnPoint,
  costMinutes = 2
): HotspotAction => ({ kind: 'enter', target, spawn, costMinutes });

// ---------------------------------------------------------------------------
// 2/F sample rooms (measured from art2f.ts images, 1600x900)
// ---------------------------------------------------------------------------

function staffroomDef(): RoomDef {
  return {
    id: 'STAFFROOM',
    bannerZh: '2/F 左翼・教員室（中央辦公桌｜左茶水零食吧｜右書櫃及出口）',
    background: STAFFROOM_2F_ART,
    sample: true,
    defaultSpawn: { x: 8, y: 6.5, facing: 'UP' },
    blocked: [
      { x: 6.2, y: 4.0, w: 3.6, h: 2.0 }, // your centre desk
      { x: 4.4, y: 2.0, w: 7.2, h: 1.7 }, // top colleague desks
      { x: 2.7, y: 7.05, w: 10.6, h: 1.95 }, // bottom colleague desks
      { x: 0, y: 1.6, w: 3.4, h: 6.2 }, // snack/drinks counter, left wall
      { x: 13.3, y: 3.2, w: 2.7, h: 5.8 }, // bookshelves, right wall
      { x: 3.4, y: 0, w: 9.6, h: 1.9 }, // top windows / wall
      { x: 13.0, y: 0, w: 3.0, h: 1.3 }, // top-right wall
    ],
    hotspots: [
      {
        id: 'player_desk',
        at: { x: 8, y: 5.0 },
        approach: { x: 8, y: 6.5 },
        labelZh: '你的中央辦公桌',
        accent: '#2dd4bf',
        action: { kind: 'desk' },
      },
      {
        id: 'snack_bar',
        at: { x: 1.7, y: 4.6 },
        approach: { x: 3.9, y: 4.6 },
        labelZh: '茶水間・零食飲品吧',
        accent: '#f59e0b',
        action: { kind: 'coffee' },
      },
      {
        id: 'staffroom_exit',
        at: { x: 13.3, y: 2.7 },
        approach: { x: 12.4, y: 3.3 },
        labelZh: '右門出口 → 2/F 走廊',
        accent: '#38bdf8',
        action: enter('CORRIDOR_2F', { x: 2.9, y: 4.6, facing: 'RIGHT' }),
      },
    ],
    npcs: [
      {
        id: 'npc_chan',
        nameZh: '陳老師',
        sprite: './assets/sprites/staff_female_1_front.png',
        at: { x: 4.6, y: 6.25 },
      },
      {
        id: 'npc_cheung',
        nameZh: '張科主任',
        sprite: './assets/sprites/staff_male_1_front.png',
        at: { x: 12.0, y: 4.7 },
      },
    ],
  };
}

const CORRIDOR_2F_TOP_DOORS: { cls: ClassCode; x: number }[] = [
  { cls: '3A', x: 3.0 },
  { cls: '3B', x: 7.4 },
  { cls: '3C', x: 11.8 },
];
const CORRIDOR_2F_BOTTOM_DOORS: { cls: ClassCode; x: number }[] = [
  { cls: '4A', x: 2.8 },
  { cls: '4B', x: 7.4 },
  { cls: '4C', x: 11.9 },
];

function corridor2fDef(pastorClass: ClassCode, teachClass: ClassCode): RoomDef {
  const classDoor = (
    cls: ClassCode,
    x: number,
    side: 'top' | 'bottom'
  ): Hotspot => {
    const badge = cls === pastorClass ? '（班主任）' : cls === teachClass ? '（任教）' : '';
    return {
      id: `door_${cls}`,
      at: { x, y: side === 'top' ? 1.0 : 7.8 },
      approach: { x, y: side === 'top' ? 2.15 : 6.85 },
      labelZh: `${cls} 課室${badge}`,
      accent: cls === pastorClass || cls === teachClass ? '#34d399' : '#94a3b8',
      sign: cls,
      action: enter(`CLASS_${cls}` as RoomId, { x: 14.0, y: 7.2, facing: 'LEFT' }),
    };
  };

  return {
    id: 'CORRIDOR_2F',
    bannerZh: '2/F 走廊（左：教員室｜中：中央樓梯｜右：3A–3C / 4A–4C 對門課室）',
    background: CORRIDOR_2F_ART,
    sample: true,
    defaultSpawn: { x: 2.9, y: 4.6, facing: 'RIGHT' },
    blocked: [
      { x: 0, y: 0, w: 16, h: 1.55 }, // top wall + classroom fronts
      { x: 0, y: 7.45, w: 16, h: 1.55 }, // bottom wall + classroom fronts
      { x: 3.6, y: 2.8, w: 3.9, h: 3.4 }, // central staircase block
      { x: 0, y: 2.2, w: 2.35, h: 2.8 }, // left coat/store rooms beside staffroom door
      { x: 15.2, y: 1.55, w: 0.8, h: 5.9 }, // right end wall
    ],
    hotspots: [
      {
        id: 'door_staffroom',
        at: { x: 1.1, y: 4.5 },
        approach: { x: 2.9, y: 4.6 },
        labelZh: '← 教員室',
        accent: '#2dd4bf',
        action: enter('STAFFROOM', { x: 12.4, y: 3.3, facing: 'LEFT' }),
      },
      {
        id: 'stairs_down',
        at: { x: 4.2, y: 5.6 },
        approach: { x: 4.2, y: 6.7 },
        labelZh: '中央樓梯 ↓ 落 1/F',
        accent: '#fbbf24',
        action: enter('CORRIDOR_1F', { x: 7.4, y: 6.4, facing: 'DOWN' }, 4),
      },
      {
        id: 'stairs_up',
        at: { x: 6.8, y: 5.6 },
        approach: { x: 6.8, y: 6.7 },
        labelZh: '中央樓梯 ↑ 上 3/F',
        accent: '#c084fc',
        action: enter('CORRIDOR_3F', { x: 11.4, y: 2.6, facing: 'DOWN' }, 4),
      },
      ...CORRIDOR_2F_TOP_DOORS.map((d) => classDoor(d.cls, d.x, 'top')),
      ...CORRIDOR_2F_BOTTOM_DOORS.map((d) => classDoor(d.cls, d.x, 'bottom')),
    ],
    npcs: [],
  };
}

/** Student desk centres in the template classroom, row-major (4 cols x 4 rows).
 *  Chairs are on the far side of each desk: students face the bottom. */
export const CLASSROOM_DESKS: TilePoint[] = [2.2, 3.25, 4.35, 5.45].flatMap((y) =>
  [3.55, 6.5, 9.45, 12.4].map((x) => ({ x, y }))
);

function classroom2fDef(cls: ClassCode, pastorClass: ClassCode, teachClass: ClassCode): RoomDef {
  const doorX =
    CORRIDOR_2F_TOP_DOORS.find((d) => d.cls === cls)?.x ??
    CORRIDOR_2F_BOTTOM_DOORS.find((d) => d.cls === cls)?.x ??
    7.4;
  const isTop = CORRIDOR_2F_TOP_DOORS.some((d) => d.cls === cls);
  return {
    id: `CLASS_${cls}` as RoomId,
    bannerZh: `${cls} 課室${
      cls === pastorClass ? '（你的班主任兼任教班）' : cls === teachClass ? '（你的任教班）' : '（其他班別課室）'
    }`,
    background: CLASSROOM_ART,
    sample: true,
    defaultSpawn: { x: 14.0, y: 7.2, facing: 'LEFT' },
    blocked: [
      ...CLASSROOM_DESKS.map((d) => ({ x: d.x - 0.95, y: d.y - 0.45, w: 1.9, h: 0.9 })),
      { x: 6.2, y: 6.1, w: 3.6, h: 1.25 }, // teacher desk, bottom centre
      { x: 0, y: 7.85, w: 14.5, h: 1.15 }, // blackboard, bottom wall
      { x: 0, y: 0, w: 2.3, h: 7.85 }, // left bookshelves/cabinets
      { x: 14.1, y: 2.5, w: 1.9, h: 3.4 }, // right bookshelf
      { x: 2.3, y: 0, w: 13.7, h: 1.15 }, // top windows / wall
    ],
    hotspots: [
      {
        id: 'classroom_door',
        at: { x: 15.2, y: 7.6 },
        approach: { x: 14.0, y: 7.2 },
        labelZh: `右門 → 離開 ${cls}，返 2/F 走廊`,
        accent: '#38bdf8',
        sign: cls,
        action: enter('CORRIDOR_2F', {
          x: doorX,
          y: isTop ? 2.15 : 6.85,
          facing: isTop ? 'DOWN' : 'UP',
        }),
      },
      {
        id: 'teacher_desk',
        at: { x: 8, y: 6.7 },
        approach: { x: 8, y: 5.7 },
        labelZh: '教師桌（企喺度講書）',
        accent: '#2dd4bf',
        action: {
          kind: 'toast',
          message: '你企喺教師桌後面，背向黑板、面向全班同學。',
        },
      },
    ],
    npcs: [],
    classSignAt: { x: 14.35, y: 6.3 },
  };
}

// ---------------------------------------------------------------------------
// Legacy rooms (other floors, old art) — plumbing only until Phase 2.
// Coordinates are the old 14x9 hotspot positions scaled to the 16x9 grid.
// ---------------------------------------------------------------------------

const sx = (oldX: number) => (oldX * GRID_COLS) / 14;

function legacyClassroomDef(cls: ClassCode, pastorClass: ClassCode, teachClass: ClassCode): RoomDef {
  const form = cls.charAt(0);
  const corridor: RoomId =
    form === '1' || form === '2' ? 'CORRIDOR_1F' : 'CORRIDOR_3F';
  return {
    id: `CLASS_${cls}` as RoomId,
    bannerZh: `${cls} 課室${
      cls === pastorClass ? '（你的班主任兼任教班）' : cls === teachClass ? '（你的任教班）' : '（其他班別課室）'
    }`,
    background: `./assets/backgrounds/classrooms/${cls}.png`,
    defaultSpawn: { x: sx(11), y: 5.5, facing: 'UP' },
    blocked: [{ x: sx(3), y: 2, w: sx(2), h: 1 }],
    hotspots: [
      {
        id: 'classroom_door',
        at: { x: sx(12.5), y: 5 },
        approach: { x: sx(11.5), y: 5.5 },
        labelZh: `右門 → 離開 ${cls}`,
        accent: '#38bdf8',
        sign: cls,
        action: enter(corridor, { x: 8, y: 5, facing: 'DOWN' }),
      },
    ],
    npcs: [],
  };
}

function legacyRoomDef(room: RoomId, pastorClass: ClassCode, teachClass: ClassCode): RoomDef {
  const classDoor = (cls: ClassCode, oldX: number, y: number): Hotspot => ({
    id: `door_${cls}`,
    at: { x: sx(oldX + 0.5), y: y + 0.5 },
    approach: { x: sx(oldX + 0.5), y: y + 1.5 },
    labelZh: `${cls}${cls === pastorClass ? '（班主任）' : cls === teachClass ? '（任教）' : ''}`,
    accent: cls === pastorClass || cls === teachClass ? '#34d399' : '#94a3b8',
    action: enter(`CLASS_${cls}` as RoomId, { x: sx(11), y: 5.5, facing: 'UP' }),
  });

  switch (room) {
    case 'CORRIDOR_1F':
      return {
        id: room,
        bannerZh: '1/F 三岔走廊（北：校務處及校長室｜東：1A–1C / 2A–2C 對門課室｜南：上下樓梯）',
        background: './assets/backgrounds/corridor_1f.png',
        defaultSpawn: { x: 7.4, y: 6.4, facing: 'DOWN' },
        blocked: [],
        hotspots: [
          { id: 'office', at: { x: sx(4), y: 2.5 }, approach: { x: sx(4), y: 3.5 }, labelZh: '↑ 北翼：校務處', accent: '#38bdf8', action: enter('SCHOOL_OFFICE', { x: sx(6.5), y: 6.5, facing: 'UP' }) },
          { id: 'principal', at: { x: sx(6), y: 2.5 }, approach: { x: sx(6), y: 3.5 }, labelZh: '↑ 北翼：校長及副校長室', accent: '#f472b6', action: enter('PRINCIPAL_OFFICE', { x: sx(6.5), y: 6.5, facing: 'UP' }) },
          { id: 'down', at: { x: sx(5), y: 7.5 }, approach: { x: sx(5), y: 6.5 }, labelZh: '↓ 樓梯：落 G/F', accent: '#fbbf24', action: enter('GROUND_FLOOR', { x: sx(6.5), y: 4.5, facing: 'DOWN' }, 4) },
          { id: 'up', at: { x: sx(7), y: 7.5 }, approach: { x: sx(7), y: 6.5 }, labelZh: '↑ 樓梯：上 2/F', accent: '#2dd4bf', action: enter('CORRIDOR_2F', { x: 4.2, y: 6.7, facing: 'DOWN' }, 4) },
          classDoor('1A', 9, 3), classDoor('1B', 11, 3), classDoor('1C', 12.6, 3),
          classDoor('2A', 9, 6), classDoor('2B', 11, 6), classDoor('2C', 12.6, 6),
        ],
        npcs: [],
      };
    case 'CORRIDOR_3F':
      return {
        id: room,
        bannerZh: '3/F 頂層走廊（5A–5C / 6A–6C 對門課室｜樓梯只落 2/F）',
        background: './assets/backgrounds/corridor_3f.png',
        defaultSpawn: { x: 11.4, y: 2.6, facing: 'DOWN' },
        blocked: [],
        hotspots: [
          { id: 'down', at: { x: sx(11), y: 2.5 }, approach: { x: sx(11), y: 3.5 }, labelZh: '↓ 3/F 樓梯（只落 2/F）', accent: '#2dd4bf', action: enter('CORRIDOR_2F', { x: 6.8, y: 6.7, facing: 'DOWN' }, 4) },
          classDoor('5A', 3, 3), classDoor('5B', 5, 3), classDoor('5C', 7, 3),
          classDoor('6A', 3, 6), classDoor('6B', 5, 6), classDoor('6C', 7, 6),
        ],
        npcs: [],
      };
    case 'SCHOOL_OFFICE':
      return {
        id: room,
        bannerZh: '1/F 北翼・校務處',
        background: './assets/backgrounds/school_office.png',
        defaultSpawn: { x: sx(6.5), y: 6.5, facing: 'UP' },
        blocked: [],
        hotspots: [
          { id: 'back', at: { x: sx(7), y: 7.5 }, approach: { x: sx(7), y: 6.5 }, labelZh: '↓ 返回 1/F 走廊', accent: '#93c5fd', action: enter('CORRIDOR_1F', { x: sx(4), y: 3.5, facing: 'DOWN' }) },
          { id: 'counter', at: { x: sx(6), y: 5.5 }, approach: { x: sx(6), y: 6.5 }, labelZh: '校務處接待櫃檯', accent: '#38bdf8', action: { kind: 'toast', message: '校務處書記：「老師你好，今日通告及點名簿已處理妥當。」' } },
        ],
        npcs: [],
      };
    case 'PRINCIPAL_OFFICE':
      return {
        id: room,
        bannerZh: '1/F 北翼・校長及副校長室（雙辦公桌格局）',
        background: './assets/backgrounds/principal_office.png',
        defaultSpawn: { x: sx(6.5), y: 6.5, facing: 'UP' },
        blocked: [
          { x: sx(4), y: 3, w: sx(2), h: 1 },
          { x: sx(8), y: 3, w: sx(2), h: 1 },
        ],
        hotspots: [
          { id: 'back', at: { x: sx(7), y: 7.5 }, approach: { x: sx(7), y: 6.5 }, labelZh: '↓ 返回 1/F 走廊', accent: '#93c5fd', action: enter('CORRIDOR_1F', { x: sx(6), y: 3.5, facing: 'DOWN' }) },
          { id: 'principal_desk', at: { x: sx(5), y: 3.5 }, approach: { x: sx(5), y: 4.5 }, labelZh: '校長辦公桌', accent: '#fbbf24', action: { kind: 'toast', message: '校長室：校長正在審閱校務發展計劃。' } },
          { id: 'vp_desk', at: { x: sx(9), y: 3.5 }, approach: { x: sx(9), y: 4.5 }, labelZh: '周副校長辦公桌（查簿／教務）', accent: '#38bdf8', action: { kind: 'toast', message: '周副校長：「記得 keep 好全學年英文功課欠交與跟進紀錄，六月查簿會睇。」' } },
        ],
        npcs: [
          { id: 'npc_principal', nameZh: '校長', sprite: './assets/sprites/staff_male_2_front.png', at: { x: 4.8, y: 3.4 } },
          { id: 'npc_vp', nameZh: '周副校長', sprite: './assets/sprites/staff_male_1_front.png', at: { x: 10.9, y: 4.3 } },
        ],
      };
    case 'GROUND_FLOOR':
      return {
        id: room,
        bannerZh: 'G/F 地下・操場及飯堂（中央樓梯只上 1/F）',
        background: './assets/backgrounds/corridor_gf.png',
        defaultSpawn: { x: sx(6.5), y: 4.5, facing: 'DOWN' },
        blocked: [],
        hotspots: [
          { id: 'up', at: { x: sx(7), y: 3.5 }, approach: { x: sx(7), y: 4.5 }, labelZh: '↑ G/F 中央樓梯（只上 1/F）', accent: '#fbbf24', action: enter('CORRIDOR_1F', { x: sx(5), y: 6.5, facing: 'UP' }, 4) },
          { id: 'canteen', at: { x: sx(11), y: 5.5 }, approach: { x: sx(11), y: 6.5 }, labelZh: 'G/F 學校飯堂／小食部', accent: '#f59e0b', action: { kind: 'snack' } },
        ],
        npcs: [],
      };
    default:
      return legacyClassroomDef(room.replace('CLASS_', '') as ClassCode, pastorClass, teachClass);
  }
}

export function getRoomDef(room: RoomId, pastorClass: ClassCode, teachClass: ClassCode): RoomDef {
  if (room === 'STAFFROOM') return staffroomDef();
  if (room === 'CORRIDOR_2F') return corridor2fDef(pastorClass, teachClass);
  if (room.startsWith('CLASS_')) {
    const cls = room.replace('CLASS_', '') as ClassCode;
    if (cls.startsWith('3') || cls.startsWith('4')) {
      return classroom2fDef(cls, pastorClass, teachClass);
    }
  }
  return legacyRoomDef(room, pastorClass, teachClass);
}

/** Spawn to use when navigation help takes you to a room: outside its door. */
export function defaultSpawnFor(room: RoomId, pastorClass: ClassCode, teachClass: ClassCode): SpawnPoint {
  return getRoomDef(room, pastorClass, teachClass).defaultSpawn;
}

// ---------------------------------------------------------------------------
// Collision + pathfinding on a half-tile lattice (movement feel unchanged:
// WASD/arrows, virtual keypad, click/tap-to-move — steps are 0.5 tile).
// ---------------------------------------------------------------------------

export function isBlocked(
  def: RoomDef,
  x: number,
  y: number,
  extraCircles: { at: TilePoint; radius: number }[] = []
): boolean {
  if (x < PLAYER_RADIUS || x > GRID_COLS - PLAYER_RADIUS) return true;
  if (y < PLAYER_RADIUS || y > GRID_ROWS - PLAYER_RADIUS) return true;
  for (const r of def.blocked) {
    const cx = Math.max(r.x, Math.min(x, r.x + r.w));
    const cy = Math.max(r.y, Math.min(y, r.y + r.h));
    if (Math.hypot(x - cx, y - cy) < PLAYER_RADIUS) return true;
  }
  for (const c of extraCircles) {
    if (Math.hypot(x - c.at.x, y - c.at.y) < PLAYER_RADIUS + c.radius) return true;
  }
  return false;
}

const LATTICE = 0.5;

export function findPath(
  def: RoomDef,
  start: TilePoint,
  goal: TilePoint,
  extraCircles: { at: TilePoint; radius: number }[] = []
): TilePoint[] {
  const snap = (p: TilePoint): TilePoint => ({
    x: Math.round(p.x / LATTICE) * LATTICE,
    y: Math.round(p.y / LATTICE) * LATTICE,
  });
  const s = snap(start);
  let g = snap(goal);
  if (isBlocked(def, g.x, g.y, extraCircles)) {
    // Nudge goal to the nearest free lattice point (e.g. click on a desk).
    let best: TilePoint | null = null;
    let bestDist = Infinity;
    for (let dx = -2; dx <= 2; dx += LATTICE) {
      for (let dy = -2; dy <= 2; dy += LATTICE) {
        const c = { x: g.x + dx, y: g.y + dy };
        if (isBlocked(def, c.x, c.y, extraCircles)) continue;
        const d = Math.hypot(dx, dy);
        if (d < bestDist) {
          bestDist = d;
          best = c;
        }
      }
    }
    if (!best) return [];
    g = best;
  }
  if (s.x === g.x && s.y === g.y) return [];

  const key = (p: TilePoint) => `${p.x},${p.y}`;
  const queue: TilePoint[][] = [[s]];
  const visited = new Set<string>([key(s)]);
  const dirs = [
    { dx: 0, dy: -LATTICE },
    { dx: 0, dy: LATTICE },
    { dx: -LATTICE, dy: 0 },
    { dx: LATTICE, dy: 0 },
  ];
  while (queue.length > 0) {
    const path = queue.shift()!;
    const curr = path[path.length - 1];
    for (const d of dirs) {
      const next = { x: curr.x + d.dx, y: curr.y + d.dy };
      const k = key(next);
      if (visited.has(k)) continue;
      if (isBlocked(def, next.x, next.y, extraCircles)) continue;
      const nextPath = [...path, next];
      if (next.x === g.x && next.y === g.y) return nextPath.slice(1);
      visited.add(k);
      queue.push(nextPath);
    }
  }
  return [];
}
