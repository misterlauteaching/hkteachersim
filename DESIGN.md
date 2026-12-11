# HK Teacher Sim — Design (single source of truth)

**Status:** Locked vision, approved by Andrew on 2026-12-11 (hybrid: original
vision, shorter first version). This file is the single source of truth for
humans and AI agents working on this repo.

**Anti-mess rules (binding):**

1. **If it isn't in `DESIGN.md`, it doesn't get built.** Propose a change to
   this file first, Andrew approves, then code.
2. **No parallel systems.** Extend the existing engine/state/room definitions;
   never add a second one. Whole-zip overwrites are banned; changes are
   branch → preview → Andrew plays → merge.
3. **Every preview is playable** from New Game to the current endpoint
   (slice-end, later year-end). "Complete" claims require Andrew's
   playthrough, not the agent's assertion.
4. **Spec, code and concept art are different things** and are labelled as
   such; concept images are never presented as in-game screenshots.
5. **Preview before merge.** Nothing goes live without Andrew playing the
   preview first.

---

## 1. Locked vision

Andrew's explicit decisions from the original design chat ("Architecting HK
Teacher Simulator", 20 Nov 2026) are **locked**. Gemini inventions Andrew
merely did not correct are **negotiable** and flagged below.

### Pillars

- **The Impossible Job:** there is always more to do than time allows;
  prioritisation, not competence, is the skill.
- **People Over Meters:** NPCs remember, gossip and change behaviour.
  **No visible numbers** — every internal number is shown as words,
  behaviour or physical artefacts. Trade-offs are visible, odds are not
  transparent.

### Who you are

- A newly graduated Hong Kong secondary-school **English teacher** surviving
  one school year.
- 18 classes, 1A–6C. You teach English to **two classes**: one pastoring +
  teaching, one teaching-only. The two classes are **randomised, with
  junior-form preference**. Only those two classes' **~40–45 named students**
  are fully simulated; the other 16 classes are ambient set dressing.
  English only in v1.
- **Rotating timetable:** 6 periods/day, 2–3 taught lessons/day, double
  lessons for each taught class. Real-time clock: **40× in lessons, 60×
  around campus, 72× after school** (fatigue). A 50-minute lesson ≈ 75 real
  seconds. Timing to be tested/tuned after the map is right.

### Five modes

Week-Planning → School-Day → Scene/dialogue (paused) → Review →
Holiday/Break.

- Sunday review: 3–5 qualitative lines. Monthly panel-head appraisal:
  Below / Meeting / Above, plus a specific criticism and expectation.
- Scene choices show effort bands **低 / 低中 / 中 / 中高 / 高 / 極高** and
  qualitative risk — never success percentages.

### Hidden systems (never shown as numbers)

- Six traits: Subject Knowledge, Social, Luck (never grows), Physique,
  Patience, Resilience — with hidden growth ceilings.
- Six meters: Energy (floor 3), Stress (danger thresholds 45 and 48),
  Standing, Reputation, Parent Trust, Satisfaction.
- Read diegetically: posture/slouching, walk speed, coffee craving, desk
  clutter, jitter, screen vignette; relationship attitude bands
  Wary → Guarded → Neutral → Warm → Devoted.
- Manual scene rolls clamped 18–88% (internal only).

### The Leftover List — the central consequence engine

- Three slots, non-stacking, FIFO. Unfinished work first returns "quietly"
  as reminders, then "loudly" when a fourth item would push the oldest out:
  the oldest **erupts** that week as a complaint, phone call, gossip or
  escalation.

### Classroom play

- 2–4 incidents in a normal lesson, 3–5 in a double. Incident students show
  a rectangular "!" bubble; you must **walk over** — no modal auto-open.
