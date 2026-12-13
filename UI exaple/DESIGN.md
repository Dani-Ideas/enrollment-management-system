---
name: Editorial Studio System
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#434655'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#747686'
  outline-variant: '#c4c5d7'
  surface-tint: '#2151da'
  primary: '#0037b0'
  on-primary: '#ffffff'
  primary-container: '#1d4ed8'
  on-primary-container: '#cad3ff'
  inverse-primary: '#b7c4ff'
  secondary: '#565e74'
  on-secondary: '#ffffff'
  secondary-container: '#dae2fd'
  on-secondary-container: '#5c647a'
  tertiary: '#374559'
  on-tertiary: '#ffffff'
  tertiary-container: '#4f5d71'
  on-tertiary-container: '#c7d6ee'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dce1ff'
  primary-fixed-dim: '#b7c4ff'
  on-primary-fixed: '#001551'
  on-primary-fixed-variant: '#0039b5'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#d5e3fc'
  tertiary-fixed-dim: '#b9c7df'
  on-tertiary-fixed: '#0d1c2e'
  on-tertiary-fixed-variant: '#3a485b'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-xl:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Geist
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Geist
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.02em
  code-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-desktop: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
  space-2xl: 2rem
---

## Brand & Style

This design system is tailored for an editorial versioning, manuscript composition, and book publishing desktop platform. It marries the disciplined precision of modern engineering tools (evoking modern developer environments and Shadcn UI conventions) with the prestige and literary gravitas of traditional publishing houses.

### Personality & Tone
- **Authoritative & Quietly Confident:** The interface recedes into the background, providing an uncompromised, distraction-free environment for deep reading, proofing, and metadata curation.
- **Architectural & Systematic:** Employs precise 1px micro-borders, predictable spatial intervals, and crisp hierarchical surfaces reminiscent of physical typography specimen sheets and high-end technical drafting tools.
- **Calm & Discerning:** Color is utilized strictly for state awareness, active focal tracking, and critical publishing stages, avoiding noisy gradients or gratuitous eye candy.

### Target Audience & Emotional Impact
Designed for senior acquisitions editors, managing editors, indexers, literary agents, and book designers who manage sprawling manuscript editions, multiple translation trees, and intricate imprint metadata. The UI instills deep trust, rigorous control, and intellectual focus.

## Colors

The palette is anchored in architectural slate monochromes and deep editorial ink blues, creating high legibility across dense manuscripts, proofing compare-views, and publication trees.

### Functional Palette
- **Canvas & Primary Surfaces:** Crisp, cool off-whites (`#f8fafc` Slate-50 background canvas, pure `#ffffff` card/sheet surfaces, and `#f1f5f9` Slate-100 for sidebars, inspector rails, and tool ribbons).
- **Ink & Typography:** High-contrast, optical hierarchy using `#0f172a` (Slate-900) for primary text and titles, `#334155` (Slate-700) for manuscript copy, and `#64748b` (Slate-500) for metadata, hotkeys, and timestamps.
- **Primary Editorial Accent:** `#1d4ed8` (Classic Royal Indigo / Publishing Ink Blue) for active revision branches, primary compile actions, and text selection highlights.
- **Micro-Borders:** Meticulous 1px structural definition using `#e2e8f0` (Slate-200) for card borders and table rules, deepening to `#cbd5e1` (Slate-300) for active dividers, form inputs, and window splits.

### Publication Lifecycle States
- **Approved / Published:** Deep emerald (`#059669` text, `#ecfdf5` background, `#a7f3d0` border).
- **In Review / Proofing:** Balanced amber (`#d97706` text, `#fffbeb` background, `#fde68a` border).
- **Draft / Inactive:** Muted slate (`#475569` text, `#f1f5f9` background, `#cbd5e1` border).
- **Revision Required / Conflict:** Urgent rose (`#e11d48` text, `#fff1f2` background, `#fecdd3` border).

## Typography

The typography leverages `Geist` across all primary UI layers, delivering neutral, razor-sharp precision across density-heavy desktop tables, metadata sidebars, and proofing panels. `JetBrains Mono` is incorporated for edition ISBNs, git-style version commit hashes, and XML/ePub source tagging.

### Hierarchy & Typesetting Rules
- **Display & Section Titles (`headline-xl`, `headline-lg`):** Reserved for manuscript titles, imprint dashboards, and catalog overviews. Set with tight negative letter-spacing (`-0.02em` to `-0.025em`) to evoke crisp metal typesetting.
- **Structural UI Headers (`headline-md`, `headline-sm`):** Used for version timeline nodes, split-screen compare headers, and modal dialogues.
- **Editorial Copy & Inspection (`body-lg`, `body-md`):** Set with generous line-height to minimize eye strain during long-form manuscript review.
- **Labels & Micro-Data (`label-md`, `label-sm`):** Rendered with medium weight and slight positive letter-spacing for sharp readability in badge caps, stepper steps, tab strips, and hotkey indicators.

## Layout & Spacing

The layout is built around a structured multi-pane desktop workbench with collapsible rails, strict horizontal breadcrumbs, and dockable panels.

### Desktop Layout Framework
- **Primary Shell Layout:** Fluid multi-column desktop architecture consisting of:
  - Global Navigation Sidebar: Fixed 240px (collapsible to 64px icon rail).
  - Version & Tree Navigator: Variable 280px–360px resizable column.
  - Active Working Canvas: Fluid center zone with automatic horizontal constraints for long-form prose (`max-width: 760px` centered within the canvas).
  - Contextual Inspector / Diff Panel: Fixed 320px dock on the right edge.
