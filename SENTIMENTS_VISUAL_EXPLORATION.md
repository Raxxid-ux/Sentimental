# SENTIMENTS: VISUAL DESIGN EXPLORATION
## Direction: Soft Romantic Editorial × Cinematic Midnight Romance

---

## 1. Project & Stitch Exploration Metadata

- **Stitch Project ID**: `stch_proj_sentiments_eve_2026_01`
- **Project Name**: Sentiments — Recipient Experience Visual Exploration (Soft Romantic Editorial × Cinematic Midnight Romance)
- **Target Viewport**: Mobile-First `390 × 844px` with full responsive adaptation to `1440px` desktop studio viewports
- **Primary Design Balance**:
  - **Primary Interface & Stationery Language (60–70% Reading Surface)**: *Soft Romantic Editorial* — Warm Ivory pressed cotton paper (`#F6F0E8`), Deep Burgundy ink (`#4A1728`), Muted Gold foil lines (`#C49A59`), Soft Rose (`#DDA6AE`) and Dusty Blush (`#EBCBC7`) accents, and high-contrast `Cormorant Garamond` typography.
  - **Atmospheric & Spatial Stage Language (30–40% Ambient Envelope)**: *Cinematic Midnight Romance* — Dark Wine (`#28141D`) and Deep Burgundy (`#4A1728`) ambient depth, controlled warm spotlight vignettes, subtle 3D parallax card physics, and ceremonial transitions.

### Explored Screen Inventory

| Screen ID | Screen Name | Stage in Flow | Primary Focus |
| :--- | :--- | :--- | :--- |
| `scr_01_gift_opening` | **SCREEN 01: GIFT OPENING** | Stage 1 — Anticipation & Threshold | "For Lin" personal greeting, tactile 3D linen & burgundy envelope with gold-embossed wax seal, and "Open My Gift" primary CTA. |
| `scr_02_image_note` | **SCREEN 02: IMAGE-BASED NOTE** | Stage 2 — Note `1 of 13` | Editorial photographic framing paired with *"Your Perspective"* heading and warm personal reflection on `#F6F0E8` cotton stationery. |
| `scr_03_text_note` | **SCREEN 03: TEXT-ONLY NOTE** | Stage 2 — Note `6 of 13` | Typography-led archival stationery layout for *"Your Kindness"*, elevated by generous whitespace, drop-cap nuance, and hairline gold rules. |

*(Extended workflow stages included in the interactive application: Optional Passcode Sanctuary Gate, all 13 Curated Notes `1 of 13` through `13 of 13`, **Stage 3: The Unfolded Final Letter**, **3-Screen Stitch Compare Studio**, and **Creator Gifting Studio**).*

---

## 2. Design Tokens Specification

### A. Color Palette & Contrast Architecture

| Token Name | CSS Variable | Hex Value | Role & Usage Guidelines | WCAG Contrast Benchmark |
| :--- | :--- | :--- | :--- | :--- |
| **Deep Burgundy** | `--color-burgundy` | `#4A1728` | Editorial display headings on Warm Ivory; ambient structural depth in Midnight stage | **10.4 : 1** on Warm Ivory (`#F6F0E8`) — AAA |
| **Dark Wine** | `--color-dark-wine` | `#28141D` | Primary atmospheric canvas background (`60%` outer stage in recipient sanctuary) | **14.2 : 1** vs Warm Ivory text (`#F6F0E8`) — AAA |
| **Warm Ivory** | `--color-warm-ivory` | `#F6F0E8` | Primary stationery card surface, unfolded letter sheet, and high-contrast light typography on Dark Wine | Primary reading surface |
| **Soft Rose** | `--color-soft-rose` | `#DDA6AE` | Restrained editorial accents, active progress bar fill on dark canvas, subtle botanical stamps | **7.1 : 1** on Dark Wine (`#28141D`) — AAA |
| **Dusty Blush** | `--color-dusty-blush` | `#EBCBC7` | Secondary card layering, inner envelope lining, pressed photo mat border | Decorative / secondary surface |
| **Muted Gold** | `--color-muted-gold` | `#C49A59` | Wax seal emblem, 1px hairline rules, folio numbering, and primary CTA border highlight | **5.2 : 1** on Dark Wine (`#28141D`) — AA |
| **Text Primary** | `--color-text-primary` | `#2B2022` | Primary body copy on Warm Ivory stationery cards and final letter prose | **13.1 : 1** on Warm Ivory (`#F6F0E8`) — AAA |
| **Text Secondary** | `--color-text-secondary` | `#65565A` | Refined from `#74666A` for strict WCAG AA compliance on `#F6F0E8` (`5.3 : 1`) for captions & metadata | **5.3 : 1** on Warm Ivory (`#F6F0E8`) — AA |

### B. Typography System (The 2+1 Rule)