- Standing at the podium advances syllabus progress. Walking to a student
  pauses teaching and opens a paused Traditional Chinese dialogue scene;
  teaching **auto-resumes** when dialogue closes (explicitly no "walk back
  to podium" tax).
- Finishing syllabus and incidents early can earn rapport.

### Homework pipeline

- Homework **auto-delivered to your desk at 08:20** after class-teacher time.
  Desk ledger shows submission counts and missing names.
- English marking: dictation/grammar tick-and-cross; composition
  error-spotting (tense, subject–verb agreement, Chinglish).
- Missing homework chased at breaks/lunch by finding the student, or raised
  in lessons. Repeat defaulters: **16:00 detention, which you must
  supervise** after school.
- Year-long exercise-book audit log → **June 六月查簿** (vice-principal book
  inspection: unmarked backlog + missing-book follow-up).

### After school and recovery

- Staying or leaving is a **conscious player choice** — no forced
  after-school pop-up (an advice pop-up is acceptable).
- **Approved default (2026-12-11):** leave freely after your last
  duty/lesson, with **19:00 janitor curfew （校工鎖門）** as the hard stop:
  time stops, desk/room/phone actions lock, you must leave.
- Micro-recoveries, deliberately scarce: desk nap for a chosen
  **10/20/30 minutes （趴喺枱面小睡）**, coffee / Hong Kong milk tea, snacks,
  **同隔離位傾偈** (chat with neighbouring teacher: stress relief + gossip).
  Cantonese action labels are part of the design and stay.
  Out-of-school life in v1 = go home and rest.

### Calendar (full year)

- **Late August:** two-week pre-term onboarding — return to school, learn
  controls, walk the campus, meet colleagues.
- **September:** chaotic start, circulars. **October week 3:** trial
  inspection / probation observation. **November:** uniform-test marking
  surge. **Dec–Jan:** mid-year exams, Christmas duty, Lunar New Year break.
  **Feb–Mar:** Parents' Day — the parent-trust reckoning. **Apr–May:**
  Easter / final-exam sprint. **June:** final exams, promotion meetings,
  panel appraisal, 六月查簿.
- ECA duties: acknowledged, explicitly deferred until after the backbone,
  calendar hooks reserved.

### Win / fail

- **Win:** survive the year and secure **contract renewal** (possible Year 2
  carryover).
- **Fail:** escalation ladder — Stage 0 informal nudge → Stage 1 written
  warning/remediation → Stage 2 formal warning/support plan → Stage 3
  dismissal review / game over. Instant fail only for signposted
  safeguarding failures or falsified academic/attendance records.
- No graded-ending taxonomy.

### Automation (two kinds, both approved)

- **Simulate the day:** player-set stance — 保底交差 (admin first) /
  學生為本 (students first) / 準時收工 (preserve self) / 平均應付 (balanced)
  — with more random outcomes.
- **Simulate the work:** skip mundane minigames or obedient classes.
- **Hard rule:** simulation success can never exceed a hidden **70%**, and
  outcomes skew mediocre-bad/bad so manual play is worth more. (Exact
  distribution is negotiable; the cap and skew are locked.)
- **Locked/crucible days must be played.** Routine days may be simulated,
  with **emergency interrupts** pulling you back for leftover overflow,
  stress/energy danger, or urgent events.

### Save

Regular autosave, **local-first**. **Approved default (2026-12-11):** local
autosave only for the first slice; no Google/Firebase sync until the full
year works.

### Map geography (locked — fix alignment, never the geography)

- **Staffroom:** player's desk in the centre, colleague desks in regular
  arrangement, snacks/drinks on the **left**, bookshelves + exit on the
  **right**. Approaching the desk + interact opens a **centred
  teacher's-tasks pop-up** (not a bottom panel). Exiting right leads to a
  **three-way junction**.
- **G/F:** canteen + playground, central stairs **up only**.
- **1/F:** school office + principal's office to the **north**; Forms 1–2
  classrooms facing each other eastwards — **1A/2A, 1B/2B, 1C/2C, opposing
  doors**; stairs up/down.
- **2/F:** staffroom on the **left**, Forms 3–4 classrooms on the **right**,
  central stairs up/down.
- **3/F:** Forms 5–6 classrooms, stairs **down only**.
- Six classrooms per floor in opposing pairs; **all 18 enterable**, identical
  layout, differently named. Principal's office: **two desks** (principal +
  vice-principal).
