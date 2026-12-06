# Task 1: Calculator

A browser-based calculator with a button interface, built with HTML5, CSS3 and vanilla JavaScript. It does not use `eval()`; the maths is handled by my own logic with variables, a `switch` statement and `parseFloat()`.

## How to run
Open `index.html` in any modern browser.

## Features
- Display screen showing the current expression and the current number or result
- Number buttons (0-9) and a decimal point
- Operators: addition (+), subtraction (−), multiplication (×), division (÷)
- Equals (=) button to evaluate the expression
- Clear (C) button to reset the display
- Backspace (⌫) button to remove the last entered character
- Division by zero shows "Cannot divide by zero" instead of crashing
- Operator chaining without a reset, for example `5 + 3 × 2 = 11` (multiplication and division are done before addition and subtraction)
- Pressing an operator after `=` carries on from the previous result
- Keyboard support: digits, `.`, `+ - * /`, Enter, Backspace, Escape
- Light and dark themes that follow the device setting

## Implementation notes
- The keys are laid out with CSS Grid (4 columns; "=" spans two rows and "0" spans two columns).
- Every button gets its listener through `addEventListener`. There are no inline `onclick` attributes.
- Evaluation works in two passes over a list of numbers and operators: multiply and divide first, then add and subtract.
- Results are rounded to 12 significant digits so `0.1 + 0.2` shows `0.3`.

## Files
- `index.html` – page structure
- `style.css` – layout and theme
- `script.js` – calculator logic
- `screenshots/` – screenshots of the working app