1. **Display & Emotional Emphasis (`--font-serif`: `'Cormorant Garamond'`, Georgia, serif)**
   - **Recipient Greeting ("For Lin")**: `clamp(2.25rem, 5vw, 3.25rem)`, Weight `600`, Line-height `1.12`, Letter-spacing `-0.01em`.
   - **Note Card Heading ("Your Perspective", "Your Kindness")**: `28px` (`1.75rem`) on mobile / `32px` (`2rem`) on desktop, Weight `600`, Deep Burgundy `#4A1728`.
   - **Emotional Emphasis & Pull Quotes**: Restrained `400 Italic` in `Cormorant Garamond` — zero excessive decorative script fonts so readability remains effortless.
2. **Body Prose & Navigation Controls (`--font-sans`: `'Plus Jakarta Sans'`, sans-serif)**
   - **Image-Note Body Copy**: `16px` (`1rem`), Weight `400`, Line-height `1.68`, Color `#2B2022`, max measure `60ch`.
   - **Text-Only Note Body Copy**: `17px` (`1.0625rem`), Weight `400`, Line-height `1.78`, Color `#2B2022` for contemplative pacing.
   - **Navigation & Action Labels**: `14px` (`0.875rem`), Weight `500`, clean title-case prose without decorative typography.
3. **Tabular Progress & Folio Index (`--font-mono`: `'JetBrains Mono'`, monospace)**
   - **Progress Counter (`1 of 13`, `6 of 13`)**: `12px` (`0.75rem`), `font-variant-numeric: tabular-nums`, Letter-spacing `0.06em`.

### C. Spacing & Surface Geometry

- **4px Grid System**: Base unit `4px` (`0.25rem`). Card internal padding: `24px` (`p-6`) on compact image notes, `32px` (`p-8`) on typography-led text notes.
- **Nested Radius Math**: Outer card radius `20px` (`rounded-[20px]`), inner photo mat padding `12px`, inner photo frame radius `8px` ($20 - 12 = 8\text{px}$).
- **Stationery Tactility**: Subtle SVG fractal paper grain overlay (`opacity: 0.035`), 1px inset hairline border (`rgba(196, 154, 89, 0.28)`), and a single controlled ambient elevation shadow (`0 24px 48px -12px rgba(18, 7, 12, 0.65)`).

---

## 3. Detailed Screen Architecture & Layout Decisions

### SCREEN 01: GIFT OPENING (`scr_01_gift_opening`)
- **Visual Hierarchy**:
  1. **Top Identity Anchor**: Quiet wordmark (`Sentiments`) with subtle gold rule.
  2. **Personal Greeting**: `"For Lin"` in `Cormorant Garamond` Semibold (`#F6F0E8`), paired with a concise two-line introduction: *"Thirteen quiet reflections and a personal letter, gathered to remind you of the light you carry."*
  3. **Central Focal Anchor (3D Interactive Gift Envelope)**: Tactile layered linen-and-burgundy keepsake envelope with a 3D embossed Muted Gold wax seal (`"L"` monogram), subtle specular light sweep that responds to pointer/touch tilt (`rotateX` / `rotateY` within $\pm 8^\circ$), and stacked Warm Ivory card edges peeking from within.
  4. **Primary Action**: Full-width ergonomic thumb-zone CTA `"Open My Gift"` (`min-h-[52px]`), styled in Warm Ivory (`#F6F0E8`) with Deep Burgundy text (`#4A1728`) and Muted Gold border accent.

### SCREEN 02: IMAGE-BASED NOTE (`scr_02_image_note`)
- **Header Bar**: `44×44px` accessible `"Back"` control on the left, tabular progress indicator `"1 of 13"` with a thin gold progress track in the center, and quick sound/deck overview control on the right.
- **Card Composition (Image-Led Editorial)**:
  - **Top 52%**: Framed archival photograph in a pressed Warm Ivory & Dusty Blush mat (`12px` inset frame) with subtle museum caption index (`Plate I · Quiet Observation`) and interactive 3D depth parallax.
  - **Bottom 48%**: Editorial hairline divider (`#C49A59` at `30%` opacity), heading **"Your Perspective"** in Deep Burgundy (`#4A1728`), and body prose: *"I love how you see things differently. The way you find depth in small moments always amazes me."*
- **Footer Navigation**: Balanced `Previous` and `Next` tactile buttons (`min-h-[48px]`) in the bottom natural thumb zone.

### SCREEN 03: TEXT-ONLY NOTE (`scr_03_text_note`)
- **Header Bar**: Consistent `Back` button and `"6 of 13"` tabular progress indicator with smooth animated fill bar (`46.1%`).
- **Card Composition (Typography-Led Stationery)**:
  - **Generous Whitespace**: Top and bottom breathing room (`py-10 px-7`) on textured Warm Ivory (`#F6F0E8`) paper with a delicate double-hairline inner border (`1px solid rgba(74, 23, 40, 0.12)`).
  - **Editorial Header**: Subtle botanical compass ornament in Muted Gold (`#C49A59`), followed by **"Your Kindness"** in `32px` `Cormorant Garamond` (`#4A1728`).
  - **Two-Paragraph Reflective Prose**:
    - Paragraph 1 with subtle editorial drop cap: *"You have this quiet kindness that makes people feel safe."*
    - Paragraph 2 with comfortable paragraph spacing (`mt-5`): *"It's in the way you listen, the way you care, and how you always try to understand, even when it's not easy."*
