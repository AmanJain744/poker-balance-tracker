# High-Level Design (HLD)

# Poker Balance Tracker (Web Application)

**Version:** 2.0  
**Technology Stack:** React + TypeScript + Vite

---

## Overview

Poker Balance Tracker records the **net gain/loss** for each player in every round. Each round must balance to **0**, ensuring all winnings and losses are accounted for.

The application is entirely client-side and stores data in the browser.

---

## User Flow

1. Create a game.
2. Enter player names.
3. Select the number of rounds.
4. Enter values for each player for the current round.
5. Display the current round total.
6. Allow advancing only when the round total is **0**.
7. Repeat until all rounds are complete.
8. Show the final totals for each player and verify the grand total is **0**.

---

## Functional Requirements

- Create a game.
- Enter number of players.
- Configure the number of rounds.
- Display the current round (e.g. Round 3 / 10).
- Initialise every player's value to **0** at the start of each round.
- Display the live round total.
- Prevent moving to the next round until the total is **0**.
- Allow editing previous rounds.
- Display final totals at the end.
- Persist games using Local Storage.

---

## High-Level Architecture

```text
Browser
   │
   ▼
React SPA
   │
 ├── UI Components
 ├── Game State (Context + Reducer)
 ├── Calculation Engine
 └── Local Storage
```

---

## Component Structure

```text
App
├── Header
├── CreateGamePage
├── RoundPage
│   ├── RoundHeader
│   ├── PlayerEntryTable
│   ├── RoundSummary
│   └── RunningTotalsDrawer
├── SummaryPage
└── Footer
```

---

## Data Flow

```text
Enter Values
    │
    ▼
Reducer
    │
    ▼
Update Round
    │
    ├── Validate Round Total == 0
    ├── Save to Local Storage
    └── Recalculate Running Totals
```

---

## Data Model

```ts
interface Player {
  id: string;
  name: string;
}

interface Round {
  number: number;
  values: Record<string, number>;
}

interface Game {
  id: string;
  players: Player[];
  rounds: Round[];
  totalRounds: number;
  createdAt: string;
}
```

Totals are derived from round data and never stored separately.

---

## UI Design

### Create Game
- Player names
- Number of rounds
- Start Game

### Round Screen
- Round X / N
- Editable values for every player
- Live **Round Total**
- Balance indicator:
  - ✅ Balanced (0)
  - ⚠ Not Balanced
- Previous / Next buttons
- Next disabled until balanced
- **View Running Totals** collapsible panel

### Summary Screen
- Final total for every player
- Grand Total (must equal 0)
- Game complete indicator

---

## Recommended UX

- Keep running totals hidden by default.
- Show them only when the user taps **View Running Totals**.
- Add an **Auto Balance** option that automatically fills the last player's value so the round total becomes 0.

---

## Folder Structure

```text
src/
├── components/
├── pages/
├── context/
├── reducers/
├── hooks/
├── services/
├── utils/
├── types/
└── assets/
```

---

## Future Enhancements

- Multiple saved games
- Game history
- CSV/PDF export
- Dark mode
- Progressive Web App (PWA)
- Cloud sync
- Multiplayer
