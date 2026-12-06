(function () {
  "use strict";

  var MAX_DIGITS = 15;

  // State: a list of finished numbers and operators, plus the number being typed.
  var tokens = [];          // e.g. [5, "+", 3, "×"]
  var current = "";         // the number being typed, as text
  var justEvaluated = false;
  var errorText = "";
  var lastExpression = "";

  var exprEl = document.getElementById("expr");
  var valueEl = document.getElementById("value");

  function formatNumber(n) {
    var rounded = parseFloat(n.toPrecision(12));   // removes float noise like 0.30000000000000004
    var text = String(rounded);
    if (text.length > MAX_DIGITS) text = rounded.toExponential(6);
    return text;
  }

  function lastIsOperator() {
    return tokens.length > 0 && typeof tokens[tokens.length - 1] === "string";
  }

  function resetAll() {
    tokens = [];
    current = "";
    justEvaluated = false;
    errorText = "";
  }

  function render() {
    var parts = tokens.map(function (t) { return typeof t === "number" ? formatNumber(t) : t; });
    if (current !== "" && !justEvaluated) parts.push(current);
    exprEl.textContent = justEvaluated ? lastExpression + " =" : parts.join(" ");

    var shown;
    if (errorText) {
      shown = errorText;
    } else if (current !== "") {
      shown = current;
    } else if (tokens.length > 0) {
      var prev = lastIsOperator() ? tokens[tokens.length - 2] : tokens[tokens.length - 1];
      shown = prev === undefined ? "0" : formatNumber(prev);
    } else {
      shown = "0";
    }
    valueEl.textContent = shown;
    valueEl.classList.toggle("error", !!errorText);
    valueEl.classList.toggle("long", !errorText && shown.length > 11);
  }

  function inputDigit(d) {
    if (errorText || justEvaluated) resetAll();
    if (current.replace("-", "").replace(".", "").length >= MAX_DIGITS) return;
    if (current === "0") current = d;
    else current += d;
  }

  function inputDecimal() {
    if (errorText || justEvaluated) resetAll();
    if (current.indexOf(".") !== -1) return;
    current = current === "" ? "0." : current + ".";
  }

  function chooseOperator(op) {
    if (errorText) return;
    if (justEvaluated) {
      // keep chaining from the previous result
      justEvaluated = false;
      current = "";
    }
    if (current === "") {
      if (tokens.length === 0) tokens.push(0);
      if (lastIsOperator()) tokens[tokens.length - 1] = op;   // change the operator
      else tokens.push(op);
    } else {
      tokens.push(parseFloat(current));
      tokens.push(op);
      current = "";
    }
  }

  // Evaluates the token list without eval(): multiply and divide first, then add and subtract.
  function evaluate(list) {
    var pass1 = [list[0]];
    var i, op, right, left;
    for (i = 1; i < list.length; i += 2) {
      op = list[i];
      right = list[i + 1];
      if (op === "×" || op === "÷") {
        left = pass1.pop();
        if (op === "÷" && right === 0) throw new Error("Cannot divide by zero");
        pass1.push(op === "×" ? left * right : left / right);
      } else {
        pass1.push(op, right);
      }
    }
    var result = pass1[0];
    for (i = 1; i < pass1.length; i += 2) {
      switch (pass1[i]) {
        case "+": result = result + pass1[i + 1]; break;
        case "−": result = result - pass1[i + 1]; break;
      }
    }
    return result;
  }

  function equals() {
    if (errorText || justEvaluated) return;
    var list = tokens.slice();
    if (current !== "") list.push(parseFloat(current));
    else if (lastIsOperator()) list.pop();              // drop a dangling operator
    if (list.length === 0) return;
    try {
      var result = evaluate(list);
      var shownResult = parseFloat(result.toPrecision(12));
      current = "";
      tokens = [shownResult];
      justEvaluated = true;
      lastExpression = list.map(function (t) { return typeof t === "number" ? formatNumber(t) : t; }).join(" ");
    } catch (err) {
      errorText = err.message;
      tokens = [];
      current = "";
      justEvaluated = false;
    }
  }

  function backspace() {
    if (errorText) { resetAll(); return; }
    if (justEvaluated) {
      current = formatNumber(tokens[0]);
      tokens = [];
      justEvaluated = false;
    }
    if (current === "") return;
    current = current.slice(0, -1);
    if (current === "-" ) current = "";
  }

  function handle(action, value) {
    switch (action) {
      case "digit": inputDigit(value); break;
      case "decimal": inputDecimal(); break;
      case "operator": chooseOperator(value); break;
      case "equals": equals(); break;
      case "clear": resetAll(); break;
      case "backspace": backspace(); break;
    }
    render();
  }

  // Event listeners on every button (no inline onclick)
  var buttons = document.querySelectorAll(".key");
  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      handle(btn.dataset.action, btn.dataset.value);
    });
  });

  // Keyboard support
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    var map = { "+": "+", "-": "−", "*": "×", "x": "×", "X": "×", "/": "÷" };
    if (k >= "0" && k <= "9") { handle("digit", k); }
    else if (k === ".") { handle("decimal"); }
    else if (map[k]) { handle("operator", map[k]); }
    else if (k === "Enter" || k === "=") { e.preventDefault(); handle("equals"); }
    else if (k === "Backspace") { handle("backspace"); }
    else if (k === "Escape" || k === "c" || k === "C") { handle("clear"); }
    else return;
    if (k === "/") e.preventDefault();
  });

  render();
})();
