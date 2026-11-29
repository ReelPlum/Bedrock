# toolbar-and-settings Specification

## Purpose
The tools and their settings: choosing tools, size and colour presets, where
the toolbar and the minimap sit, and the main menu. These are device
preferences kept in local storage, not part of any note.

The layout follows the hands: the writing palm rests below and to the side
of the Pencil, and the other hand holds the iPad at the opposite edge. So
the toolbar starts on the edge away from the writing hand, and both it and
the minimap can be dragged to wherever the person holds the iPad. The
design study (three directions and why this one) is the "Bedrock Canvas
Directions" page made in the project thread "Design the main canvas,
minimap and toolbar".

## Requirements

### Requirement: Tools SHALL be quick to switch

#### Scenario: Tapping the active tool again
- **GIVEN** the pen was used before the eraser
- **WHEN** the active eraser is tapped again
- **THEN** the pen is chosen again
<!-- test-js: apps/web/tests/app.test.mjs :: tapping the active tool again jumps back to the previous tool -->

#### Scenario: The pen family shares one slot
- **GIVEN** the pen, pencil, fountain pen and marker, which share one toolbar slot showing the pen used last (with a small corner mark)
- **WHEN** the active pen in that slot is tapped
- **THEN** all four show in its place; picking one selects it, closes them and puts it in the slot, which keeps it while another tool is active; the keys 1 to 4 still pick each directly
<!-- test-js: apps/web/tests/app.test.mjs :: the pen family shares one slot; tapping the active pen shows them all -->

### Requirement: Size and colour presets SHALL be kept per device

#### Scenario: Size presets
- **GIVEN** a brush, with three size presets on the toolbar and no size slider there
- **WHEN** a preset is held, which picks it and opens tool settings, and the size slider there moved
- **THEN** that preset changes, and picking it again brings back the edited size
<!-- test-js: apps/web/tests/app.test.mjs :: three size presets per brush; holding one opens the slider, which edits it -->

#### Scenario: Colour presets
- **GIVEN** the colour presets
- **WHEN** a colour is added and one deleted, and the page reloaded
- **THEN** the presets are as left
<!-- test: parse_and_format -->
<!-- test-js: apps/web/tests/app.test.mjs :: colour presets can be added and deleted, and are remembered -->

#### Scenario: The + opens the colour picker
- **GIVEN** the dashed + after the colour presets (the only way to pick a new colour; there is no separate colour wheel)
- **WHEN** it is tapped and a colour chosen in the system colour picker
- **THEN** the brush takes that colour as it is chosen, and when the picker closes it is added as a new preset and selected; a colour already in the presets is only selected, and closing the picker without choosing adds nothing
<!-- test-js: apps/web/tests/app.test.mjs :: the + opens the colour picker and adds the chosen colour; there is no colour wheel -->

#### Scenario: One opening of the picker makes one swatch
- **GIVEN** the colour picker opened from the +
- **WHEN** the colour is moved around many times (Safari reports every move as a finished choice)
- **THEN** no swatch is added while it is open, and exactly one is added when it closes; if the picker is left open and still, the swatch appears and later moves in that opening change it rather than add more
<!-- test-js: apps/web/tests/app.test.mjs :: bug: the colour picker adds one swatch when it closes, not one per move -->

#### Scenario: The + keeps its shape
- **GIVEN** a toolbar full of colours, docked at the bottom of a narrow screen or at the side
- **THEN** the + stays a circle the size of the other swatches
<!-- test-js: apps/web/tests/app.test.mjs :: bug: the + stays a circle when the toolbar is full -->

### Requirement: The toolbar and minimap SHALL go where the hands are

#### Scenario: The first layout
- **GIVEN** a writer who chose their writing hand on the welcome screen, or did not choose one (taken as right-handed)
- **WHEN** Bedrock opens with no layout saved
- **THEN** the toolbar is upright on the edge away from the writing hand, with undo and redo at its end, and the title bar and the minimap are in the top corner on the other side
<!-- test-js: apps/web/tests/app.test.mjs :: the toolbar starts on the side away from the writing hand, with the title and minimap on the other side -->
<!-- test-js: apps/web/tests/layout.test.mjs :: the toolbar starts on the edge away from the writing hand -->

#### Scenario: Docking the toolbar
- **GIVEN** the toolbar
- **WHEN** it is dragged by its grip (with a finger or the mouse, not the Pencil) and let go, or an edge is chosen in the menu, and the page reloaded
- **THEN** it lies along the nearest edge, turned to fit it, with its middle where it was let go along that edge (the middle when chosen in the menu), kept on screen
<!-- test-js: apps/web/tests/app.test.mjs :: the toolbar can be docked to any edge, where it is let go, and stays there -->
<!-- test-js: apps/web/tests/layout.test.mjs :: a dropped toolbar lands on the nearest edge, where it was let go -->

