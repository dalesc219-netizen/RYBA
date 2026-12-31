(() => {
  "use strict";
  const w = window, d = document;
  let active = false, requesting = false, calibrated = false, neutral = 0, filtered = 0, desired = 0, lastAngle = null, lastMode = "", lastSample = 0, lastSteerAt = 0, timeout = null, message = "", invert = false;
  const $ = (id) => d.getElementById(id);
  const eventAngle = () => {
    var _a, _b, _c, _d;
    const a = Number((_d = (_c = (_b = (_a = w.screen) == null ? void 0 : _a.orientation) == null ? void 0 : _b.angle) != null ? _c : w.orientation) != null ? _d : 0);
    return w.innerHeight > w.innerWidth ? 90 : (a % 360 + 360) % 360;
  };
  const signedDelta = (x, y) => (x - y + 540) % 360 - 180;
  function tiltAxis(e, angle) {
    const a = (Number(angle) % 360 + 360) % 360;
    let v = a === 90 || a === 270 ? e.beta : e.gamma;
    if (v === null || v === void 0 || !Number.isFinite(Number(v))) return null;
    v = Number(v);
    return a === 90 || a === 180 ? -v : v;
  }
  function laneFor(value, prev) {
    if (value >= 12) return 1;
    if (value <= -12) return -1;
    if (Math.abs(value) <= 6) return 0;
    if (prev !== 0 && Math.sign(value) === prev) return prev;
    return 0;
  }
  function setText(el, txt) {
    if (el && el.textContent !== txt) el.textContent = txt;
  }
  function update(messageText = message) {
    message = messageText;
    const toggle = $("tiltMode"), calibrate2 = $("tiltCalibrate"), hint = $("tiltHint"), flip = $("tiltInvert");
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(active));
      toggle.classList.toggle("selected", active);
      toggle.disabled = requesting;
      const lbl = active ? "\u{1F4F1} \u041D\u0430\u043A\u043B\u043E\u043D \u2713" : requesting ? "\u{1F4F1} \u0420\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0438\u0435\u2026" : "\u{1F4F1} \u041D\u0430\u043A\u043B\u043E\u043D";
      setText(toggle, lbl);
      toggle.setAttribute("aria-label", active ? "\u0412\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0443\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u043D\u0430\u043A\u043B\u043E\u043D\u043E\u043C" : "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0443\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u043D\u0430\u043A\u043B\u043E\u043D\u043E\u043C");
    }
    if (calibrate2) {
      calibrate2.hidden = !active;
      calibrate2.setAttribute("aria-label", "\u041E\u0442\u043A\u0430\u043B\u0438\u0431\u0440\u043E\u0432\u0430\u0442\u044C \u043D\u0430\u043A\u043B\u043E\u043D \u043F\u043B\u0430\u043D\u0448\u0435\u0442\u0430");
    }
    if (flip) {
      flip.hidden = !active;
      flip.setAttribute("aria-pressed", String(invert));
      setText(flip, invert ? "\u2194 \u041D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u043E" : "\u2194 \u041F\u043E\u043C\u0435\u043D\u044F\u0442\u044C \u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435");
    }
    if (hint) {
      hint.hidden = !messageText;
      setText(hint, messageText);
    }
  }
  function calibrate() {
    calibrated = false;
    desired = 0;
    lastSample = 0;
    update("\u0414\u0435\u0440\u0436\u0438 \u043F\u043B\u0430\u043D\u0448\u0435\u0442 \u0442\u0430\u043A, \u043A\u0430\u043A \u0443\u0434\u043E\u0431\u043D\u043E \u0438\u0433\u0440\u0430\u0442\u044C. \u041D\u0430\u043A\u043B\u043E\u043D \u0441\u0435\u0439\u0447\u0430\u0441 \u043E\u0442\u043A\u0430\u043B\u0438\u0431\u0440\u0443\u0435\u0442\u0441\u044F.");
  }
  function stop(reason = "\u0423\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u0441\u0432\u0430\u0439\u043F\u0430\u043C\u0438") {
    var _a, _b, _c;
    active = false;
    requesting = false;
    calibrated = false;
    lastMode = "";
    lastAngle = null;
    clearTimeout(timeout);
    timeout = null;
    w.removeEventListener("deviceorientation", sample);
    w.removeEventListener("orientationchange", orient);
    (_c = (_b = (_a = w.screen) == null ? void 0 : _a.orientation) == null ? void 0 : _b.removeEventListener) == null ? void 0 : _c.call(_b, "change", orient);
    update(reason);
  }
  function orient() {
    calibrate();
    lastAngle = null;
  }
  function sample(e) {
    var _a, _b, _c;
    if (!active) return;
    const angle = eventAngle(), raw = tiltAxis(e, angle);
    if (raw === null) return;
    clearTimeout(timeout);
    timeout = null;
    if (lastAngle !== angle) {
      lastAngle = angle;
      calibrated = false;
      desired = 0;
    }
    const game = w.__misha, state = (_a = game == null ? void 0 : game.state) == null ? void 0 : _a.call(game), mode = state == null ? void 0 : state.mode;
    if (mode === "play" && lastMode !== "play") calibrated = false;
    if (mode !== "play") {
      lastMode = mode || "";
      if (!calibrated) {
        neutral = raw;
        filtered = 0;
        calibrated = true;
        update("\u041D\u0430\u043A\u043B\u043E\u043D \u0432\u043A\u043B\u044E\u0447\u0451\u043D. \u0421\u0432\u0430\u0439\u043F\u044B \u0440\u0430\u0431\u043E\u0442\u0430\u044E\u0442 \u0442\u043E\u0436\u0435.");
      }
      return;
    }
    lastMode = mode;
    if (!calibrated) {
      neutral = raw;
      filtered = 0;
      desired = 0;
      calibrated = true;
      lastSample = performance.now();
      update("\u041D\u0430\u043A\u043B\u043E\u043D \u0432\u043A\u043B\u044E\u0447\u0451\u043D. \u0421\u0432\u0430\u0439\u043F\u044B \u0440\u0430\u0431\u043E\u0442\u0430\u044E\u0442 \u0442\u043E\u0436\u0435.");
      return;
    }
    const now = performance.now();
    const dt = Math.max(0.016, Math.min(0.1, (now - lastSample) / 1e3 || 0.033));
    lastSample = now;
    const delta = Math.max(-48, Math.min(48, signedDelta(raw, neutral))) * (invert ? -1 : 1);
    filtered += (delta - filtered) * (1 - Math.exp(-dt * 12));
    const lane = laneFor(filtered, desired);
    if ((state == null ? void 0 : state.actionOpen) || (state == null ? void 0 : state.parking)) {
      desired = lane;
      return;
    }
    if (!lane) {
      desired = 0;
      return;
    }
    if (lane === desired && now - lastSteerAt < 440) return;
    if (now - lastSteerAt < 115) return;
    desired = lane;
    lastSteerAt = now;
    if (state == null ? void 0 : state.turnOpen) {
      if (typeof state.turnAllowed !== "function" || state.turnAllowed(lane)) (_b = game == null ? void 0 : game.chooseTurn) == null ? void 0 : _b.call(game, lane);
      return;
    }
    let current = Math.max(-1, Math.min(1, Number(state == null ? void 0 : state.lane) || 0));
    if (current + lane >= -1 && current + lane <= 1) (_c = game == null ? void 0 : game.steer) == null ? void 0 : _c.call(game, lane);
  }
  async function enable() {
    var _a, _b, _c;
    if (active) {
      stop();
      return;
    }
    if (requesting) return;
    if (!w.isSecureContext && location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
      stop("\u041D\u0430\u043A\u043B\u043E\u043D \u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D \u043F\u043E \u0437\u0430\u0449\u0438\u0449\u0451\u043D\u043D\u043E\u0439 \u0441\u0441\u044B\u043B\u043A\u0435. \u041C\u043E\u0436\u043D\u043E \u0438\u0433\u0440\u0430\u0442\u044C \u0441\u0432\u0430\u0439\u043F\u0430\u043C\u0438.");
      return;
    }
    const O = w.DeviceOrientationEvent;
    if (!O) {
      stop("\u041D\u0430 \u044D\u0442\u043E\u043C \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0435 \u043D\u0435\u0442 \u0434\u0430\u0442\u0447\u0438\u043A\u0430 \u043D\u0430\u043A\u043B\u043E\u043D\u0430. \u0421\u0432\u0430\u0439\u043F\u044B \u0440\u0430\u0431\u043E\u0442\u0430\u044E\u0442.");
      return;
    }
    requesting = true;
    update("\u0415\u0441\u043B\u0438 Safari \u0441\u043F\u0440\u043E\u0441\u0438\u0442, \u0440\u0430\u0437\u0440\u0435\u0448\u0438 \u0434\u043E\u0441\u0442\u0443\u043F \u043A \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u044E.");
    try {
      if (typeof O.requestPermission === "function") {
        const permission = await O.requestPermission();
        if (permission !== "granted") {
          stop("\u0414\u043E\u0441\u0442\u0443\u043F \u043D\u0435 \u0440\u0430\u0437\u0440\u0435\u0448\u0451\u043D. \u0421\u0432\u0430\u0439\u043F\u044B \u0440\u0430\u0431\u043E\u0442\u0430\u044E\u0442.");
          return;
        }
      }
      requesting = false;
      active = true;
      calibrated = false;
      lastAngle = null;
      lastMode = "";
      w.addEventListener("deviceorientation", sample, { passive: true });
      w.addEventListener("orientationchange", orient, { passive: true });
      (_c = (_b = (_a = w.screen) == null ? void 0 : _a.orientation) == null ? void 0 : _b.addEventListener) == null ? void 0 : _c.call(_b, "change", orient);
      update("\u0414\u0435\u0440\u0436\u0438 \u043F\u043B\u0430\u043D\u0448\u0435\u0442 \u0440\u043E\u0432\u043D\u043E: \u0438\u0434\u0451\u0442 \u043A\u0430\u043B\u0438\u0431\u0440\u043E\u0432\u043A\u0430.");
      timeout = setTimeout(() => {
        if (active && !calibrated) stop("\u0414\u0430\u0442\u0447\u0438\u043A \u043D\u0435 \u043F\u0440\u0438\u0441\u043B\u0430\u043B \u0434\u0430\u043D\u043D\u044B\u0435. \u0418\u0433\u0440\u0430\u0439 \u0441\u0432\u0430\u0439\u043F\u0430\u043C\u0438 \u0438\u043B\u0438 \u043F\u043E\u043F\u0440\u043E\u0431\u0443\u0439 \u0441\u043D\u043E\u0432\u0430.");
      }, 3200);
    } catch {
      stop("Safari \u043D\u0435 \u043F\u0440\u0435\u0434\u043E\u0441\u0442\u0430\u0432\u0438\u043B \u0434\u0430\u043D\u043D\u044B\u0435 \u0434\u0430\u0442\u0447\u0438\u043A\u0430. \u0421\u0432\u0430\u0439\u043F\u044B \u0440\u0430\u0431\u043E\u0442\u0430\u044E\u0442.");
    }
  }
  d.addEventListener("click", (e) => {
    var _a, _b;
    let target = (_b = (_a = e.target).closest) == null ? void 0 : _b.call(_a, "#tiltMode,#tiltCalibrate,#tiltInvert");
    if (!target) return;
    if (target.id === "tiltMode") enable();
    if (target.id === "tiltCalibrate" && active) calibrate();
    if (target.id === "tiltInvert" && active) {
      invert = !invert;
      calibrate();
    }
  });
  w.addEventListener("pagehide", () => {
    if (active) stop("\u041D\u0430\u0436\u043C\u0438 \xAB\u041D\u0430\u043A\u043B\u043E\u043D\xBB, \u0447\u0442\u043E\u0431\u044B \u0441\u043D\u043E\u0432\u0430 \u0432\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0443\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435.");
  });
  if (typeof MutationObserver !== "undefined") new MutationObserver(() => update()).observe(d.body, { childList: true, subtree: true });
  w.MishaTilt = { tiltAxis, laneFor, signedDelta, isActive: () => active, calibrate };
  update("");
})();
