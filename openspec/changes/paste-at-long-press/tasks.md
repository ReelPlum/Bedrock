## 1. Tests first

- [x] 1.1 Engine: a lone finger held still is a hold; a moved, short, two-finger, palm or pen-hovered touch is not
- [x] 1.2 Engine: a picture and a text box are placed at a screen point, kept in view
- [x] 1.3 Web app: a held finger then Paste puts the picture where the finger was, and drops the finger's dot
- [x] 1.4 Web app: a short tap, a moved finger, a palm while the pen writes, and the pen held still never read the clipboard

## 2. Code

- [x] 2.1 `engine.rs`: `finger_held`, `insert_image_at`, `insert_text_at`
- [x] 2.2 `bedrock-web`: expose them
- [x] 2.3 `input.js`: `onHeldFinger` on lift; a held finger is cancelled, not ended
- [x] 2.4 `main.js`: read the clipboard and paste at the point
- [x] 2.5 Spec scenarios cite their tests
