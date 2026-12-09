# Tinkercad Arduino Assist

Chrome extension prototype that adds offline Arduino code completions to the
Tinkercad editor. Its catalogue covers the categories in the
[Arduino Language Reference](https://docs.arduino.cc/language-reference/):
language structure, types and constants, core I/O, math, timing, interrupts,
characters, Serial, SPI, Wire, Stream/Print, USB, and Wi-Fi APIs. It also
provides component examples, Slovak/English descriptions, and editable custom
templates.

## Install for development

1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode**.
3. Choose **Load unpacked** and select this repository folder.
4. Open a Tinkercad Circuits design, open its Code editor, and choose Text mode.
5. Type an Arduino identifier prefix. Use the arrow keys to navigate, Enter or
   Tab to insert a suggestion, and Escape to close the list.
6. Open the extension's **Details > Extension options** page to change language,
   categories, explanations, or manage custom snippets.

After updating the source files, click the extension's **Reload** button on
`chrome://extensions`, then refresh the Tinkercad tab.

The suggestion panel is anchored just below the caret when space allows. It
shows up to six rows at once; scroll the list or use the arrow keys for more
matches.

Control-flow snippets (`if`, `for`, `while`, `do...while`, and `switch`) select
their condition/value placeholder first. Type to replace it, then press Tab to
move to the next placeholder.

The extension stores its settings and custom snippets in Chrome local storage.
It does not send source code or settings to a server.

## Current limitations

- Tinkercad's editor integration has not yet been verified against an authenticated
  Tinkercad Circuits session. Suggestions are limited to CodeMirror and
  contenteditable or textarea elements inside recognized code-editor containers.
- USB, Wi-Fi, SPI, and some analog APIs depend on the target board and installed
  core/libraries. Their presence in the completion catalogue does not guarantee
  that a Tinkercad Arduino Uno simulation supports or compiles them.
- Component templates are starting examples; pin assignments and wiring must
  match the user's circuit.
- Completion starts after a non-empty identifier prefix; there is no Ctrl+Space
  trigger in this prototype.