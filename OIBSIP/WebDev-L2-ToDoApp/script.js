(function () {
  var KEY = "daybook.tasks.v1";
  var SEEDED_KEY = "daybook.seeded.v1";
  var storageOK = true;
  var tasks = [];
  var editingId = null;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
      if (!localStorage.getItem(SEEDED_KEY)) {
        localStorage.setItem(SEEDED_KEY, "1");
        return seed();
      }
      return [];
    } catch (e) {
      storageOK = false;
      return seed();
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(tasks)); }
    catch (e) { storageOK = false; document.getElementById("storage-note").hidden = false; }
  }
  function seed() {
    var now = Date.now();
    return [
      { id: uid(), text: "Reply to the vendor about Thursday's delivery", createdAt: now - 3600e3 * 3, completedAt: null },
      { id: uid(), text: "Book a dentist appointment", createdAt: now - 3600e3 * 2, completedAt: null },
      { id: uid(), text: "Water the balcony plants", createdAt: now - 3600e3 * 5, completedAt: now - 3600e3 }
    ];
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  function fmt(ts) {
    try {
      return new Date(ts).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    } catch (e) { return ""; }
  }

  var CHECK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg>';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function button(label, cls, onClick) {
    var b = el("button", cls, label);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  function buildTask(t) {
    var done = !!t.completedAt;
    var li = el("li", "task" + (done ? " is-done" : ""));
    li.dataset.id = t.id;

    var chk = el("button", "check");
    chk.type = "button";
    chk.innerHTML = CHECK;
    chk.setAttribute("aria-pressed", done ? "true" : "false");
    chk.setAttribute("aria-label", (done ? "Mark pending: " : "Mark complete: ") + t.text);
    chk.addEventListener("click", function () { toggle(t.id); });
    li.appendChild(chk);

    if (editingId === t.id) {
      var inp = el("input", "edit-input");
      inp.type = "text";
      inp.id = "edit-" + t.id;
      inp.value = t.text;
      inp.maxLength = 200;
      inp.setAttribute("aria-label", "Edit task text");
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); commitEdit(t.id, inp.value); }
        if (e.key === "Escape") { editingId = null; render(); }
      });
      li.appendChild(inp);
      var a = el("div", "actions");
      a.appendChild(button("Save", "save", function () { commitEdit(t.id, inp.value); }));
      a.appendChild(button("Cancel", "", function () { editingId = null; render(); }));
      li.appendChild(a);
      return li;
    }

    li.appendChild(el("div", "text", t.text));

    var meta = el("div", "meta");
    meta.appendChild(el("span", "", "Added " + fmt(t.createdAt)));
    if (done) meta.appendChild(el("span", "", "Done " + fmt(t.completedAt)));
    li.appendChild(meta);

    var acts = el("div", "actions");
    acts.appendChild(button("Edit", "", function () { editingId = t.id; render(); }));
    var del = button("Delete", "del", function () { remove(t.id); });
    del.setAttribute("aria-label", "Delete: " + t.text);
    acts.appendChild(del);
    li.appendChild(acts);
    return li;
  }

  function emptyState(title, body) {
    var li = el("li", "empty");
    li.appendChild(el("strong", "", title));
    li.appendChild(document.createTextNode(body));
    return li;
  }

  function render() {
    var pending = tasks.filter(function (t) { return !t.completedAt; })
      .sort(function (a, b) { return b.createdAt - a.createdAt; });
    var done = tasks.filter(function (t) { return !!t.completedAt; })
      .sort(function (a, b) { return b.completedAt - a.completedAt; });

    var lp = document.getElementById("list-pending");
    var ld = document.getElementById("list-done");
    lp.textContent = ""; ld.textContent = "";

    if (pending.length) pending.forEach(function (t) { lp.appendChild(buildTask(t)); });
    else lp.appendChild(emptyState("Nothing pending", tasks.length ? "You're all caught up. Add something new above when you're ready." : "Add your first task above and it will show up here."));

    if (done.length) done.forEach(function (t) { ld.appendChild(buildTask(t)); });
    else ld.appendChild(emptyState("Nothing completed yet", "Tick a task off and it will move here."));

    document.getElementById("count-pending").innerHTML = "<b>" + pending.length + "</b> pending";
    document.getElementById("count-done").innerHTML = "<b>" + done.length + "</b> completed";

    if (editingId) {
      var inp = document.getElementById("edit-" + editingId);
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }
  }

  function add(text) {
    text = text.trim();
    if (!text) return false;
    tasks.push({ id: uid(), text: text, createdAt: Date.now(), completedAt: null });
    save(); render();
    return true;
  }
  function toggle(id) {
    tasks.forEach(function (t) {
      if (t.id === id) t.completedAt = t.completedAt ? null : Date.now();
    });
    save(); render();
  }
  function remove(id) {
    tasks = tasks.filter(function (t) { return t.id !== id; });
    if (editingId === id) editingId = null;
    save(); render();
  }
  function commitEdit(id, value) {
    value = value.trim();
    if (!value) { return; }
    tasks.forEach(function (t) { if (t.id === id) t.text = value; });
    editingId = null;
    save(); render();
  }

  var form = document.getElementById("add-form");
  var input = document.getElementById("new-task");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (add(input.value)) { input.value = ""; }
    input.focus();
  });

  document.getElementById("today").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

  tasks = load();
  if (!storageOK) document.getElementById("storage-note").hidden = false;
  save();
  render();
})();