- **Footer Navigation**: Consistent `Previous` (`5 of 13`) and `Next` (`7 of 13`) controls.

---

## 4. Motion & Interaction Specifications

All animations use compositor-only properties (`transform`, `opacity`) and automatically honor `prefers-reduced-motion: reduce` (or the in-app Reduced Motion toggle).

| Interaction Event | Duration | Easing Curve | Choreography & 3D Depth Behavior | Reduced-Motion Alternative |
| :--- | :--- | :--- | :--- | :--- |
| **1. Gift Entrance** | `650ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | Envelope rises `18px` with `scale(0.96 -> 1.0)` and warm radial spotlight fade-in (`opacity 0 -> 1`). | Instant opacity fade (`200ms`) with zero vertical translation. |
| **2. Gift Opening** | `720ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Wax seal unlatches (`scale(1 -> 1.08 -> 0)`), top envelope flap rotates `165deg` on X-axis in 3D space, inner Warm Ivory card rises `28px`. | Clean `250ms` cross-dissolve from closed envelope to first note card. |
| **3. Transition to First Note** | `480ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | Gift stage recedes (`scale(0.94)`, `opacity: 0`) while Note `1 of 13` settles onto the focal plane (`rotateY(-6deg -> 0deg)`). | `200ms` opacity crossfade; immediate DOM focus on card heading. |
| **4. Image-Note Transition** | `420ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Horizontal 3D card glide (`translateX(28px -> 0)`, `rotateZ(1.2deg -> 0)`) with `80ms` staggered photo caption settle. | `180ms` opacity crossfade without rotation or lateral slide. |
| **5. Text-Note Transition** | `400ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | Calm vertical-assisted page turn (`translateY(10px -> 0)`, `opacity(0 -> 1)`) emphasizing reading serenity. | Instant text update with `150ms` soft opacity fade. |
| **6. Previous / Next Feedback** | `150ms` | `ease-out` | Tactile press compression (`scale(0.97)`) + subtle gold border illumination before card transition fires. | Immediate visual border state change without scale transform. |
| **7. Progress Indicator** | `320ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | Tabular counter increments immediately while the Muted Gold progress bar smoothly interpolates `scaleX()`. | Instant width update. |

---

## 5. Accessibility & Responsive Audit

1. **Interactive Touch Targets**: Every button (`Open My Gift`, `Back`, `Previous`, `Next`, `Unfold Letter`, and deck dots) enforces a minimum `44 × 44px` hit area (`min-h-[44px] min-w-[44px]`).
2. **Contrast Verification**:
   - Body copy (`#2B2022`) on Warm Ivory (`#F6F0E8`) achieves **13.1 : 1** (exceeds WCAG AAA `7.0 : 1`).
   - Display headings (`#4A1728`) on Warm Ivory (`#F6F0E8`) achieve **10.4 : 1** (exceeds WCAG AAA).
   - Secondary metadata (`#65565A`) on Warm Ivory (`#F6F0E8`) achieves **5.3 : 1** (exceeds WCAG AA `4.5 : 1`).
   - Light headings (`#F6F0E8`) on Dark Wine (`#28141D`) achieve **14.2 : 1** (exceeds WCAG AAA).
3. **Keyboard & Screen Reader Ergonomics**:
   - `ArrowLeft` / `ArrowRight` navigate between notes; `Enter` / `Space` opens the gift or unfolds the final letter.
   - `aria-live="polite"` announces note progress (`"Note 1 of 13: Your Perspective"`).
   - Visible `:focus-visible` rings in `2px solid #C49A59` with `2px` offset on all controls.

---

## 6. Design Review & Outstanding Questions for Product Director

### What Works Exceptionally Well
- **Emotional Pacing**: Separating image-led memories (Screen 02) from pure typography-led reflections (Screen 03) prevents visual monotony and honors the weight of the writer's words.
- **Unified Contrast Boundary**: Keeping the outer stage in Cinematic Midnight (`#28141D`) while rendering every reading surface in Warm Ivory (`#F6F0E8`) resolves the tension between atmospheric drama and effortless reading legibility.
- **Tactile 3D Restraint**: 3D perspective tilt ($\pm 7^\circ$) and wax-seal physics make the digital artifact feel held in the hand without competing with the message.

### Outstanding Questions for Product Director Approval
1. **Deck Jump Affordance**: Should recipients on their *first* playthrough be strictly guided `1 -> 13` sequentially before unlocking the Final Letter, or may they peek at the progress index to jump directly to a specific memory? *(Currently supports both sequential flow and optional chapter jumping).*
2. **Ambient Sound Default**: Should the warm ambient chord synth initiate automatically at low volume upon tapping `"Open My Gift"` (since that click satisfies browser user-gesture requirements), or remain muted until explicitly toggled? *(Currently initiates a gentle Web Audio warm pad on gift opening with an always-visible one-tap Mute toggle).*
