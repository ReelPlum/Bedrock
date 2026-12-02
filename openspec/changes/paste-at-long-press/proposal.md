# Paste a picture where a finger is held

## Why

Frederik: "When I long press with my finger on the canvas I want the paste
button from the iPad to open, if an image is available to be pasted. The
image should then be pasted where I long pressed."

Today a picture can be pasted on an iPad only from the menu (Paste), and it
lands in the middle of the view. Every other iPad app offers Paste when a
finger is held on the page, and puts what is pasted there.

## What changes

- **A finger held still** (at least `HOLD_MS`, 550 ms, the same as the word
  menu's long press, moving at most `HOLD_MAX_DRIFT`, 10 css px) and then
  lifted asks the system for the clipboard. On iPad Safari (and the
  Obsidian app's web view) this shows the iPad's own **Paste** button next
  to the finger; tapping it pastes. A picture is placed centred on the
  point where the finger was held, kept inside the view; text becomes a
  text box there. Both are selected, as any paste is.
- The clipboard is read **on lift** (`pointerup`), because WebKit lets a
  page read the clipboard only during a user gesture, and a timer that
  fires while the finger still rests is not one. iOS's own edit menu also
  opens when the finger lifts.
- **Nothing else changes for a hold that is something else:**
  - on handwriting or a selection the word menu still opens (it is asked
    first, while the finger rests);
  - **palm rejection**: the engine decides if the touch was a lone finger.
    A touch it ignored (pen down, hovering, or lifted under
    `PALM_GRACE_MS` ago), a touch the pen landed during, a touch while the
    pencil hovered, and any touch that became two fingers never paste;
  - **draw with finger**: a finger that draws is not held still, so it
    draws as before. A finger held still and lifted is a paste, not a dot:
    the dot is dropped (`pointer_cancel`) whether or not Paste is tapped;
  - the pen and the mouse never paste this way; view only never pastes.
- If the clipboard holds nothing Bedrock can paste, or Paste is not
  tapped, nothing happens. Safari does not let a page see what the
  clipboard holds before the person taps Paste, so the button is offered
  on every hold; this is the system's rule, not Bedrock's.

## Data format change

None. Pictures and text boxes are stored as before; only where they are
placed changes.

## Open source used

None added. The browser's Async Clipboard API
(`navigator.clipboard.read`, W3C Clipboard API, shipped in Safari 13.1)
shows the iPad's Paste button; the WebKit write-up is
<https://webkit.org/blog/10855/async-clipboard-api/>.