#### Scenario: Moving the minimap
- **GIVEN** the minimap
- **WHEN** the strip under the map (grip dots, zoom level, Fit) is dragged with a finger or the mouse and let go
- **THEN** the minimap moves and settles against the nearest edge, or into a corner when near one, and stays there after a reload; dragging the map itself still moves the camera, a short tap on Fit still fits, and a minimap that would cover the toolbar or the title bar steps aside
<!-- test-js: apps/web/tests/app.test.mjs :: the minimap moves when dragged by the strip under it, stays there, and steps aside from the toolbar; dragging the map moves the camera -->
<!-- test-js: apps/web/tests/layout.test.mjs :: a dropped minimap settles against the nearest edge, or into a corner -->
<!-- test-js: apps/web/tests/layout.test.mjs :: the minimap steps aside instead of covering the toolbar -->

#### Scenario: Portrait and landscape
- **GIVEN** the toolbar moved in landscape
- **WHEN** the iPad turns to portrait and back
- **THEN** portrait has its own places (from the first layout until moved) and landscape gets its own back
<!-- test-js: apps/web/tests/app.test.mjs :: the toolbar and minimap keep separate places for portrait and landscape -->
<!-- test-js: apps/web/tests/layout.test.mjs :: layouts are kept per orientation and broken values are ignored -->

#### Scenario: Settings from before layouts
- **GIVEN** settings saved by an earlier version, with only the toolbar's edge (`dock`)
- **WHEN** Bedrock opens
- **THEN** the toolbar stays on that edge, centred, in both orientations
<!-- test-js: apps/web/tests/layout.test.mjs :: settings saved before layouts existed keep their toolbar edge -->

#### Scenario: Reset
- **WHEN** "Reset toolbar and minimap positions" is chosen in the menu
- **THEN** both go back to the first layout
<!-- test-js: apps/web/tests/app.test.mjs :: the minimap moves when dragged by the strip under it, stays there, and steps aside from the toolbar; dragging the map moves the camera -->

#### Scenario: A resting palm
- **GIVEN** the Pencil touching the page
- **WHEN** a palm touches the toolbar, the title bar or the minimap, until 0.4 s after the Pencil lifts
- **THEN** nothing there is pressed
<!-- test-js: apps/web/tests/app.test.mjs :: a palm on the toolbar while the Pencil is on the glass does nothing -->

#### Scenario: The minimap rests
- **GIVEN** the minimap shown
- **WHEN** the view has not moved for 3 seconds
- **THEN** it fades back, and comes back fully as soon as the view moves or a finger or pointer reaches it
<!-- test-js: apps/web/tests/app.test.mjs :: the minimap fades back while the view is still and comes back when it moves -->

### Requirement: The toolbar and menu SHALL fit the screen

#### Scenario: A short screen
- **GIVEN** a screen shorter than the main menu
- **WHEN** the menu is opened
- **THEN** it ends on screen and scrolls to its last item
<!-- test-js: apps/web/tests/app.test.mjs :: the main menu fits a short screen and scrolls -->

### Requirement: In Obsidian the canvas's settings SHALL be in the plugin's settings tab, not the canvas menu

In the Obsidian plugin the canvas menu keeps only what belongs to the note
or the view in front of you (paper, toolbar position, reset positions, show
all ink, tags and links, export, report a problem). The pen's feel,
handwriting recognition, what the canvas shows, and the debug tools are in
the plugin's settings tab (Obsidian's Settings → Bedrock), under three
headings:

| Heading | Settings |
|---|---|
| Writing | Pen pressure (firm to soft), Pressure curve (drag, tap to add, double-tap to remove, Reset curve), Steady hand, Line smoothing, Draw with finger, Scribble over ink to erase it, Show the tool under a hovering Pencil, Show minimap |
| Handwriting | Recognise handwriting, Reading (live, careful or both, which belongs with recognising), Check spelling, Mirror the handwriting of my notes |
| Debug | Show latency, Show and correct what the recogniser reads, Send performance reports automatically, Record a pen trace (the command "Record a pen trace (debug)", run in a note) |

The Debug heading holds what is there to find and report problems, not to
write with: the latency readout, the recogniser's panel, automatic
performance reports and pen traces.

The web app has no settings page of its own, so it keeps every one of
these in its menu, unchanged.

**No data format changes.** The settings stay where the canvas has always
kept them, `bedrock.settings.v1` in the device's local storage (the canvas
in Obsidian is a page of Obsidian's own origin, so the plugin's window
reads and writes the same storage), with the same names and values
(`apps/web/src/canvas-settings.js`, used by both). "Mirror my notes" keeps
its state and consent in the training state (`note-mirrors`), automatic
reports in `bedrock.perf.v1` (`performance`). "Show and correct what the
recogniser reads" is not saved, as before: it stays on for notes opened
until Obsidian closes. A change in the settings tab is written there and
sent to each open note (`settings { ...changed }` over the bridge), which
applies it through its own (hidden) menu control, exactly as the menu
did.

