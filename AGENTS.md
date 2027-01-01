# Project Rules: Arrival-First GPS Dark-Fantasy Deckbuilder

## 1. Core Concept & Non-Negotiables
- **Genre:** Single-player, arrival-based GPS tactical deckbuilder (*Slay the Spire* combat) with generational permadeath (*Rogue Legacy* bloodlines).
- **Hero Combat Style:** 80s Retro Action-Cartoon Street Brawler (*Rocky* / *Streets of Rage* vibe meets 80s sword-and-sorcery cartoon). The hero fights bare-knuckle, with kicks/grapples, improvised street props (folding chairs, traffic cones, shopping trolleys, milk crates), and **Signature Dirty Moves** (Throat Jab, Low Blow, Slap of Disrespect, The Crow Peck, "What's That Behind You?") that disrupt enemy intents, strip block, and weaken/blind pompous foes. Never give the hero bladed weapons.
- **No Live Walking Map:** NEVER build a live GPS walking map with a moving avatar. The primary screen is an atmospheric **Arrival Encounter Card** triggered when the player opens the app in a new location cell. Maps only exist as a stylized parchment **Territory Ledger**.
- **Anti-Grind Philosophy:** Progression is driven by tactical builds, card synergies, and Poise-breaking—never stat-grinding or HP sponges.

## 2. Tech Stack & Architecture
- **Platform:** Mobile-first Progressive Web App (PWA), portrait 9:16 layout, optimized for one-thumb play on 390x844 viewports.
- **Zero Backend:** Pure client-side HTML/CSS/JS (or lightweight Vite + Vanilla JS/TS). Deployable directly to GitHub Pages.
- **Persistence:** `localStorage` or `IndexedDB` for hero state, bloodline lineage, gear, heirloom cosmetics, territory tiers, and nemesis memory.
- **Procedural Audio:** Synthesize all UI and combat SFX using the browser **Web Audio API** (card draw whoosh, metallic block clang, bassy Poise-shatter boom). Do not rely on external MP3/WAV files.
- **Debug Mode:** Always maintain a discrete, toggleable **Dev Bar** (hidden behind a subtle corner tap or toggle) that allows spoofing GPS locations (presets: Nambour, Shinjuku, Istanbul), forcing encounters, and triggering weekly boss resets.

## 3. Visual Identity ("1980s Retro Sword-and-Sorcery Saturday Morning Cartoon")
- **Visual Style:** 1980s Retro Sword-and-Sorcery Saturday Morning Cartoon (inspired by classic 80s barbarian fantasy animation, strictly original characters and designs).
- **Palette:** Sunset violet and deep indigo skies (`#241938` to `#4a2545`), warm amber horizon (`#e88b3a`), riveted antique bronze/gold UI frames (`#c99b3b`), crimson HP/intent (`#c93636`), and glowing arcane cyan energy crystals (`#3ec5e8`).
- **Typography:** Bold, heroic chiseled serif headers paired with crisp, high-contrast comic/sans body text on warm parchment card plates.
- **Hero Visual Identity (1980s Golden-Era Bodybuilding Street Brawlers):**
  - All playable Heirs (both male and female) are hyper-muscular 1980s gym/aerobics street brawlers rendered in bold-outline Saturday Morning Cartoon style.
  - Procedural mix-and-match Heir visuals include:
    - *Hair/Head:* Feathered blonde mullets, big 80s permed/crimped hair, thick power-mustaches, white sweatbands, and neon bandanas.
    - *Tops:* Black fishnet crop tops, cut-off gym tanks, yellow/blue stringer singlets, and neon 80s leotards.
    - *Bottoms & Accessories:* Red/black dolphin shorts with white trim, thick leather lifting belts, striped wristbands, bright scrunched neon legwarmers, striped tube socks, and high-top sneakers.
    - *Weapons:* Strictly taped fists and improvised street props (folding chair, traffic cone, milk crate, shopping trolley). Never bladed weapons.
- **Enemy Tone:** Comedic, larger-than-life fantasy misfits (e.g., drunk tavern dwarves, three goblins in a trenchcoat, overly dramatic toll bandits, and ridiculously pompous Suburb Overlords) whose telegraphed Enemy Intents are funny and tied to Poise-break counterplay.
- **Tactile Juice:** Cards must fan cleanly at the bottom of the screen, lift on hover/touch, and trigger visual feedback (hit-flash, floating damage numbers, subtle screen shake on Poise Break). No generic flat Bootstrap/Material UI cards.

## 4. Core Game Systems (Phased Rollout)
- **Gear-Driven Deck:** Equipped gear (Weapon, Off-Hand, Armor, Boots) determines the 12–15 card deck.
- **Combat Loop:** 3 Energy per turn, 4-card hand draw, 100% visible **Enemy Intent**, and a **Poise/Break bar** (shattering all pips stuns the enemy for 1 turn and applies 1.5x damage taken).
- **Stakes:** Losing a street encounter adds a **Scar Card** (clogs deck until resting at Home Sanctuary). Losing to a **Suburb Overlord** kills the hero permanently.
- **Bloodline:** On hero death, choose from 3 procedural Heirs (Class + 1–2 quirky Traits). Regional Cosmetics survive death as **Family Heirlooms** stamped with location, date, and generation.
- **Weekly Escalation:** Cleared suburbs reset weekly with a Rival Faction and +1 Threat Tier (T1–T4+), plus Nemesis memory if an Overlord killed a previous heir.

## 5. Development & Testing Protocol
- Build strictly one phase at a time. Do not scaffold future phases until the current phase is playable and verified.
- After every UI change, use the Browser Agent to render the app at `390x844` (mobile portrait), play through the active loop, and verify there is no text overflow, cramped thumb zones, or broken layouts.
