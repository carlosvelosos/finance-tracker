---
name: functional-wireframe-html
description: "Create a standalone low-fidelity HTML wireframe from a page source file. Use when reverse engineering React/Next/Vue/Angular pages for documentation. Includes layout mapping, component-purpose placeholders, conditional states, and bottom summary table."
argument-hint: "Source page path and output HTML path (for example: app/global_2/chart/page.tsx -> app/temp-mockups/page_wireframe.html)"
user-invocable: true
---

# Functional Wireframe HTML

Generate a documentation-first wireframe as a single standalone HTML file.

## Use When

- Reverse engineering an existing page for software documentation.
- Capturing page hierarchy and user flow without recreating production UI.
- Producing shareable low-fidelity mockups for planning and reviews.

## Input Contract

Expect these inputs from the user:

- Source page path (React, Next.js, Vue, Angular, etc.).
- Output path for a standalone HTML file.

If output path is not provided, default to app/temp-mockups/<page-name>\_wireframe.html.

## Required Output

Produce one HTML file with inline CSS only.

The wireframe must include:

- Top documentation block: Page Name, Route (if inferable), Purpose, Primary User.
- Main layout structure matching source hierarchy.
- Labeled placeholder boxes for major UI components.
- Separate sections for conditional states that share the same display area:
  - Loading
  - Empty Selection or Empty State
  - Success/Data Present
  - No Data
  - Error (if applicable)
- Bottom summary table with Component and Purpose columns.

## Visual Rules

- White background.
- Grayscale only.
- Dashed borders for placeholders.
- Rounded corners.
- Clear spacing.
- No visual cloning of original styling.
- No external libraries.

## Procedure

1. Read the requested page source and identify imported child components that affect layout or states.
2. Map structure:
   - Header/navigation/back controls
   - Toolbars/actions/filters
   - Main content regions
   - Sidebar or panels
   - Dialogs/forms/tables/charts
3. Extract behavior and conditions:
   - Conditional rendering branches
   - Loading and error handling
   - Empty and no-data states
   - Hide/show layout variants
4. Build a standalone HTML wireframe with semantic sections and placeholder rectangles.
5. Ensure each placeholder label describes user-facing purpose, not implementation names.
6. Add bottom summary table covering all significant components/states.
7. Save to target path and verify the file opens standalone.

## Quality Gate

Before finalizing, validate against [workflow checklist](./references/workflow-checklist.md).

## Response Style

When complete, report:

- Output file path.
- Short list of captured layout areas.
- Short list of represented conditional states.
