# Houseform Workbench

Follow [D · Hybrid](research/workbench-hybrid.png) for the Workbench. Use Night Shift for drawing and navigation and Studio for reading and editing properties. The [live editor example](phase-3-toolbar.png) fits a full container home in the space the study used for a kitchen and bath.

## Layout

- Keep the 54 px command bar flush with the top edge. Group project actions on the left and revision controls on the right. Underline the active view in lime. Move the view tabs together onto a second row on narrow screens.
- In Systems, use a 72 px rail for system selection and visibility. Name the active system and service above the drawing. Keep component tools below it.
- Leave the center clear for the drawing. Use a 16 px dot grid, thin lines and compact tool strips with 8 px corners. The grid is visual texture and carries no measurement.
- Give Properties about 300 px on desktop. Keep Properties, DSL and Review together. Put the editable object name above flat connection rows and group fields with fine rules. Allow long names to wrap.
- Keep the footer quiet. Surface units, revision and draft status where they help people interpret the drawing.

## Color

| Use | Colors |
| --- | --- |
| Canvas, bars, grid and dividers | `#151C2B`, `#1D2637`, `#374254` |
| Main and secondary text on navy | `#E8EEF8`, `#AEBDD3` |
| Floors, fixtures, wall cuts | `#202B3C`, `#28374D`, `#9CAAC2` |
| Selection, alignment guides and primary actions on navy | `#C7F07F` with navy text |
| Properties and dialogs, fields, dividers | `#F2EFE6`, `#E8E5DB`, `#DCD8CC` |
| Main and secondary text on paper | `#2D302C`, `#676960` |
| Primary action on paper, connection links | `#296052` with white text, `#275DC4` |
| Plumbing, electrical, HVAC, communications routes | `#60CAFF`, `#FFBD67`, `#67E4D0`, `#C2A4FF` |
| Fire and safety, gas, site utilities, energy routes | `#FF8098`, `#F4AB80`, `#90ADFF`, `#A5DD87` |

Pair color with a label, icon, line style or outline. Keep inactive systems dimmed. Mark the selected component with a lime outline and a leader to its display name. Use a light tile for the active drawing tool. Keep keyboard focus visible on both surfaces.

## Type and language

Use Instrument Sans for interface labels and body copy. Set object and dialog headings in regular Georgia at 30 px. Use JetBrains Mono for measurements, technical identifiers, DSL and small uppercase section headings. Keep unit symbols case-sensitive.

Use short, plain English labels. Name objects by location and purpose, such as **Kitchen sink**. Keep technical IDs in Advanced properties. Give icon buttons accessible names and hover labels. Always show the currency for monetary values.
