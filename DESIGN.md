# Design Brief: TIGOY.com QuoteFlow

**Tone & Purpose**  
Professional, utilitarian business tool. Minimal decoration, maximum clarity. Transparent pricing builds user confidence.

**Primary Aesthetic**  
Clean, light-themed interface. Indigo-driven accents. Elevated white cards on soft backgrounds. Subtle shadows for depth without drama.

## Color Palette

| Token | OKLCH | Usage |
| --- | --- | --- |
| Primary (Indigo) | `61.5 0.135 265` | Interactive elements, buttons, highlights, radio/checkbox accents |
| Secondary (Slate) | `0.96 0.01 0` | Secondary buttons, muted backgrounds |
| Background | `0.99 0 0` | Page background (off-white) |
| Card | `1.0 0 0` | Card backgrounds (pure white) |
| Foreground | `0.2 0 0` | Text, primary content |
| Muted | `0.92 0.01 0` | Disabled states, secondary text |
| Destructive | `0.55 0.22 25` | Error states, destructive actions |
| Border | `0.9 0.01 0` | Subtle dividers and input borders |

## Typography

| Tier | Font | Scale | Weight | Use |
| --- | --- | --- | --- | --- |
| Display | General Sans | 32/28/24px | 700 | Page titles, section headers |
| Body | General Sans | 16/14/12px | 400–600 | Body text, form labels, UI copy |
| Mono | Geist Mono | 14/12px | 400 | Prices, code-like elements, totals |

## Structural Zones

| Zone | Background | Border | Treatment |
| --- | --- | --- | --- |
| Header/Nav | white | `border-b` (border-neutral-200) | `shadow-card`, navigation menu, TIGOY branding |
| Ad Banner (top) | transparent | none | 960×200px linked image placeholder |
| Main Form | `bg-muted/5` | none | Two-column: services form (left), sticky invoice sidebar (right) |
| Form Cards | white | `border` (neutral-200) | `rounded-lg` (12px), `shadow-card`, hover lift |
| Invoice Card | white | `border` (neutral-200) | sticky, `shadow-elevated`, top price animation |
| Ad Banner (bottom) | transparent | none | 960×200px linked image placeholder |
| Footer | white | `border-t` (neutral-200) | Navigation links, copyright text |

## Shape Language

- Base radius: 12px (`--radius: 0.625rem`)
- Cards: 12px rounded corners
- Buttons: 12px rounded corners
- Inputs: 8px rounded corners
- Full-width: none (rectangular cards only)

## Elevation & Depth

- **shadow-card**: `0 1px 3px rgba(0,0,0,0.08), 0 2px 8px -1px rgba(0,0,0,0.06)` — default card lift
- **shadow-elevated**: `0 4px 12px rgba(0,0,0,0.1), 0 6px 20px -2px rgba(0,0,0,0.08)` — sticky invoice sidebar
- No glow, no neon effects, no full-page shadows

## Spacing & Rhythm

- Section gaps: 2rem (`gap-8`)
- Card padding: 1.5rem (`p-6`)
- Form field spacing: 1rem (`gap-4`)
- Line item gaps: 1rem (`space-y-4`)

## Component Patterns

1. **Primary Service (Radio)**  
   White card, bordered, hover lifts subtly, indigo border+bg on checked state

2. **Add-ons (Checkbox)**  
   Horizontal flex row, white card, checkbox with indigo accent, inline price label

3. **Live Invoice**  
   Sticky sidebar, white card with border+shadow-elevated, line item rows, subtotal/tax/total in bold mono font

4. **Button States**  
   Primary: indigo bg, white text, hover darken slightly
   Secondary: slate bg, dark text, hover lighten

5. **Ad Banner Zones**  
   960×200px clickable linked images, light grey placeholder backgrounds

## Motion

- **Transition default**: `all 0.3s cubic-bezier(0.4, 0, 0.2, 1)` — used on hover states
- **Total animation**: count-up effect on final price (optional, add keyframe if implemented)
- **No bounce, no elastic effects** — kept professional

## Signature Detail

Live invoice sidebar updates in real-time as selections change, providing instant transparent feedback. Premium pricing experience with no surprises.

## Constraints & Anti-Patterns

- No dark mode (light-only as per spec)
- No generic purple gradients or rainbow palettes
- No full-page backgrounds (layered depth via cards)
- Fonts locked to General Sans + Geist Mono (no system fallbacks)
- Every text element uses semantic token colors (no raw hex values)