- **Classroom view:** doors always on the **right**; student desks/students
  face the **bottom** of the screen; teacher's back to camera, facing the
  top/students.
- **Art/controls:** HD illustrated, backgrounds then sprites; male/female
  player in business casual; colleagues in "old money" coloured business
  dress; student uniforms referenced to two HK schools **without naming
  them in game**; back-facing sprites; **WASD/arrows + bottom-left virtual
  keypad + click/tap-to-move**; browser- and mobile-friendly.
  "High definition is the key."
- **Approved default (2026-12-11):** art regenerated/reworked to one
  consistent **top-down ¾ perspective** (staffroom as style reference),
  **2/F sample approved by Andrew before** the other floors, WebP
  compression. Geography never changes during phasing; only art/alignment
  catches up to it.

### Deferred (not the slice, not first)

Personal life, functional/admin groups (SEN, careers, counselling),
promotions (explicitly *not* first), CPD, ECA duties.

### Negotiable Gemini inventions (confirm or replace)

Staff names Lau Sir, Ms Cheung, 張科主任， 周副校長， 陳老師， 吳老師
(**approved default: keep for the slice, rename any time** — they're labels,
not systems); exact simulation percentages; checkpoint-autosave
anti-save-scumming details.

---

## 2. First playable slice (hybrid first version)

**Slice: late-August onboarding → September → October trial inspection**,
at original pacing (~10–13 real minutes per manually played day). It proves
every core system once, end to end, and ends on a real reckoning.

| Block | Locked / crucible days (must play) | Simulatable routine days |
|---|---|---|
| **Late August** (2 onboarding weeks) | **Day A1** — return to school: learn controls, walk the four floors, find staffroom/desk, meet colleagues. **Day A2** — receive two randomised classes + rotating timetable, set up desk/ledger, first circulars | Remaining onboarding as short narrative/simulated beats |
| **September** (20 school days) | **Sep Day 1** first teaching day; **first homework cycle day** (08:20 delivery, ledger, missing names, chasing); **first leftover-pressure day** (quiet→loud moment); **end-Sep day** (Sunday review + first monthly appraisal) | Other ~16 days: simulate-the-day with stance, emergency interrupts on |
| **October weeks 1–3** (15 school days) | **Pre-inspection day** (preparation trade-offs); **trial inspection day** (observed lesson, cannot simulate); **feedback day** (inspection feedback + slice-end appraisal; slice ends) | Other ~12 days: simulate-the-day with stance, emergency interrupts on |

- **9 locked days** (7 full), ~28 simulated days with emergency interrupts,
  weekly planning/Sunday review, monthly appraisal.
- **Estimated slice play time ~2–2.5 hours**, save-and-resume. If it must be
  shorter, cut locked days — do not speed up days.
- Holiday mode is not in the slice (first holiday is Christmas/LNY); its
  hook stays, unentered, by design.
- **"Done" means:** playable August → October feedback with no dead ends or
  stuck loops; save/load clean at any day boundary; every core system
  (map/movement with time cost, timetable/clock, two randomised classes,
  incidents, homework loop, leftover FIFO eruption, micro-recoveries,
  after-school choice + curfew, hidden meters read diegetically,
  simulate-day/work with 70% cap, emergency interrupts, review/appraisal,
  escalation Stages 0–1 reachable, local autosave) demonstrably fires at
  least once; no visible numbers in UI; build passes and deploys; Andrew
  has played the preview start-to-slice-end and approved it before merge.
- **Not in the slice:** Nov–Jun content, Parents' Day, exams, June 查簿
  event itself (ledger must already be recording for it), holiday content,
  ECA, promotions, personal life, functional groups, CPD, Google/Firebase
  sync, Year 2 carryover.

---

## 3. Phase roadmap

Every phase: branch → Vercel preview → Andrew plays → merge. No phase starts
until the previous preview is approved.

- **Phase 0 — Build, deploy, single source of truth.** Delete dead
  `CampusViewport.tsx`, unused import/deps, commit lockfile, archive clearly
  unused assets, add this `DESIGN.md`. Preview: same game, but live =
  latest. No gameplay change.
