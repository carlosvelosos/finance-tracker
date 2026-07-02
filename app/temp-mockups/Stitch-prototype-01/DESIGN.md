---
name: FINKER
colors:
  surface: '#fbf8ff'
  surface-dim: '#dad9e3'
  surface-bright: '#fbf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f4f2fd'
  surface-container: '#eeedf7'
  surface-container-high: '#e8e7f1'
  surface-container-highest: '#e3e1ec'
  on-surface: '#1a1b22'
  on-surface-variant: '#47464a'
  inverse-surface: '#2f3038'
  inverse-on-surface: '#f1effa'
  outline: '#78767b'
  outline-variant: '#c8c5ca'
  surface-tint: '#5f5e60'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#1c1b1d'
  on-primary-container: '#858386'
  inverse-primary: '#c8c6c8'
  secondary: '#0051d5'
  on-secondary: '#ffffff'
  secondary-container: '#316bf3'
  on-secondary-container: '#fefcff'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#1f1a1a'
  on-tertiary-container: '#8a8282'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e5e1e4'
  primary-fixed-dim: '#c8c6c8'
  on-primary-fixed: '#1c1b1d'
  on-primary-fixed-variant: '#474649'
  secondary-fixed: '#dbe1ff'
  secondary-fixed-dim: '#b4c5ff'
  on-secondary-fixed: '#00174b'
  on-secondary-fixed-variant: '#003ea8'
  tertiary-fixed: '#ebe0df'
  tertiary-fixed-dim: '#cec4c4'
  on-tertiary-fixed: '#1f1a1a'
  on-tertiary-fixed-variant: '#4c4545'
  background: '#fbf8ff'
  on-background: '#1a1b22'
  surface-variant: '#e3e1ec'
typography:
  headline-lg:
    fontFamily: Geist
    fontSize: 30px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-sm:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  mono-data:
    fontFamily: Geist Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: -0.01em
  label-caps:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  container-padding: 24px
  gutter: 16px
  row-height-dense: 32px
  row-height-standard: 48px
---

## Brand & Style
The design system is engineered for precision, clarity, and high-velocity data management. It targets professionals and enthusiasts who require a spreadsheet-replacement experience within a refined web interface.

The aesthetic is **Modern Corporate Minimalism**, heavily influenced by utilitarian frameworks. It prioritizes information density over decorative elements. The UI should evoke a sense of calm control and absolute accuracy. Motion is restricted to subtle state transitions (hover/active) to maintain focus on the data.

## Colors
The palette is rooted in a grayscale foundation to provide maximum contrast for semantic data. 

- **Primary & Neutral:** Uses a Zinc-based scale. Pure black (#09090b) is reserved for primary text and high-priority actions to ensure a "stamped" authoritative feel.
- **Semantic Indicators:** Emerald and Rose are used exclusively for financial performance (gains/losses). Amber is reserved for budget thresholds or pending transactions.
- **Currency Tags:** To assist in multi-currency tracking, SEK (Swedish Krona) uses a deep Nordic blue, while BRL (Brazilian Real) uses a vibrant tropical green. These should be used as small indicators or subtle borders to prevent visual fatigue.

## Typography
This design system utilizes **Geist** for its exceptional legibility in technical contexts. The hierarchy is strict, utilizing font weight and subtle tracking adjustments to differentiate between interactive elements and static data.

For financial figures and transaction lists, a monospaced variant (Geist Mono) should be used to ensure decimal alignment in tables, facilitating easier vertical scanning of numbers. Large headlines use negative letter-spacing for a modern, "tight" editorial feel.

## Layout & Spacing
The layout follows a **Fixed-Fluid Hybrid** model. Sidebars and navigation are fixed-width to preserve utility, while data dashboards utilize a fluid 12-column grid that expands to a maximum width of 1440px.

A 4px baseline grid ensures consistent vertical rhythm. Data-heavy views should utilize "Dense Mode" spacing (8px padding within cells) to maximize visible information without sacrificing touch targets. On mobile, the 12-column grid collapses into a single-column stack with horizontal scrolling enabled specifically for wide data tables.

## Elevation & Depth
Depth is conveyed through **Low-Contrast Outlines** rather than heavy shadows. This maintains the "flat" functional aesthetic of a professional tool.

- **Level 0 (Surface):** Default background (#ffffff).
- **Level 1 (Cards):** 1px solid border (#e4e4e7). No shadow.
- **Level 2 (Popovers/Modals):** 1px solid border with a very soft, 4% opacity neutral shadow to provide a subtle lift from the background.
- **Interactive States:** Hovering over a row or card should trigger a Tonal Layer shift to a subtle gray (#f4f4f5) rather than an elevation change.

## Shapes
The shape language is disciplined and "Soft" (4px-6px). This creates a professional look that is slightly more approachable than sharp corners while maintaining a technical edge.

- **Standard Buttons & Inputs:** 6px (rounded-md equivalent).
- **Checkboxes:** 4px.
- **Status Badges:** 4px (not pill-shaped) to maintain a structured, "grid-like" feel in tables.
- **Currency Indicators:** Small 2px rounded squares or left-side vertical accents on cards.

## Components

### Buttons
Primary buttons use a solid black background with white text. Secondary buttons use a white background with a 1px border. No gradients or inner glows. The active state is indicated by a slight scale reduction (98%) or a darker background tint.

### Data Tables
Tables are the core of the design system.
- **Headers:** Sticky headers with a subtle bottom border (#e4e4e7), using `label-caps` typography.
- **Alignment:** Financial figures must be right-aligned; text descriptions left-aligned.
- **Striping:** Subtle zebra striping is optional, but row-hover highlights are mandatory for tracking accuracy across wide screens.

### Minimalist Cards
Cards serve as containers for high-level metrics (e.g., Total Balance). They should have no shadow, a 1px border, and a 24px internal padding. Currency-specific cards (SEK/BRL) include a 4px wide vertical color strip on the extreme left edge.

### Inputs & Fields
Inputs use a 1px border that darkens on focus. Use a focus ring with 2px offset for accessibility. Labels always sit above the input field in `body-sm` bold.

### Badges & Tags
Used for categories and currency indicators. They use a low-saturation background with high-saturation text of the same hue to ensure readability without dominating the visual hierarchy.