# My Health Sport — Roadmap

## V1 — Core Training App ✅
- Home & Gym workshops with adaptive themes
- 22 animated SVG exercises with posture cues
- Customizable workout editor (sets, reps/time, rest, weights, circuit rounds)
- Guided workout player with countdown ring, beeps & EN/FR voice coach
- Progress tracking (streaks, 5-week heatmap, weight chart, badges, history)
- English Word of the Day + offline PWA support

## V2 — Gamification & Daily Habits ✅
- **Mini Coach ("Spark")**: reactive mascot with 3 personalities (Friendly, Strict, Funny) and EN/FR coaching lines
- **XP & Levels**: Rookie → Challenger → Athlete → Warrior → Beast → Legend
- **Daily Quests**: 3 daily missions with bonus XP
- **Streak Freeze**: shield to protect streaks on rest/unexpected days
- **Hydration Tracker**: quick glass-by-glass daily water counter
- **Body Measurements**: waist, chest, arms & thighs tracking with deltas
- **Post-Workout English Mini-Quiz**: 3 quick questions to lock in vocabulary (+25 XP)

## V3 — Pro Workout Experience ✅
- **100% Sport & Santé Focus**: removed English-learning modules (Word of the Day & English Quiz) and replaced the 3rd daily quest with logging weight/measurements
- **Full Bilingual App (FR / EN)**: switch the entire app interface, exercises, and coach between Français and English
- **Improved Voice Coach**: smart natural-voice ranking (Neural/Enhanced/Premium/Google voices) + in-app voice selector per language
- **Hybrid Music Player & Audio Waves**: offline local MP3/M4A library (IndexedDB) with real-time Web Audio FFT equalizer, beat halo & voice-coach auto-ducking; YouTube / YouTube Music full-track dock; persistent Spotify dock with companion background waves
- **Guided Warm-up & Stretching**: 3-min pre-workout warm-up & post-workout stretch routines (with 1-tap launch on Today & post-workout screen)
- **Expanded Library (40 exercises, 11 presets)**: low-impact / no-jump home cardio, more dumbbell, core & mobility moves with animated SVG figures
- **Weekly Planner & Reminders**: assign workouts or rest days to each weekday + optional daily reminder notifications
- **Advanced Stats**: total volume lifted (kg/t), muscle-group balance bars, personal records (PRs), month-over-month comparison
- **Unlockable Themes & Spark Outfits**: 5 app color themes & 5 Spark mascot outfits unlocked automatically with XP
- **Spark 2.0**: living animated mascot (breathing, blinking, 7 moods incl. evening streak-danger rescue, rank visual evolution, tap-to-react, contextual daily insights & post-workout feeling reactions)
- **Programs, Auto-Progression & Pro Control (V3.8)**: 4 multi-week guided programs with auto-filled schedule & XP completion bonus; feeling-based auto-progression (+2.5 kg / +2 reps / +5s or +10s rest); Pro mode with custom exercises, notes, tempo, supersets & live kg/reps logging in workouts
- **Design Pillar 1 — Starship Foundation (V3.9)**: deep aerospace obsidian palette with specular titanium rims & 6 curated themes (incl. Starship Titanium & Aurora), sentence-case `Plus Jakarta Sans` + tabular `Space Grotesk` telemetry typography, Apple spring physics, and standalone Web Audio micro-acoustics & haptic engine (`js/sfx.js`)
- **Design Pillar 2 — Dual Figure Engine (V3.10)**: keep minimal stickman style (`Épuré`) alongside the sculpted **Anatomical Pro** SVG engine (`js/anatomy.js`) with 12 dynamic muscle groups, primary thermal coral / secondary amber illumination, rep-synced contraction pulse, and live 1-tap style switching
- **Design Pillar 3 — SpaceX Mission Cockpit (V3.11)**: live telemetry header (`time · kcal · step`), segmented mission timeline, 60-tick precision chronograph dial with `3·2·1` urgent pulse, enlarged spotlight stage with live `Anatomie ↔ Épuré` toggle, `Up next` preview pill, and frosted bottom thumb console
- **Design Pillar 4 — Screen Refinement & Visual Hierarchy (V3.12)**: decluttered *Today* (Spark spotlight, Hero with floating context tag & slim mobility chips, unified Daily Habits + Hydration divider list, unified Weekly Activity + telemetry card), structured *Workouts* library toolbar, and 3-tab *Progress* telemetry view (*Overview*, *Body*, *History*) with unified Rank + KPIs and Insights cards
- **Athlete Hub — Reorganized *Me* Page (V3.13)**: split *Me* into 3 clean tabs — **Profile** (Athlete ID hero card with avatar/monogram, motto, rank bar & live BMI/Streak/Workouts telemetry, identity & biometrics, primary goal, fitness level, customizable daily water goal & quick milestones), **Settings** (Training & Visuals, Coach & Audio, Music, Language & Reminders), and **Other** (Themes & Spark outfits, Data & Backup, Install guide, About)
- **Offline Vector Icon Pack (V3.14)**: standalone `js/icons.js` combining Lucide crisp stroke icons with Phosphor Duotone semantic sport/health icons (100% offline, zero CDN, adapts to all 6 themes), replacing keyboard emojis across *Today*, *Progress*, *Badges*, *Me Hub*, *Themes & Spark*, and toggles
- **Smart Recovery, Adaptive Routines, Flash Challenges & Pro Timers (V3.15)**: physiological 6-zone recovery engine (`js/recovery.js`) with Front/Back anatomical recovery map, hydration (+6%) & stretch (+12%) recovery boosts, manual soreness override, Spark recovery coaching, automatic Today routine switching & pre-start *Mode Adapté* gate, 5 Flash Challenges (incl. *Défi 200 Squats*), and Pro Interval Timers (*Tabata / EMOM / AMRAP*) in `js/bonus.js`
- **Essential Design Polish & Dedicated Hub Pages (V3.16)**: replaced inline carousels on *Workouts* with clean square hub tiles (2 in Guided, 3 in Pro) opening dedicated full-screen pages for *Programs*, *Flash Challenges* & *Pro Timers*; 100% vector UI icons across ranks/programs/planner; single-line headers; compact weekly planner; honest global `Partiel` recovery badge when a muscle is fatigued; non-truncating player `Adapté` tag; refined nav focus ring
- **Universalization & International Units (V3.17)**: removed all hardcoded personal strings (`Nathan`, `2027`, generic phrasing) so anyone can onboard cleanly; added `js/units.js` (`Metric: kg/cm/L/km/h` ↔ `Imperial: lbs/in/ft-in/fl oz/mph`) with locale auto-detection (`en-US` → Imperial), metric-internal storage, and switchers in Onboarding & *Me → Settings*; wired live unit conversions across *Today* hydration, *Progress* weight/chart/volume/PRs/measurements, *Me → Profile*, *Editor*, *Custom Exercises*, and *Player*
- **Scientific Engine & Animated Cardio Machines (V3.18)**: added standalone `js/science.js` (`1RM` Epley, `BMR` Mifflin–St Jeor with biological sex selector, `TDEE` with trailing 4-week activity factor, `33 ml/kg` + sweat hydration target, Foster sRPE `ACWR` sweet-spot bar, and `(i)` formula reference sheets); added 5 animated gym cardio machines (`treadmill`, `bike`, `rower`, `elliptical`, `stair`) with dual **Anatomical Pro & Minimal** live SVG animations (`js/figure.js`, `js/anatomy.js`), speed-coupled wheel/belt/tread motion, **ACSM / Concept2 / Compendium** Gross vs Net kcal math, Live & Quick Log modes, and Smart Recovery integration
- **Gym Programs, Gym Challenges, Custom Program Builder & Honest Custom Exercises (V3.19)**: added `Gym / Home / All` filters on *Programs* & *Challenges* defaulting to the active mode; added 3 gym-specific programs (*Upper / Lower Hypertrophy*, *Gym Hybrid Cut*, *Cardio Engine Machines* supporting `machine:<id>` slots) and 4 gym/machine flash challenges (*2,000m Row*, *5K Treadmill*, *100 Floors Climb*, *50 Deadlifts*); added Pro **Custom Program Builder** (`S.customPrograms` with full progress tracking, activation & delete); upgraded **Custom Exercises** with honest **Estimated (~MET)** vs **Free (no kcal)** calorie tracking modes
- **Badges 2.0 (V3.20)**: modular `js/badges.js` with **30 bilingual badges** across 5 categories (*Consistency, Volume, Strength, Cardio, Mastery*) and 4 metallic tiers (*Bronze, Silver, Gold, Titanium*), live progress bars on every locked badge, tier counter summary pills, category filters, and synced *Me → Profile* milestone count
- **Share Cards, Library Search & Privacy Sheet (V3.21)**: offline **Strava-like PNG Share Card** generator (`720×900` HTML5 `<canvas>` with Download PNG & Web Share API) accessible from workout *History*; live **Exercise Library search bar** + **equipment filter** (`All gear / Bodyweight / Weights`); dedicated **Privacy & Local Data** sheet in *Me → Other*
- **Home/Gym Separation & Pre-V4 Polish Pack (V3.21.1–V3.22)**: hid *Machines* hub tile in *Home* mode and auto-synced hub filters/counts on place switch; fixed `machine:<id>` slots across Weekly Planner strip, `openPlan()`, 1-tap program launch & `finishMachineSession()` progression; added direct **Share** buttons on workout & machine completion screens; replaced `0 kcal` on free custom-exercise workouts with **Free / Libre**; removed legacy dead `BADGES` code; replaced all 8 native `confirm()` dialogs with the in-app `uiConfirm()` bottom sheet modal


