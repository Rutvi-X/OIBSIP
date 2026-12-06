(function () {
  var PREFIX = "rdj.photo.";
  function store(key, val) { try { localStorage.setItem(PREFIX + key, val); } catch (e) {} }
  function recall(key) { try { return localStorage.getItem(PREFIX + key); } catch (e) { return null; } }

  function show(slot, src) {
    var frame = slot.querySelector(".frame");
    var old = frame.querySelector("img");
    if (old) old.remove();
    var img = document.createElement("img");
    img.alt = "Robert Downey Jr.";
    img.src = src;
    frame.appendChild(img);
    var l = frame.querySelector(".label"); if (l) l.hidden = true;
    var s = frame.querySelector("svg"); if (s) s.style.display = "none";
    slot.querySelector(".cap").textContent = "";
    slot.querySelector(".pick").hidden = true;
    frame.classList.add("has-img");
    frame.title = "Double-click to change photo";
    frame.tabIndex = 0;
  }

  function shrink(dataUrl, cb) {
    var im = new Image();
    im.onload = function () {
      var max = 1100, r = Math.min(1, max / Math.max(im.width, im.height));
      var c = document.createElement("canvas");
      c.width = Math.round(im.width * r); c.height = Math.round(im.height * r);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      cb(c.toDataURL("image/jpeg", 0.82));
    };
    im.onerror = function () { cb(dataUrl); };
    im.src = dataUrl;
  }

  document.querySelectorAll(".slot").forEach(function (slot) {
    var key = slot.getAttribute("data-slot");
    var btn = slot.querySelector(".pick");
    var input = slot.querySelector("input[type=file]");
    var frame = slot.querySelector(".frame");
    var saved = recall(key);
    if (saved) show(slot, saved);
    btn.addEventListener("click", function () { input.click(); });
    frame.addEventListener("dblclick", function () { if (frame.querySelector("img")) input.click(); });
    frame.addEventListener("keydown", function (e) { if (e.key === "Enter" && frame.querySelector("img")) input.click(); });
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        shrink(rd.result, function (out) { show(slot, out); store(key, out); });
      };
      rd.readAsDataURL(f);
    });
  });
})();
