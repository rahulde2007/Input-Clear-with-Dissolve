// Input clear with dissolve: the library card's own script, from library.html.
(function () {
  function findCard(el) { return el.closest("[data-proto-card]"); }

  function readMs(name, fallback) {
    var raw = getComputedStyle(document.documentElement)
      .getPropertyValue(name).trim();
    if (!raw) return fallback;
    if (raw.slice(-2) === "ms") return parseFloat(raw);
    if (raw.slice(-1) === "s")  return parseFloat(raw) * 1000;
    var n = parseFloat(raw);
    return isNaN(n) ? fallback : n;
  }

  document.addEventListener("click", function (e) {
    var animateBtn = e.target.closest("button[data-proto]");
    if (animateBtn) {
      var proto = animateBtn.getAttribute("data-proto");
      var card = findCard(animateBtn);
      if (!card) return;
      switch (proto) {
        case "13": {
          // "Reset text" — re-seed the value so the user can
          // click the × and replay the clear animation without
          // typing anything in.
          var p13Wrap = card.querySelector("[data-proto-p13]");
          if (p13Wrap && p13Wrap._p13Reset) p13Wrap._p13Reset();
          break;
        }
      }
      return;
    }
  });

  (function initP13() {
    var wraps = document.querySelectorAll("[data-proto-p13]");
    if (!wraps.length) return;
    var docEl = document.documentElement;
    var fontSpec = "400 13px Inter, sans-serif";
    var measureCanvas = document.createElement("canvas");
    var measureCtx = measureCanvas.getContext("2d");
    measureCtx.font = fontSpec;
    // Single-color palette flipped per theme: light mode paints
    // black gradients (multiply darkens the input + hairline),
    // dark mode paints white gradients (screen lightens them).
    // The CSS for .p13-search__clear-glow flips the blend-mode
    // for `html[data-theme="dark"]` to keep these two halves in
    // sync.
    function getPalette() {
      var isDark = docEl.getAttribute("data-theme") === "dark";
      return isDark ? [[255, 255, 255]] : [[0, 0, 0]];
    }

    function readNum(name, fb) {
      var v = parseFloat(getComputedStyle(docEl).getPropertyValue(name));
      return isNaN(v) ? fb : v;
    }
    function readEase(name, fb) {
      var v = getComputedStyle(docEl).getPropertyValue(name).trim();
      return v || fb;
    }
    // Parse `cubic-bezier(x1, y1, x2, y2)` into an ease(t) fn.
    function makeCubicBezierEase(easeStr) {
      var m = easeStr.match(
        /cubic-bezier\s*\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/i
      );
      if (!m) return function (t) { return t; };
      var x1 = parseFloat(m[1]), y1 = parseFloat(m[2]);
      var x2 = parseFloat(m[3]), y2 = parseFloat(m[4]);
      var cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
      var cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
      function sampleX(s) { return ((ax * s + bx) * s + cx) * s; }
      function sampleY(s) { return ((ay * s + by) * s + cy) * s; }
      function derX(s) { return (3 * ax * s + 2 * bx) * s + cx; }
      return function (t) {
        if (t <= 0) return 0;
        if (t >= 1) return 1;
        var s = t;
        for (var i = 0; i < 8; i++) {
          var dx = sampleX(s) - t;
          if (Math.abs(dx) < 1e-6) break;
          var d = derX(s);
          if (d === 0) break;
          s -= dx / d;
        }
        return sampleY(s);
      };
    }

    wraps.forEach(function (wrap) {
      var input  = wrap.querySelector(".p13-search__input");
      var clear  = wrap.querySelector(".p13-search__clear");
      var mirror = wrap.querySelector(".p13-search__text-mirror");
      var fakePh = wrap.querySelector(".p13-search__fake-placeholder");
      var glow   = wrap.querySelector(".p13-search__clear-glow");
      if (!input || !clear || !mirror || !fakePh || !glow) return;

      var defaultText = input.value;
      var isClearing = false;

      function updateMirror() {
        mirror.textContent = input.value.replace(/ /g, "\u00a0");
      }
      function syncHasValue() {
        var has = input.value.length > 0;
        wrap.classList.toggle("has-value", has);
        if (has) updateMirror();
      }
      function buildLayers(text) {
        var inputW = wrap.clientWidth || 280;
        var padLeft = 32;
        var segments = text.split(/(\s+)/);
        var spread = readNum("--p13-glow-spread", 1.5);
        // Re-read the palette per call so a theme switch between
        // clears picks up the right hue without a page reload.
        var palette = getPalette();
        var pLen = palette.length;
        var layers = [];
        var x = 0;
        for (var s = 0; s < segments.length; s++) {
          var seg = segments[s];
          var w = measureCtx.measureText(seg).width;
          if (seg.trim()) {
            var cxPx = padLeft + x + w / 2;
            var hw = Math.max(w * 0.45, 8) * spread;
            var stops = [
              { dx: 0,         rw: hw * 0.8,  rh: 7,   a: 0.22 },
              { dx: hw * 0.45, rw: hw * 0.55, rh: 8,   a: 0.18 },
              { dx: -hw * 0.4, rw: hw * 0.65, rh: 6,   a: 0.16 },
              { dx: hw * 0.15, rw: hw * 0.9,  rh: 5,   a: 0.14 }
            ];
            for (var i = 0; i < stops.length; i++) {
              var l = stops[i];
              var lx = ((cxPx + l.dx) / inputW * 100).toFixed(2);
              var rgb = palette[i % pLen];
              layers.push(
                "radial-gradient(ellipse " + Math.max(l.rw, 2).toFixed(1) +
                "px " + l.rh + "px at " + lx +
                "% 100%, rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," +
                l.a.toFixed(3) + "), transparent)"
              );
            }
          }
          x += w;
        }
        return layers.length ? layers.join(", ") : "";
      }

      function clearWithAnimation() {
        if (isClearing) return;
        if (!input.value) return;

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          input.value = "";
          wrap.classList.remove("has-value", "is-clearing");
          mirror.style.cssText = "";
          mirror.textContent = "";
          fakePh.style.cssText = "";
          glow.style.cssText = "";
          glow.style.opacity = "0";
          if (document.activeElement === input) {
            input.focus({ preventScroll: true });
          }
          return;
        }

        isClearing = true;
        var keepInputFocus = document.activeElement === input;
        updateMirror();
        var bg = buildLayers(mirror.textContent);
        var peakAt = readNum("--p13-glow-peak-at", 0.15);
        var glowOpacity = readNum("--p13-glow-opacity", 0.42);
        var clearDur = readNum("--p13-clear-dur", 1000);
        var textOutDur = readNum("--p13-text-out-dur", 400);
        var textInDur  = readNum("--p13-text-in-dur", 400);
        var outFlyPx   = readNum("--p13-text-out-fly", 12);
        var inFlyPx    = readNum("--p13-text-in-fly", 12);
        var blurPx     = readNum("--p13-blur", 2);
        var glowDelay  = readNum("--p13-glow-delay", 50);
        var easeOut = makeCubicBezierEase(
          readEase("--p13-text-out-ease", "cubic-bezier(0.22, 1, 0.36, 1)")
        );
        var easeIn = makeCubicBezierEase(
          readEase("--p13-text-in-ease", "cubic-bezier(0.22, 1, 0.36, 1)")
        );

        // Snap the input to empty before the animation starts so
        // its own glyphs don't double-render with the mirror that
        // is about to fly up.
        input.value = "";
        wrap.classList.remove("has-value");
        wrap.classList.add("is-clearing");

        // Prime the placeholder above the field; it falls in.
        fakePh.style.transform = "translateY(-" + inFlyPx + "px)";
        fakePh.style.opacity = "0.9";
        fakePh.style.filter = "blur(" + blurPx + "px)";

        glow.style.background = bg;
        glow.style.opacity = "0";

        var start = performance.now();
        (function tick(now) {
          var elapsed = now - start;
          var p = Math.min(1, elapsed / clearDur);
          var tp = Math.min(1, elapsed / textOutDur);
          var e = easeOut(tp);

          // Mirror falls down + blurs + fades; placeholder mirrors
          // the math from above so both elements travel in the
          // same direction.
          mirror.style.transform = "translateY(" + (e * outFlyPx).toFixed(1) + "px)";
          mirror.style.opacity = (1 - e).toFixed(3);
          mirror.style.filter = "blur(" + (e * blurPx).toFixed(1) + "px)";

          var pp = Math.min(1, elapsed / textInDur);
          var pe = easeIn(pp);
          fakePh.style.transform = "translateY(" + (-inFlyPx + pe * inFlyPx).toFixed(1) + "px)";
          fakePh.style.opacity = (0.9 + pe * 0.1).toFixed(3);
          fakePh.style.filter = "blur(" + (blurPx - pe * blurPx).toFixed(1) + "px)";

          // Glow holds at 0 for `glowDelay` ms then runs a triangle
          // envelope (rise → peakAt → fall) over the remaining
          // window so the streak ignites mid-text-fall.
          var g = 0;
          if (elapsed > glowDelay) {
            var remaining = Math.max(1, clearDur - glowDelay);
            var gp = Math.min(1, (elapsed - glowDelay) / remaining);
            g = gp < peakAt
              ? gp / peakAt
              : 1 - (gp - peakAt) / (1 - peakAt);
          }
          glow.style.opacity = (g * glowOpacity).toFixed(3);

          if (p < 1) {
            requestAnimationFrame(tick);
          } else {
            wrap.classList.remove("is-clearing");
            mirror.style.transform = "";
            mirror.style.opacity = "";
            mirror.style.filter = "";
            mirror.textContent = "";
            fakePh.style.transform = "";
            fakePh.style.opacity = "";
            fakePh.style.filter = "";
            glow.style.opacity = "0";
            glow.style.background = "";
            isClearing = false;
            if (keepInputFocus) {
              requestAnimationFrame(function () {
                input.focus({ preventScroll: true });
              });
            }
          }
        })(performance.now());
      }

      function reset() {
        isClearing = false;
        wrap.classList.remove("is-clearing");
        mirror.style.cssText = "";
        fakePh.style.cssText = "";
        glow.style.cssText = "";
        input.value = defaultText;
        syncHasValue();
      }
      wrap._p13Reset = reset;

      // Keep input focus during clear: pointerdown/mousedown fire
      // before the button steals focus, so preventDefault traps it.
      // The click handler also re-focuses synchronously as a final
      // guard against browsers that move focus on the click event.
      function preserveInputFocus(ev) {
        if (document.activeElement === input) ev.preventDefault();
      }
      clear.addEventListener("pointerdown", preserveInputFocus);
      clear.addEventListener("mousedown", preserveInputFocus);
      clear.addEventListener("click", function () {
        var wasFocused = document.activeElement === input ||
                         wrap.contains(document.activeElement);
        clearWithAnimation();
        if (wasFocused) input.focus({ preventScroll: true });
      });
      input.addEventListener("input", syncHasValue);
      syncHasValue();
    });
  })();
})();
