# Paste a picture where a finger is held

## ADDED Requirements

### Requirement: Holding a finger on the page SHALL offer the system's Paste there

A finger held still on the page (at least 550 ms, moving at most 10 css
px) and then lifted asks the system for the clipboard. On an iPad this
shows the iPad's own Paste button by the finger. What is pasted is placed
where the finger was held, kept inside the view, and selected. A hold that
opens the word menu, a palm, the pen and the mouse never paste this way.

#### Scenario: Pasting a picture where the finger was held
- **GIVEN** a picture on the clipboard, and finger drawing on
- **WHEN** a finger is held still on an empty part of the page, lifted, and Paste is tapped
- **THEN** the picture is centred on the point where the finger was held and selected, and the finger leaves no dot
<!-- test: a_finger_held_still_is_a_hold -->
<!-- test: a_picture_is_placed_at_a_point_and_kept_in_view -->
<!-- test-js: apps/web/tests/app.test.mjs :: a finger held still offers Paste, and the picture lands where the finger was -->

#### Scenario: Text pastes as a text box at the point
- **GIVEN** text on the clipboard
- **WHEN** a finger is held still, lifted, and Paste is tapped
- **THEN** a text box with the text is placed at that point and selected
<!-- test: a_text_box_is_placed_at_a_point -->
<!-- test-js: apps/web/tests/app.test.mjs :: a finger held still offers Paste, and the picture lands where the finger was -->

#### Scenario: Touches that are not a held finger never paste
- **GIVEN** a picture on the clipboard
- **WHEN** a finger taps, moves or draws, two fingers rest, a palm rests while the pen writes or hovers, or the pen or mouse is held still
- **THEN** the clipboard is not read, and the touch pans, draws or is ignored as before
<!-- test: a_moved_short_or_second_finger_touch_is_not_a_hold -->
<!-- test: a_palm_is_never_a_hold -->
<!-- test-js: apps/web/tests/app.test.mjs :: taps, moving fingers, palms and the pen held still never read the clipboard -->
