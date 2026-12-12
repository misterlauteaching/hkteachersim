// Campus & classroom viewport — Phase 1: 2/F map sample.
//
// Movement feel is unchanged (WASD/arrows, bottom-left virtual keypad,
// click/tap-to-move with pathfinding). What changed is dimensions:
// the stage is a true 16:9 box, backgrounds use objectFit:'contain'
// (never squashed), and all positions come from data-driven room
// definitions in rooms.ts measured against the art (16x9 tile grid).
// Labels appear on approach/hover and clicking one walks you there
// first — no label-teleport, no free quick-jump.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ClassCode,
  ClassroomIncident,
  PlayerGender,
  RoomId,
  StudentProfile,
} from '../types/game';
import {
  CLASSROOM_DESKS,
  Facing,
  GRID_COLS,
  GRID_ROWS,
  Hotspot,
  SpawnPoint,
  TilePoint,
  findPath,
  getRoomDef,
  isBlocked,
} from './rooms';

interface Props {
  room: RoomId;
  playerGender: PlayerGender;
  pastorClass: ClassCode;
  teachClass: ClassCode;
  inLesson: boolean;
  students: StudentProfile[];
  incidents: ClassroomIncident[];
  playerPosture: 'UPRIGHT' | 'SLOUCH' | 'EXHAUSTED';
  dangerVignette: boolean;
  /** Where to place the player on entering this room (paired door spawn). */
  spawn: (SpawnPoint & { nonce: number }) | null;
  /** True while a modal/scene is open: keyboard movement is disabled. */
  inputLocked: boolean;
  /** Timetable navigation help text, e.g. next lesson room. */
  nextLessonLabel: string | null;
  onEnterRoom: (target: RoomId, spawn: SpawnPoint, costMinutes: number) => void;
  onSelectIncident: (inc: ClassroomIncident) => void;
  onOpenDeskTasks: () => void;
  onQuickSnackOrCoffee: (kind: 'COFFEE' | 'SNACK') => void;
  onShowToast: (msg: string) => void;
  /** Movement costs clock time: called with tiles walked. */
  onMoveTiles: (tiles: number) => void;
}

const STEP = 0.5; // tiles per key press / path step
const STEP_MS = 130;