#### Scenario: Settings saved before they moved
- **GIVEN** settings saved by the canvas menu before this change (`apps/obsidian/tests/fixtures/canvas-settings-before-plugin-settings.json`, never regenerated)
- **WHEN** the plugin's settings tab and a note open
- **THEN** both show and use them as they were; a change in the tab rewrites only that setting, every other setting the canvas keeps (tools, colours, layout) stays as it was; nothing saved or something broken gives the defaults
<!-- test-js: apps/obsidian/tests/unit.test.mjs :: canvas settings saved before they moved to the settings tab are read the same, and a change keeps every other setting -->
<!-- test-js: apps/obsidian/tests/host.test.mjs :: in Obsidian the canvas menu leaves its settings to the plugin's settings tab, whose changes reach the open note at once and stay -->

#### Scenario: The settings tab
- **GIVEN** the plugin's settings tab
- **WHEN** it is opened
- **THEN** after the plugin's own settings come the Writing, Handwriting and Debug headings with the settings above, showing what is saved; a change is saved and sent to every open note at once, and not to notes already closed
<!-- test-js: apps/obsidian/tests/plugin.test.mjs :: the canvas's settings are in the settings tab, under Writing, Handwriting and Debug, and reach the open notes at once -->

#### Scenario: The canvas menu in Obsidian
- **GIVEN** a note open in Obsidian
- **WHEN** its menu is opened
- **THEN** none of the moved settings and no "Record a pen trace" are in it; paper, toolbar, reset positions, show all ink and report a problem are; a change made in the settings tab applies to the open note at once (the minimap, the latency readout, the reading mode, smoothing, the pressure curve, the recogniser's panel) and is still there when a note opens again
<!-- test-js: apps/obsidian/tests/host.test.mjs :: in Obsidian the canvas menu leaves its settings to the plugin's settings tab, whose changes reach the open note at once and stay -->

#### Scenario: The pressure curve in the settings
- **GIVEN** the Pressure curve setting
- **WHEN** a point is tapped in, dragged or double-tapped away, or the pen pressure slider moved
- **THEN** the curve follows, drawn as the engine draws with it (the same monotone curve as `PressureCurve` in bedrock-core, to a thousandth), and the slider starts a one-point curve again, as in the canvas menu
<!-- test-js: apps/obsidian/tests/host.test.mjs :: the settings' pressure curve: tap to add a point, drag it, double-tap to remove it -->
<!-- test-js: apps/obsidian/tests/host.test.mjs :: the pressure curve the plugin's settings draw is the engine's curve -->
<!-- test-js: apps/obsidian/tests/unit.test.mjs :: the pressure curve drawn in the settings is the curve the engine draws with -->

#### Scenario: Consent in the settings
- **GIVEN** "Mirror the handwriting of my notes" or "Send performance reports automatically" in the settings tab
- **WHEN** it is switched on
- **THEN** the same consent as in the canvas is asked first, in a window, and saying no leaves it off; mirroring needs saving set up on the Train page first and says so; while Bedrock is invite-only, mirroring is part of using it and cannot be switched here; when mirroring is switched on, the open notes are mirrored
<!-- test-js: apps/obsidian/tests/unit.test.mjs :: mirroring notes and automatic performance reports are switched on in the settings only after consent -->
<!-- test-js: apps/obsidian/tests/plugin.test.mjs :: mirroring and automatic performance reports in the settings ask for consent first; the toggle follows the answer -->

#### Scenario: A pen trace in Obsidian
- **GIVEN** a note open on an iPad
- **WHEN** "Record a pen trace (debug)" is run from the command palette, and run again
- **THEN** the first starts recording the pen in that note, the second stops and saves the trace; with no note open (or view only) the command is not offered
<!-- test-js: apps/obsidian/tests/plugin.test.mjs :: a pen trace is started and stopped in the open note from the command palette -->
<!-- test-js: apps/obsidian/tests/host.test.mjs :: in Obsidian the canvas menu leaves its settings to the plugin's settings tab, whose changes reach the open note at once and stay -->

## Open source used
None. The settings tab uses Obsidian's own plugin API (`PluginSettingTab`,
`Setting`, `Modal`). Its pressure curve is a small SVG like the canvas
menu's; the curve's few lines of maths are the engine's, written again in
JavaScript (`curveSamples`) because the plugin's window does not load the
engine, and a browser test holds the two to the same curve. The layout is a few lines of geometry (`apps/web/src/layout.js`):
nearest edge, a share along it, corner snapping and stepping aside. Drag and
snap libraries (interact.js, Draggable from GSAP, dnd-kit) were considered;
they solve free dragging and sortable lists, and would add a dependency that
still needs this same edge and corner logic on top, so building it is
smaller and clearer.