- **Phase 1 — Map sample: 2/F in one perspective.** Data-driven
  `src/world/rooms.ts`; rebuild 2/F only (staffroom, corridor, Forms 3–4
  classrooms incl. template classroom) in top-down ¾; paired door spawns;
  collision; labels on approach; movement costs time; remove
  label-teleport/free quick-jump, keep timetable navigation help as charged
  auto-walk; WebP backgrounds. Preview: Andrew walks 2/F and approves the
  sample before other floors.
- **Phase 2 — Slice systems in dependency order.** State/save integrity →
  clock/timetable/lessons/incidents → costs/pressure/curfew/diegetic
  meters/escalation 0–1 → leftover FIFO eruption → homework loop closure →
  automation (stances, 70% cap, interrupts) → remaining floors (G/F, 1/F,
  3/F) reusing the approved template, all 18 classrooms enterable.
  Preview: one manual + one simulated September week where choices hurt.
- **Phase 3 — Slice calendar and content.** August onboarding script,
  September chaos, October inspection sequence, planning/review/appraisal
  content, incident pool, no-visible-numbers audit. Preview: full slice
  playable.
- **Phase 4 — Slice balance, mobile, approval.** Tune clock speeds, action
  costs, incident/homework volume, simulation skew, thresholds with Andrew
  playing; responsive/mobile layout; instructions; performance. Preview:
  Andrew plays slice on desktop + phone; "done" criteria judged.
- **Phase 5 — Full-year extension, in calendar order.** Nov marking surge;
  Dec–Jan exams/Holiday/LNY; Feb–Mar Parents' Day; Apr–May sprint and
  book-check warning; June finals/promotion/appraisal/**六月查簿 climax**,
  contract-renewal vs dismissal endings. Each block previewable; deferred
  items stay deferred until the year is finished.

---

## 4. Delete vs keep

| Delete / archive | Keep and finish |
|---|---|
| `CampusViewport.tsx` (dead, breaks build) | `HDCampusViewport.tsx` → rewritten around `rooms.ts` (Phase 1) |
| `three`, `zustand`, `lucide-react`, `@types/three` | React + Vite + TypeScript only |
| Free sidebar/desk shortcuts; label-teleport; free quick-jump bar | Priced actions; timetable navigation help with charged auto-walk |
| 18 near-duplicate classroom PNGs, clearly unused art in `public/` (archive) | One classroom background + sign overlays; WebP school set; used sprites incl. back-facing |
| Detention-as-flag; lessons-by-room-entry; gender-select reset | 16:00 supervised detention; timetable-driven lessons; New-Game character choice |
| Visible numbers leaked into UI | Effort bands, qualitative review/appraisal, diegetic meter reading |
| Graded endings, chapter compression, shrunken map (superseded inventions) | Contract renewal vs escalation ladder; original calendar; 18-classroom geography |
| Gemini-invented staff names **if Andrew says replace** | Andrew's locked terms: 校工鎖門, 趴喺枱面小睡, 同隔離位傾偈, 保底交差/學生為本/準時收工/平均應付, 六月查簿 |
| Google/Firebase sync assumption | Local-first autosave (sync only if Andrew later decides) |
| SCENE/HOLIDAY as dead types with no plan | Five modes as designed; Holiday content arrives in Phase 5, hook reserved until then |

---

## 5. Approved defaults (2026-12-11)

Andrew approved rescue plan v2, including these defaults:

1. **After-school leaving:** leave freely after last duty/lesson;
   19:00 校工鎖門 hard curfew.
2. **Slice end:** August → September → October trial inspection, ~2–2.5h;
   if too long, cut locked days, don't speed up days.
3. **Art:** regenerate/rework to top-down ¾, 2/F sample approved first,
   WebP, uniforms without naming reference schools.
4. **Staff names:** keep Gemini names for the slice, rename any time.
5. **Save:** local autosave only for the slice, no Google/Firebase sync.