export const HDCampusViewport: React.FC<Props> = ({
  room,
  playerGender,
  pastorClass,
  teachClass,
  inLesson,
  students,
  incidents,
  playerPosture,
  dangerVignette,
  spawn,
  inputLocked,
  nextLessonLabel,
  onEnterRoom,
  onSelectIncident,
  onOpenDeskTasks,
  onQuickSnackOrCoffee,
  onShowToast,
  onMoveTiles,
}) => {
  const def = useMemo(
    () => getRoomDef(room, pastorClass, teachClass),
    [room, pastorClass, teachClass]
  );
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [playerPos, setPlayerPos] = useState<TilePoint>(def.defaultSpawn);
  const [facing, setFacing] = useState<Facing>(def.defaultSpawn.facing);
  const [walkFrame, setWalkFrame] = useState(0);
  const [autoPath, setAutoPath] = useState<TilePoint[]>([]);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [targetMarker, setTargetMarker] = useState<TilePoint | null>(null);
  const [hoverHotspotId, setHoverHotspotId] = useState<string | null>(null);

  // Paired door spawns: arrive outside the door you came through.
  useEffect(() => {
    const s = spawn ?? def.defaultSpawn;
    setPlayerPos({ x: s.x, y: s.y });
    setFacing(s.facing);
    setAutoPath([]);
    setPendingAction(null);
    setTargetMarker(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room, spawn?.nonce]);

  const activeClassCode = room.startsWith('CLASS_')
    ? (room.replace('CLASS_', '') as ClassCode)
    : null;
  const isMyAssignedClass =
    activeClassCode === pastorClass || activeClassCode === teachClass;
  const isSampleClassroom = Boolean(def.sample && activeClassCode);

  // Students sit at the art's desks. Template classroom: 4x4 desks,
  // row-major; legacy classrooms keep the old 3 rows x 5 cols seating.
  const seatedStudents = useMemo(() => {
    if (!activeClassCode) return [];
    const existing = students.filter((s) => s.className === activeClassCode);
    const roster: StudentProfile[] =
      existing.length > 0
        ? existing
        : Array.from({ length: 15 }, (_, i) => ({
            id: `guest_${activeClassCode}_${i}`,
            nameZh: `${activeClassCode}同學`,
            gender: i % 2 === 0 ? ('MALE' as const) : ('FEMALE' as const),
            className: activeClassCode,
            seatRow: Math.floor(i / 5),
            seatCol: i % 5,
            rapport: 0,
            lastInteractedDay: 0,
            missingHomeworkIds: [],
            detentionScheduled: false,
            rememberedEvents: [],
          }));
    return roster.map((stu, i) => {
      const at: TilePoint = isSampleClassroom
        ? CLASSROOM_DESKS[i % CLASSROOM_DESKS.length]
        : { x: 3.4 + stu.seatCol * 2.3, y: 3.7 + stu.seatRow * 1.85 };
      return { stu, at };
    });
  }, [activeClassCode, students, isSampleClassroom]);

  const npcCircles = useMemo(
    () => [
      ...def.npcs.map((n) => ({ at: n.at, radius: 0.2 })),
      ...seatedStudents.map((s) => ({ at: s.at, radius: 0.35 })),
    ],
    [def.npcs, seatedStudents]
  );

  const runHotspot = useCallback(
    (hs: Hotspot) => {
      const a = hs.action;
      if (a.kind === 'enter') onEnterRoom(a.target, a.spawn, a.costMinutes);
      else if (a.kind === 'desk') onOpenDeskTasks();
      else if (a.kind === 'coffee') onQuickSnackOrCoffee('COFFEE');
      else if (a.kind === 'snack') onQuickSnackOrCoffee('SNACK');
      else onShowToast(a.message);
    },
    [onEnterRoom, onOpenDeskTasks, onQuickSnackOrCoffee, onShowToast]
  );

  const walkTo = useCallback(
    (goal: TilePoint, then?: () => void) => {
      if (Math.hypot(playerPos.x - goal.x, playerPos.y - goal.y) <= 0.75) {
        then?.();
        return;
      }
      const path = findPath(def, playerPos, goal, npcCircles);
      if (path.length === 0) {
        onShowToast('嗰度行唔到過去，試下行近啲再按互動制。');
        return;
      }
      setTargetMarker(goal);
      setAutoPath(path);
      setPendingAction(then ? () => then : null);
    },
    [def, playerPos, npcCircles, onShowToast]
  );

  const stepManual = useCallback(
    (dx: number, dy: number) => {
      if (inputLocked) return;
      setAutoPath([]);
      setPendingAction(null);
      setTargetMarker(null);
      if (dx < 0) setFacing('LEFT');
      else if (dx > 0) setFacing('RIGHT');
      else if (dy < 0) setFacing('UP');
      else if (dy > 0) setFacing('DOWN');
      setPlayerPos((prev) => {
        const nx = prev.x + dx * STEP;
        const ny = prev.y + dy * STEP;
        if (isBlocked(def, nx, ny, npcCircles)) return prev;
        onMoveTiles(STEP);
        return { x: nx, y: ny };
      });
      setWalkFrame((f) => (f + 1) % 2);
    },
    [def, npcCircles, inputLocked, onMoveTiles]
  );

  useEffect(() => {
    if (autoPath.length === 0) return;
    const timer = setInterval(() => {
      setAutoPath((prevPath) => {
        if (prevPath.length === 0) return [];
        const [nextStep, ...rest] = prevPath;
        setPlayerPos((curr) => {
          const dx = nextStep.x - curr.x;
          const dy = nextStep.y - curr.y;
          if (Math.abs(dx) > Math.abs(dy)) setFacing(dx > 0 ? 'RIGHT' : 'LEFT');
          else if (dy !== 0) setFacing(dy > 0 ? 'DOWN' : 'UP');
          onMoveTiles(Math.hypot(dx, dy));
          return nextStep;
        });
        setWalkFrame((f) => (f + 1) % 2);
        if (rest.length === 0) {
          setTargetMarker(null);
          if (pendingAction) {
            const fn = pendingAction;
            setPendingAction(null);
            setTimeout(fn, 80);
          }
        }
        return rest;
      });
    }, STEP_MS);
    return () => clearInterval(timer);
  }, [autoPath, pendingAction, onMoveTiles]);

  const triggerNearbyInteraction = useCallback(() => {
    if (inputLocked) return;
    let best: Hotspot | null = null;
    let bestDist = Infinity;
    for (const hs of def.hotspots) {
      const d = Math.hypot(playerPos.x - hs.approach.x, playerPos.y - hs.approach.y);
      if (d < bestDist) {
        bestDist = d;
        best = hs;
      }
    }
    if (best && bestDist <= 1.6) {
      runHotspot(best);
      return;
    }
    if (activeClassCode && isMyAssignedClass) {
      for (const { stu, at } of seatedStudents) {
        const inc = incidents.find((i) => !i.resolved && i.studentId === stu.id);
        if (inc && Math.hypot(playerPos.x - at.x, playerPos.y - at.y) <= 1.9) {
          onSelectIncident(inc);
          return;
        }
      }
    }
    onShowToast('附近暫無可互動物件，行近辦公桌、課室門或有「!」的學生再按互動制。');
  }, [
    def.hotspots,
    playerPos,
    activeClassCode,
    isMyAssignedClass,
    seatedStudents,
    incidents,
    inputLocked,
    runHotspot,
    onSelectIncident,
    onShowToast,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (inputLocked) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') stepManual(0, -1);
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') stepManual(0, 1);
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') stepManual(-1, 0);
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') stepManual(1, 0);
      else if (e.key === 'e' || e.key === 'E' || e.key === 'Enter' || e.key === ' ') {
        triggerNearbyInteraction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepManual, triggerNearbyInteraction, inputLocked]);

  const handleSceneClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (inputLocked || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const gx = ((e.clientX - rect.left) / rect.width) * GRID_COLS;
    const gy = ((e.clientY - rect.top) / rect.height) * GRID_ROWS;

    // Clicking a door/desk walks you to its approach point first, then
    // triggers. Nothing teleports.
    const hit = def.hotspots.find(
      (h) => Math.hypot(gx - h.at.x, gy - h.at.y) <= 0.9
    );
    if (hit) {
      walkTo(hit.approach, () => runHotspot(hit));
      return;
    }
    walkTo({ x: gx, y: gy });
  };

  const pctX = (x: number) => `${(x / GRID_COLS) * 100}%`;
  const pctY = (y: number) => `${(y / GRID_ROWS) * 100}%`;

  // Sprite scale: ~1.8 tiles tall, slight depth scaling towards the viewer.
  const depthScale = 0.92 + (playerPos.y / GRID_ROWS) * 0.16;
  const playerHeightPct = 20 * depthScale;
  const isBackFacing = facing === 'UP';
  const frameNum = walkFrame === 0 ? 1 : 2;
  const playerSpriteSrc =
    playerGender === 'MALE'
      ? `./assets/sprites/player_male_${isBackFacing ? 'back' : 'front'}_${frameNum}.png`
      : `./assets/sprites/player_female_${isBackFacing ? 'back' : 'front'}_${frameNum}.png`;

  return (
    <div
      style={{
        position: 'relative',
        background: '#090d16',
        border: dangerVignette ? '2px solid #ef4444' : '1px solid #334155',
        borderRadius: 12,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          background: 'rgba(15, 23, 42, 0.94)',
          padding: '7px 14px',
          borderBottom: '1px solid #334155',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          zIndex: 10,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 13, color: '#2dd4bf' }}>{def.bannerZh}</div>
        <div style={{ fontSize: 11, color: '#94a3b8' }}>
          {nextLessonLabel ? `${nextLessonLabel}｜` : ''}點擊地面或門移動｜WASD / 左下角方向鍵
        </div>
      </div>

      {/* True 16:9 stage: width capped by height so art is never squashed. */}
      <div
        ref={containerRef}
        onClick={handleSceneClick}
        style={{
          position: 'relative',
          width: 'min(100%, calc(58vh * 16 / 9))',
          aspectRatio: '16 / 9',
          margin: '0 auto',
          flexShrink: 0,
          cursor: 'pointer',
          overflow: 'hidden',
          background: '#090d16',
        }}
      >
        <img
          src={def.background}
          alt={room}
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'block',
          }}
        />

        {/* Class sign overlay (template classroom: one background, sign in code) */}
        {def.classSignAt && activeClassCode && (
          <div
            style={{
              position: 'absolute',
              left: pctX(def.classSignAt.x),
              top: pctY(def.classSignAt.y),
              transform: 'translate(-50%, -50%)',
              background: '#164e63',
              border: '2px solid #67e8f9',
              color: '#ecfeff',
              padding: '2px 10px',
              borderRadius: 6,
              fontSize: 14,
              fontWeight: 900,
              letterSpacing: 1,
              zIndex: 7,
              pointerEvents: 'none',
            }}
          >
            {activeClassCode}
          </div>
        )}

        {/* Door sign plaques: always visible, they are signage in the art */}
        {def.hotspots
          .filter((hs) => hs.sign)
          .map((hs) => (
            <div
              key={`sign_${hs.id}`}
              style={{
                position: 'absolute',
                left: pctX(hs.at.x),
                top: pctY(hs.at.y - 0.55),
                transform: 'translate(-50%, -50%)',
                background: 'rgba(22, 78, 99, 0.92)',
                border: '1px solid #67e8f9',
                color: '#ecfeff',
                padding: '0px 6px',
                borderRadius: 4,
                fontSize: 11,
                fontWeight: 800,
                zIndex: 7,
                pointerEvents: 'none',
              }}
            >
              {hs.sign}
            </div>
          ))}

        {/* Hotspot labels: on approach or hover only. Click walks, then acts. */}
        {def.hotspots.map((hs) => {
          const near =
            Math.hypot(playerPos.x - hs.approach.x, playerPos.y - hs.approach.y) <= 2.4;
          if (!near && hoverHotspotId !== hs.id) return null;
          return (
            <div
              key={hs.id}
              onMouseEnter={() => setHoverHotspotId(hs.id)}
              onMouseLeave={() => setHoverHotspotId(null)}
              onClick={(e) => {
                e.stopPropagation();
                walkTo(hs.approach, () => runHotspot(hs));
              }}
              style={{
                position: 'absolute',
                left: pctX(Math.min(14.1, Math.max(1.9, hs.at.x))),
                top: pctY(hs.at.y),
                transform: 'translate(-50%, -130%)',
                background: 'rgba(15, 23, 42, 0.88)',
                border: `1.5px solid ${hs.accent ?? '#2dd4bf'}`,
                color: '#f8fafc',
                padding: '2px 7px',
                borderRadius: 5,
                fontSize: 11,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 6px rgba(0,0,0,0.55)',
                zIndex: 20,
              }}
            >
              {hs.labelZh}
            </div>
          );
        })}

        {targetMarker && (
          <div
            style={{
              position: 'absolute',
              left: pctX(targetMarker.x),
              top: pctY(targetMarker.y),
              transform: 'translate(-50%, -50%)',
              width: 24,
              height: 12,
              borderRadius: '50%',
              border: '2px solid #2dd4bf',
              background: 'rgba(45, 212, 191, 0.25)',
              pointerEvents: 'none',
              zIndex: 9,
            }}
          />
        )}

        {/* Room NPCs (staffroom colleagues, principal's office) */}
        {def.npcs.map((npc) => (
          <div
            key={npc.id}
            style={{
              position: 'absolute',
              left: pctX(npc.at.x),
              top: pctY(npc.at.y),
              height: '19%',
              transform: 'translate(-50%, -88%)',
              zIndex: 10 + Math.round(npc.at.y * 2),
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              pointerEvents: 'none',
            }}
          >
            <img
              src={npc.sprite}
              alt={npc.nameZh}
              draggable={false}
              style={{ height: '100%', width: 'auto', display: 'block' }}
            />
            <span style={tagPillStyle}>{npc.nameZh}</span>
          </div>
        ))}

        {/* Classroom students, seated at the art's desks, facing the bottom */}
        {seatedStudents.map(({ stu, at }) => {
          const inc = isMyAssignedClass
            ? incidents.find((i) => !i.resolved && i.studentId === stu.id)
            : undefined;
          const spriteSrc =
            stu.gender === 'MALE'
              ? './assets/sprites/student_male_front_1.png'
              : './assets/sprites/student_female_front_1.png';
          return (
            <div
              key={stu.id}
              onClick={(e) => {
                e.stopPropagation();
                if (!inc) return;
                const approach = { x: at.x, y: at.y + 1.15 };
                walkTo(approach, () => onSelectIncident(inc));
              }}
              style={{
                position: 'absolute',
                left: pctX(at.x),
                // Chair is on the far side of the desk; sprite feet at desk edge.
                top: pctY(at.y + 0.08),
                height: isSampleClassroom ? '13%' : '17%',
                transform: 'translate(-50%, -78%)',
                zIndex: 10 + Math.round(at.y * 2),
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: inc ? 'pointer' : 'default',
              }}
            >
              {inc && (
                <div
                  style={{
                    background: '#fef9c3',
                    color: '#92400e',
                    border: '2px solid #1e293b',
                    borderRadius: 4,
                    padding: '0px 7px',
                    fontWeight: 900,
                    fontSize: 13,
                    marginBottom: 1,
                    boxShadow: '0 2px 5px rgba(0,0,0,0.45)',
                  }}
                >
                  !
                </div>
              )}
              <img
                src={spriteSrc}
                alt={stu.nameZh}
                draggable={false}
                style={{
                  height: '100%',
                  width: 'auto',
                  display: 'block',
                  filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.5))',
                }}
              />
              {isMyAssignedClass && <span style={tagPillStyle}>{stu.nameZh}</span>}
            </div>
          );
        })}

        {/* Player sprite, feet anchored to the tile position */}
        <div
          style={{
            position: 'absolute',
            left: pctX(playerPos.x),
            top: pctY(playerPos.y),
            height: `${playerHeightPct}%`,
            transform: 'translate(-50%, -88%)',
            transition: `left ${STEP_MS}ms linear, top ${STEP_MS}ms linear`,
            zIndex: 12 + Math.round(playerPos.y * 2),
            pointerEvents: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              background: '#0d9488',
              color: '#ffffff',
              fontSize: 10,
              fontWeight: 700,
              padding: '1px 6px',
              borderRadius: 999,
              marginBottom: 1,
              whiteSpace: 'nowrap',
              boxShadow: '0 1px 4px rgba(0,0,0,0.6)',
            }}
          >
            {playerGender === 'MALE' ? '你 (Lau Sir)' : '你 (Ms. Cheung)'}
          </div>
          <img
            src={playerSpriteSrc}
            alt="Player"
            draggable={false}
            style={{
              height: '100%',
              width: 'auto',
              display: 'block',
              transform: `${facing === 'LEFT' ? 'scaleX(-1)' : 'scaleX(1)'} ${
                playerPosture === 'EXHAUSTED' ? 'translateY(2px)' : ''
              }`,
              filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.6))',
            }}
          />
        </div>

        {/* Bottom-left virtual keypad */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            left: 12,
            bottom: 12,
            zIndex: 30,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 40px)',
            gridTemplateRows: 'repeat(3, 40px)',
            gap: 4,
            touchAction: 'none',
          }}
        >
          <div />
          <button onClick={() => stepManual(0, -1)} style={dpadBtnStyle} aria-label="Up">▲</button>
          <div />
          <button onClick={() => stepManual(-1, 0)} style={dpadBtnStyle} aria-label="Left">◀</button>
          <button
            onClick={triggerNearbyInteraction}
            style={{
              ...dpadBtnStyle,
              background: 'rgba(13, 148, 136, 0.92)',
              borderColor: '#5eead4',
              fontSize: 11,
            }}
            aria-label="Interact"
          >
            互動
          </button>
          <button onClick={() => stepManual(1, 0)} style={dpadBtnStyle} aria-label="Right">▶</button>
          <div />
          <button onClick={() => stepManual(0, 1)} style={dpadBtnStyle} aria-label="Down">▼</button>
          <div />
        </div>
      </div>

      {inLesson && (
        <div
          style={{
            background: '#064e3b',
            padding: '7px 14px',
            fontSize: 12,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>
            <strong>自動授課中（{activeClassCode}）：</strong>
            行近頭頂有「!」氣泡嘅學生並按互動，對話結束後自動繼續講書。
          </span>
        </div>
      )}
    </div>
  );
};

const tagPillStyle: React.CSSProperties = {
  display: 'inline-block',
  background: 'rgba(15, 23, 42, 0.88)',
  color: '#f8fafc',
  fontSize: 10,
  padding: '0px 5px',
  borderRadius: 4,
  marginTop: 1,
  whiteSpace: 'nowrap',
};

const dpadBtnStyle: React.CSSProperties = {
  width: 40,
  height: 40,
  background: 'rgba(15, 23, 42, 0.82)',
  color: '#f8fafc',
  border: '1.5px solid rgba(148, 163, 184, 0.55)',
  borderRadius: 8,
  fontSize: 13,
  fontWeight: 700,
  cursor: 'pointer',
  backdropFilter: 'blur(4px)',
};