## V4 — Play Store & Cloud
- **Android Capacitor Packaging & Privacy Policy (V4.0–V4.0.1) ✅**: bilingual `privacy.html` (EN/FR, linked from *Me → Other → Privacy*), `js/native.js` Capacitor bridge (hardware back button, `#06080c` status bar, splash screen auto-hide, native haptics, native Android TTS, SW guard), `capacitor.config.json`, `scripts/sync-web.mjs`, Pillow adaptive icon/splash generator (`scripts/generate-android-assets.py`), and GitHub Actions APK builder (`.github/workflows/android-build.yml`)
- **Spark IA Phase 1 — Floating Button, Hybrid Chat UI & Prebuilt Actions (V4.1–V4.1.1) ✅**: draggable edge-snapping & hideable floating Spark IA button (`#spark-ai-fab` with bottom-center `×` drop-to-hide zone + *Me → Settings* toggle/reset) + Today pill, full-screen glassmorphic chat interface, expandable categorized **12 bilingual prebuilt actions** drawer (`js/spark-ai.js`), live typing autocomplete, animated 3-bar typing wave, read-aloud button, contextual chips, and strict **2-step Authorize → Apply Preview → Final Confirm / Restore** execution engine
- **Spark IA Cloud (Gemini Flash API), Voice Input & Supabase (V4.2)**: secure Edge Function proxy for unlimited open-ended coaching, **microphone voice-to-text input** (native Android SpeechRecognition + Web Speech), cloud sync & user accounts
- Google Play Store release (signed `.aab`) & Freemium / Pro unlock
