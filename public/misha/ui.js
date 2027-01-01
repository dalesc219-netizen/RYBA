"use strict";
(function() {
  if (!window.MutationObserver || !document.querySelector) return;
  const menu = document.getElementById("menu");
  if (!menu) return;
  const q = (sel, root = document) => root.querySelector(sel), get = (id) => document.getElementById(id);
  let useButtons = true;
  try {
    useButtons = localStorage.getItem("misha-button-mode") !== "false";
  } catch {
  }
  function syncButtons() {
    const b = get("buttonMode");
    document.body.classList.toggle("button-mode", useButtons);
    if (b) {
      b.classList.toggle("selected", useButtons);
      b.setAttribute("aria-pressed", String(useButtons));
    }
  }
  menu.addEventListener("click", (event) => {
    var _a, _b;
    const b = (_b = (_a = event.target).closest) == null ? void 0 : _b.call(_a, "#buttonMode");
    if (!b) return;
    useButtons = !useButtons;
    try {
      localStorage.setItem("misha-button-mode", String(useButtons));
    } catch {
    }
    syncButtons();
  });
  const names = ["\u0414\u043E\u0433\u043E\u043D\u0438 \u043A\u0440\u0430\u0441\u043D\u0443\u044E \u043C\u0430\u0448\u0438\u043D\u0443 \u0438 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u0438 \u0435\u0451!", "\u041F\u043E\u043C\u043E\u0433\u0438 \u043F\u0430\u0446\u0438\u0435\u043D\u0442\u0443 \u0434\u043E\u0435\u0445\u0430\u0442\u044C \u0434\u043E \u0431\u043E\u043B\u044C\u043D\u0438\u0446\u044B.", "\u0414\u043E\u0431\u0435\u0440\u0438\u0441\u044C \u043A \u043F\u043E\u0436\u0430\u0440\u0443 \u0438 \u043F\u043E\u0442\u0443\u0448\u0438 \u0435\u0433\u043E!"];
  const icons = ["\u{1F693}", "\u{1F691}", "\u{1F692}"];
  const roleLabels = ["\u041F\u041E\u041B\u0418\u0426\u0418\u042F", "\u0421\u041A\u041E\u0420\u0410\u042F \u041F\u041E\u041C\u041E\u0429\u042C", "\u041F\u041E\u0416\u0410\u0420\u041D\u042B\u0415"];
  const images = { police_c: "police_c_v5_rear_m16", pursuit: "pursuit_front", china: "china_v5_rear_m16", usa: "usa_v5_rear_m16", toyota: "toyota_v5_rear_m16", vinish_police: "vinish_police_rear_m16", ambulance_c: "ambulance_l", vinish_ambulance: "vinish_ambulance_rear_m16", fire_c: "fire_l", vinish_fire: "vinish_fire_rear_m16" };
  const set = (el, text) => {
    if (el && el.textContent !== text) el.textContent = text;
  };
  let waiting = false;
  const tintCache = /* @__PURE__ */ new Map();
  function imagePreview(el, car, color) {
    let file = images[car] || car, source = "assets/" + file + ".png", key = source + "|" + color;
    if (el.dataset.previewKey === key) return;
    el.dataset.previewKey = key;
    el.src = source;
    el.onerror = () => {
      el.onerror = null;
      el.src = "assets/" + car + ".png";
    };
    if (color === "white" || !/^#[0-9a-f]{6}$/i.test(color) || car === "pursuit") return;
    if (tintCache.has(key)) {
      el.src = tintCache.get(key);
      return;
    }
    let preview = new Image();
    preview.onload = () => {
      if (el.dataset.previewKey !== key) return;
      const ca = document.createElement("canvas"), scale = Math.min(1, 420 / Math.max(preview.naturalWidth, preview.naturalHeight));
      ca.width = Math.round(preview.naturalWidth * scale);
      ca.height = Math.round(preview.naturalHeight * scale);
      const ctx = ca.getContext("2d");
      ctx.drawImage(preview, 0, 0, ca.width, ca.height);
      ctx.globalCompositeOperation = "source-atop";
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, ca.width, ca.height * 0.67);
      try {
        const url = ca.toDataURL("image/png");
        if (tintCache.size >= 8) tintCache.delete(tintCache.keys().next().value);
        tintCache.set(key, url);
        el.src = url;
      } catch {
      }
    };
    preview.src = source;
  }
  function selected(container, kind) {
    return q("#" + container + " [data-" + kind + "].selected") || q("#" + container + " [data-" + kind + "]");
  }
  function keepVisible(list, button) {
    if (!list || !button) return;
    const r = list.getBoundingClientRect(), b = button.getBoundingClientRect();
    if (b.left < r.left) list.scrollLeft -= r.left - b.left + 3;
    else if (b.right > r.right) list.scrollLeft += b.right - r.right + 3;
  }
  function apply() {
    var _a;
    waiting = false;
    syncButtons();
    const roles = get("roles");
    if (!roles) return;
    let role = selected("roles", "role"), track = selected("tracks", "track"), car = selected("variants", "variant"), color = selected("colors", "color"), wheel = selected("wheels", "wheel");
    if (!role || !track || !car) return;
    let r = Number(role.dataset.role) || 0, t = Number(track.dataset.track) || 0, variant = car.dataset.variant;
    document.querySelectorAll("#roles button,#tracks button,#variants button,#colors button,#wheels button").forEach((button) => {
      const state = button.classList.contains("selected");
      if (button.getAttribute("aria-pressed") !== String(state)) button.setAttribute("aria-pressed", String(state));
    });
    const colorNames = { white: "\u0411\u0435\u043B\u044B\u0439", "#62c6a9": "\u041C\u044F\u0442\u043D\u044B\u0439", "#63a9ed": "\u0413\u043E\u043B\u0443\u0431\u043E\u0439", "#e0ad54": "\u0417\u043E\u043B\u043E\u0442\u043E\u0439" };
    document.querySelectorAll("#colors [data-color]").forEach((button) => {
      const title = button.title || "";
      button.setAttribute("aria-label", (colorNames[button.dataset.color] || "\u0426\u0432\u0435\u0442") + (title.includes("\u0437\u0432\u0451\u0437\u0434") ? " \u2014 " + title : ""));
    });
    let scene = get("garageStage");
    if (scene) {
      let bg = 'url("assets/pano' + t + '.png")';
      if (scene.style.getPropertyValue("--preview-scene") !== bg) scene.style.setProperty("--preview-scene", bg);
    }
    let preview = get("garagePreview");
    if (preview) {
      preview.alt = car.textContent.trim();
      imagePreview(preview, variant, (color == null ? void 0 : color.dataset.color) || "white");
    }
    set(get("garageCarName"), car.textContent.trim());
    set(get("garageRoleName"), roleLabels[r]);
    set(get("garageRouteName"), ((_a = q("b", track)) == null ? void 0 : _a.textContent) || track.textContent.trim());
    set(get("garageHint"), names[r]);
    set(get("missionSymbol"), icons[r]);
    const tracks = get("tracks"), variants = get("variants");
    keepVisible(tracks, track);
    keepVisible(variants, car);
    let medals = {};
    try {
      medals = JSON.parse(localStorage.getItem("misha-chase-progress") || "{}").medals || {};
    } catch {
    }
    tracks.querySelectorAll("[data-track]").forEach((button) => {
      let count = Math.min(3, Number(medals[r + "-" + button.dataset.track]) || 0), badge = q(".route-medal", button);
      if (count && !badge) {
        badge = document.createElement("span");
        badge.className = "route-medal";
        badge.setAttribute("aria-label", "\u041C\u0435\u0434\u0430\u043B\u044C: " + count + " \u0438\u0437 3 \u0437\u0432\u0451\u0437\u0434");
        button.prepend(badge);
      }
      if (badge) {
        if (count) set(badge, "\u2605".repeat(count));
        else badge.remove();
      }
    });
    let sound = get("sound");
    if (sound) {
      let enabled = sound.textContent.includes("\u0432\u043A\u043B") && !sound.textContent.includes("\u0432\u044B\u043A\u043B");
      sound.setAttribute("aria-pressed", String(enabled));
      sound.setAttribute("aria-label", enabled ? "\u0412\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0437\u0432\u0443\u043A" : "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0437\u0432\u0443\u043A");
    }
  }
  function schedule() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(apply);
  }
  new MutationObserver(schedule).observe(menu, { childList: true, subtree: true });
  let leaveDialog = null, allowLeave = false;
  function closeLeave() {
    var _a;
    if (!leaveDialog) return;
    leaveDialog.remove();
    leaveDialog = null;
    (_a = get("leave")) == null ? void 0 : _a.focus();
  }
  menu.addEventListener("click", (event) => {
    var _a, _b;
    const target = (_b = (_a = event.target).closest) == null ? void 0 : _b.call(_a, "#leave");
    if (!target || allowLeave) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (leaveDialog) return;
    leaveDialog = document.createElement("div");
    leaveDialog.className = "leave-shade";
    leaveDialog.innerHTML = '<div class="leave-dialog" role="dialog" aria-modal="true" aria-labelledby="leaveTitle"><span class="leave-icon" aria-hidden="true">\u{1F3E0}</span><h2 id="leaveTitle">\u041D\u0430 \u0431\u0430\u0437\u0443?</h2><p>\u042D\u0442\u043E\u0442 \u0437\u0430\u0435\u0437\u0434 \u0437\u0430\u043A\u043E\u043D\u0447\u0438\u0442\u0441\u044F. \u0417\u0430\u0440\u0430\u0431\u043E\u0442\u0430\u043D\u043D\u044B\u0435 \u0437\u0432\u0451\u0437\u0434\u044B \u043E\u0441\u0442\u0430\u043D\u0443\u0442\u0441\u044F.</p><button class="start" id="keepDriving">\u041E\u0441\u0442\u0430\u0442\u044C\u0441\u044F \u0432 \u0438\u0433\u0440\u0435</button><button class="small" id="leaveConfirmed">\u0414\u0430, \u0432 \u0433\u0430\u0440\u0430\u0436</button></div>';
    q(".stage").append(leaveDialog);
    q("#keepDriving", leaveDialog).onclick = closeLeave;
    q("#leaveConfirmed", leaveDialog).onclick = () => {
      closeLeave();
      allowLeave = true;
      target.click();
      allowLeave = false;
    };
    q("#keepDriving", leaveDialog).focus();
  }, true);
  document.addEventListener("keydown", (e) => {
    if (!leaveDialog) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopImmediatePropagation();
      closeLeave();
    } else if (e.key === "Tab") {
      const a = q("#keepDriving", leaveDialog), b = q("#leaveConfirmed", leaveDialog);
      e.preventDefault();
      (document.activeElement === a ? b : a).focus();
    }
  }, true);
  const pause = get("pause");
  if (pause) {
    let pauseIcon = function() {
      if (pause.textContent !== "\u2161") pause.textContent = "\u2161";
      pause.setAttribute("aria-label", "\u041F\u0430\u0443\u0437\u0430");
    };
    new MutationObserver(pauseIcon).observe(pause, { childList: true });
    pauseIcon();
  }
  const mission = get("mission");
  if (mission) new MutationObserver(() => {
    let val = mission.textContent.toLowerCase();
    set(get("missionSymbol"), val.includes("\u043F\u043E\u0436\u0430\u0440") ? "\u{1F692}" : val.includes("\u0441\u043A\u043E\u0440") || val.includes("\u043F\u0430\u0446\u0438\u0435\u043D\u0442") ? "\u{1F691}" : "\u{1F693}");
  }).observe(mission, { childList: true });
  const banner = get("banner"), feedback = get("successFeedback");
  let feedbackTimer = null, lastNotice = "";
  function notice() {
    if (!banner || !feedback || feedback.dataset.feedbackActive === "true" || !banner.classList.contains("show")) return;
    let text = banner.textContent;
    if (text === lastNotice && feedback.classList.contains("show")) return;
    lastNotice = text;
    let icon = "";
    if (/Новая картинка/i.test(text)) {
      icon = ["\u{1F693}", "\u{1F691}", "\u{1F692}", "\u{1F682}", "\u{1F6F3}"].find((x) => text.includes(x)) || "\u2605";
    } else if (/ремонт/i.test(text)) icon = "\u{1F527}";
    else if (/нитро|турбо/i.test(text)) icon = "\u26A1";
    else if (/посадка|трамплин|бонус/i.test(text)) icon = "\u2605";
    else if (/зел[её]ный|у[рp]а|отлично|мы вернулись|пациент в машине|пациент в больнице|молодец|потуш/i.test(text)) icon = "\u2713";
    if (!icon) return;
    feedback.textContent = icon;
    feedback.classList.remove("show");
    requestAnimationFrame(() => feedback.classList.add("show"));
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      if (feedback.dataset.feedbackActive !== "true") feedback.classList.remove("show");
    }, 1750);
  }
  if (banner) new MutationObserver(notice).observe(banner, { childList: true, attributes: true, attributeFilter: ["class"] });
  schedule();
})();
