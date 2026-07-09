# VerseFlow (Verse Productivity Hub)

Flow through your day with quiet purpose. **VerseFlow** is a modern daily productivity companion under the premium *Verse* brand identity, fusing task planning, Tibetan-inspired Pomodoro focus intervals, calendar streak habit mapping, and long-term goal tracking into one beautifully calm, fluid workspace.

## 🌟 Core Brand Elements
- **Color Theme**: Deep Emerald/Teal canvas accents (#14B8A6, #10B981) contrasted against rich slate backgrounds (#0F172A) and amber warning highlights.
- **Aesthetic**: Clean, tactile, minimalist design inspired by Notion, Linear, and Focus@Will. Lots of negative space, custom typography pairings (Inter & Space Grotesk), micro-interactions, and canvas-rendered physics animations.
- **Audio Synthesizer**: Implements zero-dependency browser Web Audio API frequency oscillators to synthesize authentic Tibetan Singing Bowls/Zen Chimes for notification tones and gentle woodblock ticking sequences.

---

## 🛠️ Feature Matrix

### 1. Daily Planner (Dashboard)
- **Active Streak Counter**: Combined daily active streak tracking based on task checkoffs, completed focus intervals, or active habit completions.
- **Micro-planner**: Direct quick-add inline task planner prioritizing items for today's agenda.
- **Curated Zen Quotes**: Daily rotating mindfulness wisdom quotes from robin-sharma, James Clear, and more.
- **Onboarding Walkthrough**: Step-by-step interactive onboarding card overlays helping first-time visitors learn core mechanics.

### 2. Smart Tasks Planner
- **Focus priorities**: Categorize actions as High (🔴), Medium (🟡), and Low (⚪).
- **Goal connections**: Directly link tasks to master milestones.
- **Sort and Order**: Move-up and Move-down ordering helpers along with sub-tabs for *Today's Focus*, *Upcoming*, and *Completed* sections.

### 3. Tibetan Focus Timer
- **Customizable Intervals**: Configure duration thresholds for Pomodoro, Short Break, and Long Break blocks.
- **Circular Progress Ring**: Fluid SVG progress ring representing percentage completions.
- **Audio Soundboard**: Select between Tibetan bowl chime completions and continuous woodblock tick triggers.
- **Flow Stream logs**: Historical logging of completed blocks with timestamp and duration metrics.

### 4. Habits Architect
- **Streaks density**: Render a beautiful 30-day block matrix representing repetition completion densities.
- **Weekly Ritual**: Compact Mon-Sun grid allowing quick calendar check-offs on previous days of the current week.

### 5. Goals Board
- **Progress Tracking**: Automatic percentage completion calculators syncing completed linked tasks & active habits.
- **Color Themes**: Give each goal milestone an elegant color palette (Emerald, Teal, Amber, Indigo, Rose).

### 6. Sanctuary Preferences (Settings)
- **Backup Archives**: Export your entire progress database as a single portable JSON file.
- **Workspace Restores**: Import backup JSON files to reconstruct your complete metrics.
- **Wipe and Reset**: Safe-guards to permanently wipe browser storage caches to reboot fresh.

---

## 💻 Tech Stack
- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 (with integrated Google fonts `@import`)
- **Animations**: Framer Motion (`motion/react`)
- **Icons**: Lucide React
- **Persistence**: Reactive Browser `localStorage` cache

---

## 🚀 Local Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Launch the development server**:
   ```bash
   npm run dev
   ```
   The development server will mount on `http://localhost:3000`.

3. **Production build**:
   ```bash
   npm run build
   ```
   Compiles static SPA assets into the `/dist` directory.

---

## 🔮 Roadmap & Extension Ideas
- **Supabase Cloud Synchronization**: Integrate an external relational database layer to allow user logins and cross-device syncing.
- **Gemini Daily Planner**: Utilize the `@google/genai` model to analyze completed habits and suggest daily focus topics based on long-term goals.
- **Focus Soundscapes**: Expand AudioPlayer.ts with synthesized ambient noises (rain, ocean waves, white noise waves) using the Web Audio API.
