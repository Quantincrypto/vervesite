# DESIGN SYSTEM SPECIFICATION: VERVE CAPITAL

## 1. Overview & Creative North Star

### Creative North Star: "The Neon Architect"
This design system rejects the soft, rounded aesthetic of modern consumer web apps in favor of a precision-engineered, high-fidelity experience. It blends the ruthless efficiency of **Minimalist Tokyo** with the high-contrast, data-dense atmosphere of **Cyberpunk** cinematic interfaces (*Psycho-Pass*, *Ghost in the Shell*).

The system avoids "template" layouts through:
*   **Intentional Asymmetry:** Utilizing vertical typography and offset grid anchors.
*   **Data Brutalism:** Treating financial metrics as the primary visual hero, wrapped in "tech-wear" decorative frames.
*   **Atmospheric Depth:** Using deep charcoal voids punctuated by surgical strikes of neon cyan and sakura pink.

---

## 2. Colors

### The Palette
The core of this system is a high-contrast relationship between a void-like background and luminous action elements.

*   **Primary (The Pulse):** `primary` (#a8ffe1) & `primary_container` (#00fcca). Use this for core actions and critical data trends.
*   **Secondary (The Accent):** `secondary` (#fc64ca). Inspired by Shinjuku neon; use for secondary triggers and high-priority alerts.
*   **Tertiary (The Data):** `tertiary` (#e69dff). Used for deep-level information categorization.
*   **Neutral (The Foundation):** `background` (#0a0e14) to `surface_container_highest` (#20262f).

### The "No-Line" Rule
Standard 1px solid borders are strictly prohibited for structural sectioning. Instead:
1.  **Tonal Shifts:** Define sections by alternating between `surface` (#0a0e14) and `surface_container_low` (#0f141a).
2.  **Ghost Borders:** If a container requires a perimeter, use `outline_variant` (#44484f) at 20% opacity.
3.  **Light Triggers:** Use a 1px `primary` border *only* for active states or focused inputs to simulate a powered-on machine.

### Surface Hierarchy & Glassmorphism
Nesting should feel like hardware layers.
*   **Base:** `surface`
*   **Cards:** `surface_container`
*   **Floating Modals:** Use `surface_bright` with a 12px `backdrop-blur` and 60% opacity to create a "Frosted HUD" effect.

---

## 3. Typography

The type system balances the technical rigidity of **Space Grotesk** with the clean legibility of **Inter**.

| Level | Token | Font | Size | Character |
| :--- | :--- | :--- | :--- | :--- |
| **Display** | `display-lg` | Space Grotesk | 3.5rem | Bold, All-Caps, Tracking -2% |
| **Headline** | `headline-md` | Space Grotesk | 1.75rem | Medium, Technical precision |
| **Title** | `title-lg` | Inter | 1.375rem | Semi-bold, High-contrast |
| **Body** | `body-md` | Inter | 0.875rem | Regular, High readability |
| **Label** | `label-sm` | Space Grotesk | 0.6875rem | Bold, Monospace-feel, All-caps |

**The Kanji Accent:** Every major section header (`headline-lg`) must be accompanied by a subtle Kanji subtitle (e.g., 投資 - *Investment*) using `on_surface_variant` at 40% opacity. This is a decorative anchor, not a translation.

---

## 4. Elevation & Depth

### The Layering Principle
Elevation is not achieved through height, but through **Luminance**. 
*   **Level 0 (Deepest):** `surface_container_lowest` (#000000) for "well" patterns and background voids.
*   **Level 1 (Default):** `surface` (#0a0e14).
*   **Level 2 (Raised):** `surface_container` (#151a21) with a 1px "Ghost Border".

### Ambient Glows
Traditional drop shadows are replaced by **Ambient Neon Diffusion**.
*   **Active Glow:** Instead of `box-shadow: 0 4px 10px black`, use `box-shadow: 0 0 15px rgba(0, 255, 204, 0.15)`.
*   **The "Cathode" Effect:** Primary buttons should have a subtle inner glow (`inset`) to mimic a back-lit physical console.

---

## 5. Components

### Buttons (Tactile HUD)
*   **Primary:** Background `primary_container`, Text `on_primary_container`. 0px border-radius. Add a small `[` and `]` bracket icon on hover.
*   **Secondary:** Ghost style. `outline` color, 0px radius. On hover, fills with 10% `primary` opacity.

### Tech-Wear Cards
*   **Geometry:** Sharp 0px corners. 
*   **Details:** Add a 4px diagonal "clipped corner" effect on the top-right using a CSS clip-path.
*   **Labels:** Every card must feature a "Functional Label" in the top-left (e.g., `[SYSTEM_STABLE]`) using `label-sm` in `primary` color.

### Input Fields
*   **Base State:** Underline only (2px `outline_variant`). 
*   **Focus State:** Full 1px border of `primary` with a 4px glow. Label shifts to `secondary` (Sakura Pink).

### Data Visualization
*   **Graphs:** Use `primary` for the stroke. Fill the area under the curve with a gradient from `primary` (20% opacity) to `transparent`.
*   **Dividers:** Strictly prohibited. Use 32px or 48px of vertical whitespace to denote content shifts.

---

## 6. Do's and Don'ts

### Do
*   **DO** use varying font weights to create a "dense" data hierarchy that looks like a stock ticker or terminal.
*   **DO** use "Tech-Brackets" `[ ]` and "Plus-Anchors" `+` at the corners of containers.
*   **DO** lean into the "Tokyo Night" vibe—dark backgrounds are the canvas; color is the light.

### Don't
*   **DON'T** use border-radius. This system is built on 0px "Sharp Edge" architecture.
*   **DON'T** use standard grey shadows. Shadows should be non-existent or tinted with `primary` or `secondary` hues.
*   **DON'T** center-align everything. Use left-aligned "Editorial" layouts with significant asymmetric gutters on the right.
*   **DON'T** use icons without labels. Every icon is a technical readout and needs a supporting descriptor.