- **Spacing Rhythm:** Built on an intentional 4px base unit. Internal component paddings rely on `space-xs` (4px), `space-sm` (8px), and `space-md` (12px) for high density without visual crowding. Card gutters and panel padding scale to `space-lg` (16px) and `space-xl` (24px).
- **Responsive Adaptations:** Below 1280px width, right-hand inspectors transition into sliding overlay drawers; below 1024px, the manuscript tree navigator collapses into a sheet menu.

## Elevation & Depth

Visual hierarchy is maintained primarily through tonal layering and crisp 1px borders, accompanied by soft, ambient micro-shadows reminiscent of physical archival sheets.

### Surface Tiers
- **Canvas Base (`#f8fafc`):** Deepest backdrop representing the desk surface.
- **Surface Level 1 (`#ffffff`):** Manuscript cards, version comparison containers, dialog contents, and active editor sheets.
- **Surface Level 2 (`#f1f5f9`):** Inactive navigation panels, table headers, stepper rails, and code diff additions/deletions.

### Border & Shadow Strategy
- **Low-Contrast Outlines:** Every container, card, popover, and input is delineated by an explicit 1px border (`#e2e8f0` default, `#cbd5e1` on hover/focus).
- **Card Shadow (Rest):** `0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.04)`.
- **Card Shadow (Elevated / Dragging):** `0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.03)`.
- **Dropdowns & Popovers:** `0 4px 6px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.04)`.

## Shapes

The design system employs a refined `rounded-lg` philosophy (`8px` base border radius for standard cards, inputs, and modals), echoing modern desktop utilities while retaining architectural crispness.

### Corner Radii Guidelines
- **Small Controls & Chips (`rounded-md` / 6px):** Checkboxes, status badges, hotkey keycaps, segmented tabs, and inner list-item selections.
- **Standard Cards, Buttons, and Inputs (`rounded-lg` / 8px):** Primary buttons, manuscript metadata cards, revision block containers, and text fields.
- **Drawers, Sheets, & Dialogs (`rounded-xl` / 12px):** Modal dialogues, slide-over preview sheets, and chapter export panes.
- **Pills (`rounded-full`):** Exclusively reserved for avatar badges, circular count counters, and active connection indicators.

## Components

### Buttons
- **Primary:** Solid `#1d4ed8` (Royal Blue) fill, `#ffffff` text, 8px radius, height 36px, `space-sm` x `space-lg` padding, font weight 500. Hover: `#1e40af`. Focus: 2px ring `#93c5fd` with 2px offset.
- **Secondary / Outline:** Background `#ffffff`, 1px border `#e2e8f0`, text `#0f172a`. Hover: background `#f8fafc`, border `#cbd5e1`.
- **Ghost:** Transparent background, text `#475569`. Hover: background `#f1f5f9`, text `#0f172a`.
- **Destructive:** Background `#fff1f2`, text `#e11d48`, border 1px `#fecdd3`. Hover: background `#ffe4e6`.

### Stepper & Tab Patterns (Shadcn-Inspired)
- **Publishing Stage Stepper:** Horizontal chain showing publication milestones (*Manuscript Intake → Peer Review → Copyediting → Typesetting → Pre-flight → Print Run*). Completed stages feature a 24px circular emerald badge with check icon; active stage has a deep blue ring with subtle inner dot; upcoming stages have a 1px slate-300 ring with `#64748b` text. Nodes are connected by a 1px solid horizontal slate-200 line.
- **Segmented Canvas Tabs:** Enclosed pill-shaped background in `#f1f5f9` with 6px padding. Active tab has pure `#ffffff` background with 1px border `#e2e8f0`, subtle drop shadow, and `#0f172a` text. Inactive tabs have `#64748b` text, turning to `#0f172a` on hover.

### Status Badges
- Compact 20px height, 6px radius, `label-sm` font.
- Approved / Ready: Text `#059669`, background `#ecfdf5`, 1px border `#a7f3d0`.
- In Progress: Text `#b45309`, background `#fffbeb`, 1px border `#fde68a`.
- Draft: Text `#475569`, background `#f1f5f9`, 1px border `#e2e8f0`.
- Revision Required: Text `#e11d48`, background `#fff1f2`, 1px border `#fecdd3`.

### Input Fields & Search Bars
- Standard height 36px, 8px radius, background `#ffffff`, 1px border `#cbd5e1`.
- Placeholder text in `#94a3b8`.
- Focus state: border `#1d4ed8` with `0 0 0 1px #1d4ed8`.
- Monospace variant available for ISBN inputs, slug generators, and regex proofing queries.

### Cards & Revision Split-Containers
- Container background `#ffffff`, 8px radius, 1px border `#e2e8f0`, rest shadow.
- Card Header: 14px uppercase label in `#64748b` with bold 16px title, separated from content by a 1px border `#f1f5f9`.
- Diff Card: Split view showing two vertical panes bordered by 1px slate-200. Left pane highlights deleted text in soft `#ffe4e6` with red strike; right pane highlights inserted revisions in soft `#dcfce7` with green highlight.

### Checkboxes & Radios
- 16px x 16px, 4px border radius for checkboxes, full circle for radios.
- Unchecked: 1px border `#cbd5e1`, background `#ffffff`.
- Checked: `#1d4ed8` fill with crisp `#ffffff` check icon/dot. Focus: 2px ring offset.