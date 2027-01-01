"use strict";
var _a, _b;
const $ = (id) => document.getElementById(id), canvas = $("game"), world = new World.Renderer(canvas);
const { clamp, lerp, mod, LANE, ROAD } = World;
const service = [
  { label: "\u041F\u043E\u043B\u0438\u0446\u0438\u044F", base: "\u041F\u043E\u043B\u0438\u0446\u0435\u0439\u0441\u043A\u0438\u0439 \u0443\u0447\u0430\u0441\u0442\u043E\u043A", icon: "\u{1F693}", sprite: "police_c", title: "\u041F\u0430\u0442\u0440\u0443\u043B\u044C: \u043A\u0440\u0430\u0441\u043D\u044B\u0439 \u0430\u0432\u0442\u043E\u043C\u043E\u0431\u0438\u043B\u044C", start: "\u0414\u043E\u0433\u043E\u043D\u0438 \u043A\u0440\u0430\u0441\u043D\u0443\u044E \u043C\u0430\u0448\u0438\u043D\u0443 \u0438 \u043A\u043E\u0441\u043D\u0438\u0441\u044C \u0435\u0451", done: "\u041D\u0430\u0440\u0443\u0448\u0438\u0442\u0435\u043B\u044C \u0437\u0430\u0434\u0435\u0440\u0436\u0430\u043D!" },
  { label: "\u0421\u043A\u043E\u0440\u0430\u044F", base: "\u0421\u0442\u0430\u043D\u0446\u0438\u044F \u0441\u043A\u043E\u0440\u043E\u0439 \u043F\u043E\u043C\u043E\u0449\u0438", icon: "\u{1F691}", sprite: "ambulance_c", title: "\u0412\u044B\u0437\u043E\u0432 \u0441\u043A\u043E\u0440\u043E\u0439", start: "\u041D\u0430\u0439\u0434\u0438 \u043F\u0430\u0446\u0438\u0435\u043D\u0442\u0430 \u0443 \u0441\u0438\u043D\u0435\u0433\u043E \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044F", done: "\u041F\u0430\u0446\u0438\u0435\u043D\u0442 \u0432 \u0431\u043E\u043B\u044C\u043D\u0438\u0446\u0435!" },
  { label: "\u041F\u043E\u0436\u0430\u0440\u043D\u0430\u044F", base: "\u041F\u043E\u0436\u0430\u0440\u043D\u043E\u0435 \u0434\u0435\u043F\u043E", icon: "\u{1F692}", sprite: "fire_c", title: "\u041F\u043E\u0436\u0430\u0440\u043D\u0430\u044F \u0442\u0440\u0435\u0432\u043E\u0433\u0430", start: "\u0414\u043E\u0431\u0435\u0440\u0438\u0441\u044C \u043A \u0434\u043E\u043C\u0443, \u0433\u0434\u0435 \u043D\u0443\u0436\u043D\u0430 \u043F\u043E\u043C\u043E\u0449\u044C", done: "\u041F\u043E\u0436\u0430\u0440 \u043F\u043E\u0442\u0443\u0448\u0435\u043D!" }
];
const tracks = World.routes, trackDesc = ["\u0411\u0435\u0440\u0435\u0433, \u043C\u043E\u0441\u0442, \u043B\u0435\u0441, \u0442\u043E\u043D\u043D\u0435\u043B\u044C", "\u041F\u0430\u0440\u043A\u0438, \u0443\u043B\u0438\u0446\u044B, \u043F\u043E\u0435\u0437\u0434 \u0441 \u0438\u0433\u0440\u0443\u0448\u043A\u0430\u043C\u0438", "\u0414\u0435\u0440\u0435\u0432\u043D\u0438, \u0441\u043A\u0430\u043B\u044B, \u0437\u0430\u043C\u043E\u043A", "\u041F\u0430\u043B\u044C\u043C\u044B, \u043C\u0430\u044F\u043A, \u043F\u043B\u044F\u0436 \u0438 \u043F\u043E\u0440\u0442", "\u041A\u0430\u043A\u0442\u0443\u0441\u044B, \u0441\u043A\u0430\u043B\u044B, \u043E\u0430\u0437\u0438\u0441", "\u041B\u044B\u0436\u043D\u044B\u0439 \u043A\u0443\u0440\u043E\u0440\u0442, \u043B\u0435\u0441, \u0442\u043E\u043D\u043D\u0435\u043B\u044C", "\u0424\u0435\u0440\u043C\u044B, \u0441\u0430\u0434\u044B, \u043C\u0435\u043B\u044C\u043D\u0438\u0446\u044B", "\u0410\u043D\u0433\u0430\u0440\u044B, \u0442\u0435\u0440\u043C\u0438\u043D\u0430\u043B\u044B, \u043F\u043E\u0440\u0442"];
let progress = { stars: 0, medals: {} };
try {
  let stored = localStorage.getItem("misha-chase-progress");
  if (stored) Object.assign(progress, JSON.parse(stored));
  else {
    let old = JSON.parse(localStorage.getItem("misha-patrol-v1") || "{}");
    progress.stars = old.bank || 0;
  }
} catch {
}
;
progress.stars = Math.max(0, +progress.stars || 0);
progress.medals = progress.medals || {};
progress.stickers = progress.stickers && typeof progress.stickers === "object" ? progress.stickers : {};
const stickerDefs = { police: ["\u{1F693}", "\u0417\u0430\u0434\u0435\u0440\u0436\u0430\u043B \u043D\u0430\u0440\u0443\u0448\u0438\u0442\u0435\u043B\u044F"], ambulance: ["\u{1F691}", "\u0414\u043E\u0441\u0442\u0430\u0432\u0438\u043B \u043F\u0430\u0446\u0438\u0435\u043D\u0442\u0430"], fire: ["\u{1F692}", "\u041F\u043E\u0442\u0443\u0448\u0438\u043B \u043F\u043E\u0436\u0430\u0440"], train: ["\u{1F682}", "\u0423\u0432\u0438\u0434\u0435\u043B \u043F\u043E\u0435\u0437\u0434"], barge: ["\u{1F6F3}", "\u0423\u0432\u0438\u0434\u0435\u043B \u0431\u0430\u0440\u0436\u0443"] };
const save = () => {
  try {
    localStorage.setItem("misha-chase-progress", JSON.stringify(progress));
  } catch {
  }
};
function refreshStickerBook() {
  var _a2, _b2, _c, _d;
  let book = $("stickerBook");
  if (!book) return;
  for (let [id, [icon, label]] of Object.entries(stickerDefs)) {
    let el = (_a2 = book.querySelector) == null ? void 0 : _a2.call(book, '[data-sticker="' + id + '"]');
    if (!el) continue;
    let earned = !!progress.stickers[id];
    el.classList.toggle("earned", earned);
    el.classList.toggle("locked", !earned);
    (_b2 = el.setAttribute) == null ? void 0 : _b2.call(el, "aria-label", label + ": " + (earned ? "\u043F\u043E\u043B\u0443\u0447\u0435\u043D\u043E" : "\u043F\u043E\u043A\u0430 \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u043E"));
    (_c = el.setAttribute) == null ? void 0 : _c.call(el, "title", label);
  }
  (_d = book.setAttribute) == null ? void 0 : _d.call(book, "aria-label", "\u041A\u043E\u043B\u043B\u0435\u043A\u0446\u0438\u044F: " + Object.keys(stickerDefs).filter((k) => progress.stickers[k]).length + " \u0438\u0437 5");
}
function awardSticker(id) {
  if (!stickerDefs[id] || progress.stickers[id]) return false;
  let [icon, label] = stickerDefs[id];
  progress.stickers[id] = true;
  save();
  refreshStickerBook();
  S.feedback = { icon, until: S.clock + 2.4 };
  let red = S.gate && !S.gate.done && S.gate.wait > 0;
  if (!red) tip((id === "barge" || id === "train" ? "\u0417\u0435\u043B\u0451\u043D\u044B\u0439! " : "\u0423\u0440\u0430! ") + icon + " \u041D\u043E\u0432\u0430\u044F \u043A\u0430\u0440\u0442\u0438\u043D\u043A\u0430: " + label, 2.7, 4);
  blip("success");
  return true;
}
function waterMeter(value) {
  return S.controls === "simple" ? "\u{1F4A7} " + ("\u25CF".repeat(Math.floor(clamp(value, 0, 1) * 5 + 1e-4)) + "\u25CB".repeat(5 - Math.floor(clamp(value, 0, 1) * 5 + 1e-4))) : "\u{1F4A7} \u0412\u041E\u0414\u0410 " + Math.round(clamp(value, 0, 1) * 100) + "%";
}
function patientMeter() {
  if (S.controls !== "simple") return "\u{1F49A} \u041F\u0430\u0446\u0438\u0435\u043D\u0442 " + Math.round(S.patientHealth) + "%";
  let n = S.patientHealth >= 95 ? 3 : S.patientHealth >= 75 ? 2 : 1;
  return "\u041F\u0430\u0446\u0438\u0435\u043D\u0442 " + ("\u2764\uFE0F".repeat(n) + "\u{1F90D}".repeat(3 - n));
}
const garageOptions = [["police_c", "china", "usa", "toyota", "pursuit", "vinish_police"], ["ambulance_c", "vinish_ambulance"], ["fire_c", "vinish_fire"]];
progress.settings = progress.settings && typeof progress.settings === "object" ? progress.settings : {};
progress.garage = Array.isArray(progress.garage) ? progress.garage : [{}, {}, {}];
let chosenRole = clamp(Number(progress.settings.role) || 0, 0, 2), chosenTrack = clamp(Number(progress.settings.track) || 0, 0, 7), chosenCar = service[chosenRole].sprite, chosenColor = "white", chosenWheels = "classic", audio = !!progress.settings.audio, controlMode = progress.settings.controls === "advanced" ? "advanced" : "simple", ctx = null, engine = null;
function restoreGarage(role) {
  let m = progress.garage[role] || {};
  chosenCar = garageOptions[role].includes(m.car) ? m.car : service[role].sprite;
  chosenColor = ["white", "#62c6a9", "#63a9ed", "#e0ad54"].includes(m.color) ? m.color : "white";
  chosenWheels = m.wheels === "sport" && progress.stars >= 3 ? "sport" : "classic";
  if (chosenCar === "pursuit") chosenColor = "white";
}
restoreGarage(chosenRole);
function savePreferences() {
  progress.settings = { ...progress.settings, role: chosenRole, track: chosenTrack, controls: controlMode, audio };
  progress.garage[chosenRole] = { car: chosenCar, color: chosenColor, wheels: chosenWheels };
  save();
}
const setText = (id, text) => {
  let e = $(id);
  if (e) {
    e.textContent = text;
    e.hidden = !text;
  }
};
function setControlMode(m, remember = true) {
  var _a2;
  controlMode = m === "advanced" ? "advanced" : "simple";
  (_a2 = document.body) == null ? void 0 : _a2.classList.toggle("simple-mode", controlMode === "simple");
  if (remember) savePreferences();
  refreshMenu();
}
const clampLane = (n) => clamp(n, -1, 1);
let controlHold = null;
let S = {}, last = 0, lastDraw = 0, lastHUD = 0, mouse = null, tipTime = 0, tipLevel = 0, frameCount = 0, benchTime = 0, frameRate = 0, slowWindows = 0, fastWindows = 0, quality = 0, accumulator = 0;
function acquireAudio() {
  var _a2, _b2;
  if (!audio) return null;
  try {
    let AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = ctx || new AC();
    if (ctx.state === "suspended") (_b2 = (_a2 = ctx.resume()) == null ? void 0 : _a2.catch) == null ? void 0 : _b2.call(_a2, () => {
    });
    return ctx;
  } catch {
    return null;
  }
}
const lastFX = {};
function tone(shape, f0, f1, at, duration, volume = 0.018) {
  let o = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime + at;
  o.type = shape;
  o.frequency.setValueAtTime(Math.max(30, f0), t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + duration * 0.88);
  gain.gain.setValueAtTime(1e-4, t);
  gain.gain.exponentialRampToValueAtTime(Math.max(2e-4, volume), t + Math.min(0.03, duration * 0.18));
  gain.gain.exponentialRampToValueAtTime(1e-4, t + duration);
  o.connect(gain);
  gain.connect(ctx.destination);
  o.start(t);
  o.stop(t + duration + 0.01);
}
function noise(at, duration, frequency, volume = 0.014) {
  if (!ctx.createBuffer) return;
  let t = ctx.currentTime + at, n = Math.max(2, Math.floor(ctx.sampleRate * duration)), buffer = ctx.createBuffer(1, n, ctx.sampleRate), d = buffer.getChannelData(0), smooth = 0;
  for (let i = 0; i < n; i++) {
    smooth = 0.72 * smooth + 0.28 * (Math.random() * 2 - 1);
    d[i] = smooth * (1 - i / n);
  }
  let source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = frequency;
  filter.Q.value = 0.7;
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(1e-4, t + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(t);
  source.stop(t + duration);
}
function blip(kind) {
  if (!acquireAudio()) return;
  try {
    let t = ctx.currentTime, limit = kind === "brake" ? 0.5 : kind === "horn" ? 0.8 : 0.11;
    if (lastFX[kind] !== void 0 && t - lastFX[kind] < limit) return;
    lastFX[kind] = t;
    switch (kind) {
      case "bump":
        tone("triangle", 110, 54, 0, 0.2, 0.031);
        noise(0, 0.27, 380, 0.026);
        break;
      case "brake":
        noise(0, 0.36, 750, 0.02);
        tone("sine", 180, 72, 0, 0.23, 8e-3);
        break;
      case "siren":
        tone("sine", 520, 720, 0, 0.26, 0.017);
        tone("sine", 720, 520, 0.26, 0.27, 0.017);
        break;
      case "horn":
        tone("triangle", 410, 410, 0, 0.17, 0.011);
        tone("sine", 550, 550, 0, 0.17, 8e-3);
        break;
      case "pickup":
        tone("sine", 620, 870, 0, 0.12, 0.021);
        tone("sine", 910, 960, 0.11, 0.14, 0.012);
        break;
      case "repair":
        noise(0, 0.15, 2e3, 0.012);
        tone("triangle", 360, 520, 0.1, 0.13, 0.015);
        tone("sine", 780, 850, 0.24, 0.17, 0.016);
        break;
      case "success":
        tone("sine", 392, 440, 0, 0.16, 0.022);
        tone("sine", 523, 587, 0.12, 0.16, 0.02);
        tone("sine", 698, 750, 0.25, 0.24, 0.019);
        break;
      case "gate":
        tone("sine", 245, 245, 0, 0.18, 0.017);
        tone("sine", 310, 310, 0.27, 0.15, 0.014);
        break;
      case "jump":
        noise(0, 0.13, 600, 8e-3);
        tone("sine", 240, 490, 0, 0.19, 0.018);
        break;
      default:
        tone("sine", 520, 665, 0, 0.13, 0.018);
        tone("sine", 690, 790, 0.11, 0.15, 0.012);
    }
  } catch {
  }
}
function engineSound() {
  if (!audio || !ctx) {
    if (engine && ctx) try {
      engine.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    } catch {
    }
    return;
  }
  try {
    if (!engine) {
      let osc = ctx.createOscillator(), rumble = ctx.createOscillator(), mix = ctx.createGain(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
      osc.type = "triangle";
      rumble.type = "sine";
      mix.gain.value = 0.45;
      filter.type = "lowpass";
      filter.frequency.value = 170;
      gain.gain.value = 0;
      osc.connect(filter);
      rumble.connect(mix);
      mix.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      rumble.start();
      engine = { osc, rumble, gain, filter };
    }
    let active = S.mode === "play" && !S.actionOpen, load = clamp(Math.abs(S.targetSpeed - S.speed) / 70, 0, 1), base = 39 + S.speed * 0.54;
    engine.osc.frequency.setTargetAtTime(base + load * 8, ctx.currentTime, 0.09);
    engine.rumble.frequency.setTargetAtTime(base * 0.52, ctx.currentTime, 0.11);
    engine.filter.frequency.setTargetAtTime(110 + S.speed * 2.15 + load * 75, ctx.currentTime, 0.12);
    engine.gain.gain.setTargetAtTime(active ? 2e-3 + S.speed * 75e-6 + load * 2e-3 : 0, ctx.currentTime, 0.15);
  } catch {
  }
}
function clearTip() {
  tipTime = 0;
  tipLevel = 0;
  let b = $("banner");
  if (b) {
    b.classList.remove("show");
    b.textContent = "";
  }
}
function tip(txt, seconds = 2, priority = 1) {
  if (tipTime > 0 && priority < tipLevel) return;
  $("banner").textContent = txt;
  $("banner").classList.add("show");
  tipTime = seconds;
  tipLevel = priority;
}
function modeName() {
  var _a2;
  return S.free ? "\u0421\u0432\u043E\u0431\u043E\u0434\u043D\u044B\u0439 \u043F\u0430\u0442\u0440\u0443\u043B\u044C" : ((_a2 = service[S.role]) == null ? void 0 : _a2.title) || "\u041C\u0438\u0448\u0438\u043D\u0430 \u043F\u043E\u0433\u043E\u043D\u044F";
}
function makeTraffic(track) {
  let list = [], z = 12;
  const fleet = [["vinish_sedan", 2.17, 58], ["traffic_green", 1.87, 65], ["traffic_van", 2.03, 49], ["traffic_pickup", 2.05, 60], ["traffic_orange", 1.84, 57], ["vinish_suv", 2.35, 72], ["vinish_retro", 1.93, 46], ["traffic_bus", 2.45, 39], ["blue", 1.89, 63], ["yellow", 1.82, 58]];
  for (let i = 0; i < (track === 1 || track === 7 ? 16 : 13); i++) {
    z += 14 + i * 17 % 20;
    let [sprite, width, cruise] = fleet[mod(i * 7 + track * 2, fleet.length)];
    if (sprite === "traffic_bus" && track !== 1 && track !== 7) {
      sprite = "traffic_silver";
      width = 1.8;
      cruise = 54;
    }
    let lane = sprite === "traffic_bus" || sprite === "traffic_van" ? 1 : mod(i * 7 + track, 3) - 1;
    list.push({ z, x: lane * LANE, lane, goalLane: lane, speed: cruise, cruise, sprite, width, signal: 0, braking: false, lateralVel: 0, yieldUntil: 0, prevX: lane * LANE });
  }
  return list;
}
function makeObstacles(track, start2 = 0, end = tracks[track].distance + 180, role = chosenRole, simple = controlMode === "simple") {
  let out = [], i = 0;
  const sequence = role === 1 ? ["star", "repair", "oil", "star", "repair", "nitro", "star", "ramp", "star"] : role === 2 ? ["star", "repair", "ramp", "star", "nitro", "oil", "star", "repair", "boost"] : ["star", "ramp", "nitro", "oil", "repair", "star", "ramp", "nitro", "star", "oil", "repair", "boost", "ramp", "nitro"];
  let z = start2 + (start2 === 0 ? 75 : 46);
  for (; z < end; z += 34 + (i * 19 + track * 7) % 29) {
    let gate = tracks[track].gate, tun = tracks[track].tunnel, kind = sequence[i % sequence.length], lane = mod(i * 7 + Math.floor(i / 4) + track, 3) - 1;
    if (i === 0) {
      lane = 0;
      kind = "star";
    }
    if (i === 1 && kind === "ramp") lane = track % 2 ? 1 : -1;
    i++;
    if (gate && Math.abs(z - gate.z) < 35 || tun && z > tun[0] - 14 && z < tun[1] + 13) continue;
    let patientAt = role === 1 ? Math.round(tracks[track].distance * 0.55) : -999;
    if (Math.abs(z - patientAt) < 40 || Math.abs(z - tracks[track].distance) < 48) continue;
    if (role === 1 && z > patientAt && kind === "ramp") kind = "star";
    out.push({ z, x: lane * LANE, kind, used: false });
    if (kind === "ramp") out.push({ z: z + 10, x: lane * LANE, kind: "star", used: false });
  }
  return out.sort((a, b) => a.z - b.z);
}
function destinationZ() {
  return S.stage === "patient" ? Math.round(tracks[S.track].distance * 0.55) : tracks[S.track].distance;
}
function canTurn(turn) {
  let dir = mod(S.cell.dir + turn, 4), d = [[0, -1], [1, 0], [0, 1], [-1, 0]][dir];
  return S.cell.x + d[0] >= 0 && S.cell.x + d[0] < 5 && S.cell.y + d[1] >= 0 && S.cell.y + d[1] < 5;
}
function state(role = chosenRole, track = chosenTrack, free = false, mode = "menu") {
  let e = free ? null : tracks[track].gate;
  S = { mode, role, track, free, pos: 0, speed: 0, targetSpeed: 0, controls: controlMode === "advanced" ? "advanced" : "simple", liveControls: false, hasDriven: false, pedalHeld: false, pedalPointer: null, pedalTapUntil: 0, lane: 0, x: 0, camX: 0, steerVel: 0, braking: false, clock: 0, damage: 0, damageSide: 1, nitro: 0, nitroTime: 0, nitroCollected: 0, repairs: 0, jumpOver: 0, jumpSerial: 0, points: 0, branch: 0, branchVisual: 0, turnFade: 0, cell: { x: 2, y: 2, dir: 0 }, visitedCells: [12], streetEnd: 170, turnOpen: false, choice: 0, turnAllowed: canTurn, turns: 0, vehicle: chosenCar || service[role].sprite, color: chosenColor, wheels: chosenWheels, jump: 0, jumpTime: 0, jumpDuration: 1.13, jumpPower: 2.55, boost: 0, slip: 0, hitUntil: 0, props: World.makeProps(track, role, free), traffic: makeTraffic(track), obstacles: makeObstacles(track, 0, tracks[track].distance + 180, role, controlMode === "simple"), particles: [], suspect: null, gate: e ? { ...e, wait: 0, duration: e.type === "bridge" ? 5 : 4, done: false } : null, stage: role === 1 ? "patient" : role === 2 ? "fire" : "chase", destinationZ: role === 1 ? Math.round(tracks[track].distance * 0.55) : tracks[track].distance, water: 0, waterHeld: false, actionOpen: false, actionKind: null, patient: false, patientHealth: 100, stressUntil: 0, tutorial: null, tutorialStep: null, feedback: null, sirenOn: true, nextSiren: 3.5, parking: false, parkingX: ROAD + 1.6, parkingStage: null, parkingHint: false, arrivalArmed: false, finishDelay: 0, captureClock: 0, elapsed: 0, spawned: 0, chapter: null, caught: false, captureCount: 0, escortNotified: false, go: mode === "play" ? 1.1 : 0, sirenUntil: 0, yielded: 0, brakeEvents: 0, laneChanges: 0, collisions: 0, jumpCandidates: [], jumpStartZ: 0, jumpFailed: false, pendingTurn: null, gatePassed: false, manualStop: false };
  if (role === 0) {
    S.suspect = { z: 73, x: -LANE, lane: -1, goalLane: -1, speed: controlMode === "simple" ? 28 : 51, cruise: controlMode === "simple" ? 34 : 76, sprite: "vinish_hatch", width: 2.1, target: true, signal: 0, braking: false, lateralVel: 0, lastChange: 0, yieldUntil: 0 };
  }
  return S;
}
state();
function refreshMenu() {
  var _a2;
  if (!$("roles")) return;
  $("roles").innerHTML = service.map((r, i) => '<button class="choice service-card ' + (chosenRole === i ? "selected" : "") + '" data-role="' + i + '"><img src="assets/' + (chosenRole === i ? chosenCar : r.sprite) + '.png" alt=""><b>' + r.label + "</b><small>" + r.base + "</small></button>").join("");
  $("tracks").innerHTML = tracks.map((t, i) => '<button class="choice route-card ' + (chosenTrack === i ? "selected" : "") + '" data-track="' + i + '" style="--scene:url(assets/pano' + i + '.png)"><b>' + t.title + "</b><small>" + trackDesc[i] + "</small></button>").join("");
  const options = chosenRole === 0 ? [["police_c", "\u0413\u0435\u043B\u0438\u043A"], ["china", "\u041A\u0438\u0442\u0430\u0439"], ["usa", "\u0421\u0428\u0410"], ["toyota", "Toyota"], ["pursuit", "\u041A\u0443\u043F\u0435 \u0414\u041F\u0421"], ["vinish_police", "\u041F\u0430\u0442\u0440\u0443\u043B\u044C\u043D\u044B\u0439 SUV"]] : chosenRole === 1 ? [[service[chosenRole].sprite, "\u0421\u043A\u043E\u0440\u0430\u044F"], ["vinish_ambulance", "\u0420\u0435\u0430\u043D\u0438\u043C\u0430\u0446\u0438\u044F"]] : [[service[chosenRole].sprite, "\u041F\u043E\u0436\u0430\u0440\u043D\u0430\u044F"], ["vinish_fire", "\u041F\u043E\u0436\u0430\u0440\u043D\u0430\u044F (\u043D\u043E\u0432\u0430\u044F)"]];
  $("variants").innerHTML = options.map(([id, n]) => '<button data-variant="' + id + '" class="car-variant ' + (chosenCar === id ? "selected" : "") + '"><img src="assets/' + id + '.png" alt="">' + n + "</button>").join("");
  let cols = [["white", "#e9edf0", 0], ["#62c6a9", "#62c6a9", 1], ["#63a9ed", "#63a9ed", 2], ["#e0ad54", "#e0ad54", 3]];
  $("colors").innerHTML = cols.map(([v, k, req]) => '<button class="swatch ' + (v === chosenColor ? "selected" : "") + '" style="background:' + k + '" data-color="' + v + '" aria-label="\u0426\u0432\u0435\u0442 ' + v + '" title="' + (req > progress.stars ? "\u041D\u0443\u0436\u043D\u043E \u0437\u0432\u0451\u0437\u0434: " + req : "\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u0446\u0432\u0435\u0442") + '">' + (req > progress.stars ? "\u{1F512}" : "") + "</button>").join("");
  $("wheels").innerHTML = '<button data-wheel="classic" class="' + (chosenWheels === "classic" ? "selected" : "") + '">\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442</button><button data-wheel="sport" class="' + (chosenWheels === "sport" ? "selected" : "") + '">\u0421\u043F\u043E\u0440\u0442 ' + (progress.stars < 3 ? "\u26053" : "") + "</button>";
  $("bank").textContent = "\u2605 " + progress.stars;
  $("base").textContent = service[chosenRole].base;
  $("sound").textContent = audio ? "\u0417\u0432\u0443\u043A: \u0432\u043A\u043B" : "\u0417\u0432\u0443\u043A: \u0432\u044B\u043A\u043B";
  refreshStickerBook();
  for (let [id, m] of [["modeSimple", "simple"], ["modeAdvanced", "advanced"]]) {
    let e = $(id);
    if (e) {
      e.classList.toggle("selected", controlMode === m);
      (_a2 = e.setAttribute) == null ? void 0 : _a2.call(e, "aria-pressed", String(controlMode === m));
    }
  }
  let b = $("free");
  if (b) b.textContent = "\u0421\u0432\u043E\u0431\u043E\u0434\u043D\u044B\u0439 \u043F\u0430\u0442\u0440\u0443\u043B\u044C \u043F\u043E \u0433\u043E\u0440\u043E\u0434\u0443";
}
const menuOriginal = $("menu").innerHTML;
function restoreMenu() {
  if (!$("roles")) {
    $("menu").innerHTML = menuOriginal;
    bindMenu();
  }
  refreshMenu();
}
function chooseRole(r) {
  savePreferences();
  chosenRole = r;
  restoreGarage(r);
  savePreferences();
  state();
  refreshMenu();
  world.draw(S);
}
function chooseTrack(t) {
  chosenTrack = t;
  savePreferences();
  state();
  refreshMenu();
  world.draw(S);
}
function bindMenu() {
  $("roles").onclick = (e) => {
    let b = e.target.closest("[data-role]");
    if (b) chooseRole(+b.dataset.role);
  };
  $("tracks").onclick = (e) => {
    let b = e.target.closest("[data-track]");
    if (b) chooseTrack(+b.dataset.track);
  };
  $("variants").onclick = (e) => {
    let b = e.target.closest("[data-variant]");
    if (b && garageOptions[chosenRole].includes(b.dataset.variant)) {
      chosenCar = b.dataset.variant;
      if (chosenCar === "pursuit") {
        chosenColor = "white";
        S.color = "white";
      }
      S.vehicle = chosenCar;
      savePreferences();
      refreshMenu();
      world.draw(S);
    }
  };
  $("colors").onclick = (e) => {
    let b = e.target.closest("[data-color]");
    if (!b) return;
    let v = b.dataset.color, need = ["white", "#62c6a9", "#63a9ed", "#e0ad54"].indexOf(v);
    if (progress.stars < need) {
      tip("\u0417\u0430\u0440\u0430\u0431\u043E\u0442\u0430\u0439 " + need + " \u2605, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0446\u0432\u0435\u0442");
      return;
    }
    if (chosenCar === "pursuit" && v !== "white") {
      tip("\u0423 \u0414\u041F\u0421 \u0431\u0435\u043B\u0430\u044F \u0441\u043B\u0443\u0436\u0435\u0431\u043D\u0430\u044F \u0440\u0430\u0441\u0446\u0432\u0435\u0442\u043A\u0430");
      return;
    }
    chosenColor = v;
    S.color = v;
    savePreferences();
    refreshMenu();
    world.draw(S);
  };
  $("wheels").onclick = (e) => {
    let b = e.target.closest("[data-wheel]");
    if (!b) return;
    if (b.dataset.wheel === "sport" && progress.stars < 3) {
      tip("\u041D\u0443\u0436\u043D\u043E 3 \u2605 \u0434\u043B\u044F \u043D\u043E\u0432\u044B\u0445 \u0434\u0438\u0441\u043A\u043E\u0432");
      return;
    }
    chosenWheels = b.dataset.wheel;
    S.wheels = chosenWheels;
    savePreferences();
    refreshMenu();
    world.draw(S);
  };
  $("start").onclick = () => start(false);
  $("free").onclick = () => {
    savePreferences();
    chosenRole = 0;
    restoreGarage(0);
    chosenTrack = 1;
    start(true);
  };
  $("sound").onclick = () => {
    audio = !audio;
    savePreferences();
    refreshMenu();
    if (audio) blip("reward");
  };
  if ($("modeSimple")) $("modeSimple").onclick = () => setControlMode("simple");
  if ($("modeAdvanced")) $("modeAdvanced").onclick = () => setControlMode("advanced");
}
function setScreen(play) {
  var _a2;
  (_a2 = document.body) == null ? void 0 : _a2.classList.toggle("driving", play);
}
function start(free = false, interactive = true) {
  var _a2;
  setScreen(true);
  if (document.body) document.body.classList.remove("rally-mode");
  state(chosenRole, chosenTrack, free, "play");
  S.speed = 0;
  S.liveControls = interactive;
  S.hasDriven = !interactive;
  S.targetSpeed = interactive ? 0 : S.controls === "simple" ? 43 : 48;
  S.go = 1.1;
  S.manualStop = false;
  clearTip();
  if ($("watchGate")) $("watchGate").hidden = true;
  (_a2 = document.body) == null ? void 0 : _a2.classList.toggle("simple-mode", S.controls === "simple");
  $("overlay").hidden = true;
  $("action").classList.remove("show");
  $("turns").classList.remove("show");
  $("map").classList.toggle("show", free);
  $("pause").textContent = "\u041F\u0430\u0443\u0437\u0430";
  $("mission").textContent = modeName();
  $("objective").textContent = free ? "\u0412\u044B\u0431\u0438\u0440\u0430\u0439 \u0443\u043B\u0438\u0446\u044B \u0438 \u0438\u0449\u0438 \u043A\u0440\u0430\u0441\u043D\u0443\u044E \u043C\u0430\u0448\u0438\u043D\u0443" : service[S.role].start;
  if (interactive && S.controls === "simple" && !progress.settings.tutorialDone) {
    S.tutorial = { step: 0 };
    S.targetSpeed = 0;
    S.suspect && (S.suspect.speed = 0);
    tutorialPrompt();
  } else {
    tip(interactive ? "\u0414\u0435\u0440\u0436\u0438 \u0433\u0430\u0437! \u0421\u0432\u0430\u0439\u043F \u0432\u0432\u0435\u0440\u0445 \u2014 \u043F\u0440\u044B\u0436\u043E\u043A, \u0432\u043D\u0438\u0437 \u2014 \u0442\u043E\u0440\u043C\u043E\u0437." : "\u0412\u042B\u0415\u0417\u0416\u0410\u0415\u041C", 3, 2);
    blip("siren");
  }
}
function tutorialPrompt() {
  var _a2;
  if (!S.tutorial) return;
  let step = S.tutorial.step;
  S.tutorialStep = ["gas", "steer", "brake", "resume"][step];
  for (let k of ["gas", "steer", "brake", "resume"]) (_a2 = document.body) == null ? void 0 : _a2.classList.toggle("tutorial-" + k, k === S.tutorialStep || k === "gas" && S.tutorialStep === "resume");
  let text = ["1/4 \xB7 \u041D\u0430\u0436\u043C\u0438 \u0438 \u0434\u0435\u0440\u0436\u0438 \u0413\u0410\u0417", "\u2713 1/4 \xB7 2/4 \u2B05 \u27A1 \u0421\u0432\u0430\u0439\u043F \u0432\u0431\u043E\u043A", "\u2713 2/4 \xB7 3/4 \u2B07 \u0421\u0432\u0430\u0439\u043F \u0432\u043D\u0438\u0437 \u2014 \u0442\u043E\u0440\u043C\u043E\u0437", "\u2713 3/4 \xB7 4/4 \u25B6 \u0421\u043D\u043E\u0432\u0430 \u0434\u0435\u0440\u0436\u0438 \u0413\u0410\u0417"][step];
  tip(text, 1e8, 5);
  $("objective").textContent = text;
  actionLabel("\u041F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u043E\u0431\u0443\u0447\u0435\u043D\u0438\u0435");
}
function finishTutorial() {
  var _a2;
  if (!S.tutorial) return;
  S.tutorial = null;
  S.tutorialStep = null;
  for (let k of ["gas", "steer", "brake", "resume"]) (_a2 = document.body) == null ? void 0 : _a2.classList.remove("tutorial-" + k);
  S.feedback = { icon: "\u2713", until: S.clock + 1.6 };
  progress.settings.tutorialDone = true;
  savePreferences();
  clearTip();
  $("action").classList.remove("show");
  S.manualStop = false;
  S.targetSpeed = S.liveControls ? S.pedalHeld ? 12 : 0 : 43;
  S.boost = 0;
  S.nitroTime = 0;
  if (S.suspect) S.suspect.speed = 28;
  $("objective").textContent = S.free ? "\u0412\u044B\u0431\u0438\u0440\u0430\u0439 \u0443\u043B\u0438\u0446\u044B \u0438 \u0438\u0449\u0438 \u043A\u0440\u0430\u0441\u043D\u0443\u044E \u043C\u0430\u0448\u0438\u043D\u0443" : service[S.role].start;
  tip("\u2713 \u2713 \u2713 \u041E\u0442\u043B\u0438\u0447\u043D\u043E! \u0421\u0432\u0430\u0439\u043F \u0432\u0432\u0435\u0440\u0445 \u2014 \u043F\u0440\u044B\u0436\u043E\u043A.", 2.6, 4);
  blip("success");
}
function tutorialTick(dt) {
  let before = S.x;
  S.x = lerp(S.x, S.lane * LANE, clamp(dt * 3.1, 0, 1));
  S.steerVel = lerp(S.steerVel, (S.x - before) / Math.max(dt, 1e-3), clamp(dt * 6, 0, 1));
  S.camX = lerp(S.camX, S.x * 0.42, clamp(dt * 3, 0, 1));
  if (S.pedalHeld && !S.manualStop) S.targetSpeed = Math.min(24, S.targetSpeed + dt * 35);
  else S.targetSpeed = Math.max(0, S.targetSpeed - dt * 20);
  S.speed = lerp(S.speed, S.pos >= 11 ? 0 : S.targetSpeed, clamp(dt * 2.3, 0, 1));
  S.pos = Math.min(11, S.pos + S.speed * dt / 3.6 * 1.62);
  S.braking = S.manualStop;
}
function patientStress(amount, text = "\u041F\u043B\u0430\u0432\u043D\u0435\u0435! \u041F\u0430\u0446\u0438\u0435\u043D\u0442\u0443 \u043D\u0443\u0436\u043D\u0430 \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u0430\u044F \u0435\u0437\u0434\u0430.") {
  if (!S.patient || S.clock < (S.stressUntil || 0)) return;
  S.stressUntil = S.clock + 2;
  S.patientHealth = Math.max(40, S.patientHealth - amount);
  tip(text, 1.8, 2);
}
function pauseGame() {
  if (S.mode === "pause") {
    resumeGame();
    return;
  }
  if (S.mode !== "play") return;
  S.mode = "pause";
  S.waterHeld = false;
  mouse = null;
  controlHold = null;
  releasePedal();
  accumulator = 0;
  $("overlay").hidden = false;
  $("menu").innerHTML = '<div class="bigtext"><h1>\u041F\u0430\u0443\u0437\u0430</h1><p>\u041C\u0430\u0448\u0438\u043D\u0430 \u0436\u0434\u0451\u0442 \u0442\u0435\u0431\u044F.</p><button class="start" id="resume">\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C</button><button class="small" id="leave" style="margin-top:12px">\u0412 \u0433\u0430\u0440\u0430\u0436</button></div>';
  $("resume").onclick = resumeGame;
  $("leave").onclick = showGarage;
}
function resumeGame() {
  if (S.mode !== "pause" || document.hidden) return;
  S.mode = "play";
  last = 0;
  accumulator = 0;
  S.waterHeld = false;
  $("overlay").hidden = true;
  if (audio) {
    try {
      ctx == null ? void 0 : ctx.resume();
    } catch {
    }
  }
}
function pauseForBackground() {
  if (S.mode === "play") pauseGame();
  accumulator = 0;
  mouse = null;
  controlHold = null;
  releasePedal();
  S.waterHeld = false;
  if (engine && ctx) try {
    engine.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
  } catch {
  }
}
function showGarage() {
  var _a2;
  if ($("watchGate")) $("watchGate").hidden = true;
  clearTip();
  for (let k of ["gas", "steer", "brake", "resume"]) (_a2 = document.body) == null ? void 0 : _a2.classList.remove("tutorial-" + k);
  releasePedal();
  setScreen(false);
  if (document.body) document.body.classList.remove("rally-mode");
  S.mode = "menu";
  S.actionOpen = false;
  S.waterHeld = false;
  $("overlay").hidden = false;
  $("action").classList.remove("show");
  $("turns").classList.remove("show");
  $("map").classList.remove("show");
  state();
  restoreMenu();
  $("mission").textContent = "\u0413\u0430\u0440\u0430\u0436";
  $("objective").textContent = "\u0412\u044B\u0431\u0435\u0440\u0438 \u0441\u043B\u0443\u0436\u0431\u0443 \u0438 \u043C\u0430\u0440\u0448\u0440\u0443\u0442";
  $("speed").textContent = "0 \u043A\u043C/\u0447";
  $("progress").style.width = "0%";
  world.draw(S);
}
function steer(d) {
  if (S.mode !== "play" || S.actionOpen || S.parking) return;
  S.lane = clampLane(S.lane + d);
  if (S.tutorial && S.tutorial.step === 1) {
    S.tutorial.step = 2;
    S.feedback = { icon: "\u2713", until: S.clock + 1.6 };
    tutorialPrompt();
    blip("pickup");
  }
}
function releasePedal(id) {
  if (id !== void 0 && S.pedalPointer !== null && id !== S.pedalPointer) return;
  S.pedalHeld = false;
  S.pedalPointer = null;
  let el = $("gas");
  if (el) el.classList.remove("held");
}
function holdPedal(id = null) {
  if (S.mode !== "play" || S.actionOpen) return;
  if (S.pedalHeld && S.pedalPointer !== id) return;
  S.pedalHeld = true;
  S.hasDriven = true;
  S.pedalPointer = id;
  S.manualStop = false;
  S.targetSpeed = Math.max(8, S.targetSpeed);
  let el = $("gas");
  if (el) el.classList.add("held");
  if (S.tutorial) {
    if (S.tutorial.step === 0) {
      S.tutorial.step = 1;
      S.feedback = { icon: "\u2713", until: S.clock + 1.6 };
      tutorialPrompt();
      blip("pickup");
    } else if (S.tutorial.step === 3) finishTutorial();
  }
}
function hardBrake() {
  if (S.mode !== "play" || S.actionOpen) return;
  if (S.rally) S.rallyBrakeUntil = S.clock + 1.15;
  releasePedal();
  controlHold = null;
  S.manualStop = true;
  S.targetSpeed = 0;
  S.boost = 0;
  S.nitroTime = 0;
  if (S.speed > 32) blip("brake");
  if (S.tutorial && S.tutorial.step === 2) {
    S.tutorial.step = 3;
    S.feedback = { icon: "\u2713", until: S.clock + 1.6 };
    tutorialPrompt();
    blip("pickup");
  }
}
function gas(d) {
  if (S.mode !== "play" || S.actionOpen) return;
  if (S.liveControls) {
    if (d < 0) hardBrake();
    else {
      holdPedal();
      S.pedalTapUntil = S.clock + 0.4;
    }
    return;
  }
  if (d < 0) {
    if (S.speed > 32) blip("brake");
    S.nitroTime = 0;
    S.boost = 0;
    if (S.controls === "simple") {
      if (S.manualStop) {
        S.manualStop = false;
        S.targetSpeed = S.patient ? 48 : 43;
      } else {
        S.manualStop = true;
        S.targetSpeed = 0;
      }
    } else {
      S.manualStop = true;
      S.targetSpeed = Math.max(0, S.targetSpeed - 29);
      if (S.targetSpeed < 13) S.targetSpeed = 0;
    }
  } else {
    S.manualStop = false;
    S.targetSpeed = clamp(S.targetSpeed + 22, 0, S.controls === "simple" ? 92 : 168);
  }
}
function launchJump(ramp = false) {
  if (S.mode !== "play" || S.actionOpen || S.jumpTime > 0 || S.speed < 24 || S.parking || S.manualStop || S.tutorial) return false;
  if (S.patient) {
    tip("\u0421 \u043F\u0430\u0446\u0438\u0435\u043D\u0442\u043E\u043C \u043B\u0443\u0447\u0448\u0435 \u0435\u0445\u0430\u0442\u044C \u043F\u043B\u0430\u0432\u043D\u043E", 1.8, 2);
    return false;
  }
  if (S.gate && !S.gate.done && Math.abs(S.gate.z - S.pos) < 43) {
    tip("\u0423 \u043F\u0435\u0440\u0435\u0445\u043E\u0434\u0430 \u043F\u0440\u044B\u0433\u0430\u0435\u043C \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u043E\u0441\u043B\u0435 \u0437\u0435\u043B\u0451\u043D\u043E\u0433\u043E", 1.5, 2);
    return false;
  }
  S.jumpDuration = ramp ? 1.32 : 1.13;
  S.jumpPower = ramp ? 3.05 : 2.55;
  S.jumpTime = S.jumpDuration;
  S.jumpSerial++;
  S.jumpCandidates = [];
  S.jumpFailed = false;
  S.jumpStartZ = S.pos;
  blip("jump");
  tip(ramp ? "\u0422\u0440\u0430\u043C\u043F\u043B\u0438\u043D!" : "\u041F\u0440\u044B\u0436\u043E\u043A!", 0.7);
  return true;
}
function jump() {
  launchJump(false);
}
function watchGate() {
  if (S.mode !== "play" || !S.gate || S.gate.done || S.gate.wait <= 0 || Math.abs(S.gate.z - S.pos) > 105) return;
  releasePedal();
  controlHold = null;
  S.manualStop = true;
  S.targetSpeed = 0;
  S.boost = 0;
  S.nitroTime = 0;
  tip(S.gate.type === "bridge" ? "\u041A\u0440\u0430\u0441\u043D\u044B\u0439! \u0421\u043C\u043E\u0442\u0440\u0438\u043C, \u043A\u0430\u043A \u043F\u0440\u043E\u0445\u043E\u0434\u0438\u0442 \u0431\u0430\u0440\u0436\u0430" : "\u041A\u0440\u0430\u0441\u043D\u044B\u0439! \u0421\u043C\u043E\u0442\u0440\u0438\u043C, \u043A\u0430\u043A \u0435\u0434\u0435\u0442 \u043F\u043E\u0435\u0437\u0434", Math.max(1, S.gate.wait), 4);
  blip("gate");
}
function toggleSiren() {
  var _a2, _b2, _c;
  if (S.mode !== "play" || S.rally) return;
  S.sirenOn = !S.sirenOn;
  S.nextSiren = S.clock + 4;
  let b = $("siren");
  if (b) {
    b.classList.toggle("active", S.sirenOn);
    (_a2 = b.setAttribute) == null ? void 0 : _a2.call(b, "aria-pressed", String(S.sirenOn));
    let name = (_b2 = b.querySelector) == null ? void 0 : _b2.call(b, "small");
    if (name) name.textContent = S.sirenOn ? "\u041C\u0418\u0413\u0410\u041B\u041A\u0410 \u0412\u041A\u041B" : "\u041C\u0418\u0413\u0410\u041B\u041A\u0410";
    (_c = b.setAttribute) == null ? void 0 : _c.call(b, "title", S.sirenOn ? "\u0412\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u043C\u0438\u0433\u0430\u043B\u043A\u0443" : "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u043C\u0438\u0433\u0430\u043B\u043A\u0443");
  }
  if (S.sirenOn) {
    S.feedback = { icon: "\u{1F6A8}", until: S.clock + 1.4 };
    blip("siren");
  } else tip("\u041C\u0438\u0433\u0430\u043B\u043A\u0430 \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u0430", 1);
}
function nitro() {
  if (S.mode !== "play" || S.rally && S.go>0 || S.actionOpen || S.nitro < 1 || S.nitroTime > 0 || S.parking || S.manualStop || S.tutorial) return;
  if (S.patient || S.gate && !S.gate.done && Math.abs(S.gate.z - S.pos) < 65) {
    tip("\u0417\u0434\u0435\u0441\u044C \u0432\u0430\u0436\u043D\u0435\u0435 \u0435\u0445\u0430\u0442\u044C \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u043E", 1.6, 2);
    return;
  }
  S.nitro--;
  S.nitroTime = 3.25;
  S.speed = Math.min(S.controls === "simple" ? 100 : 210, S.speed + 23);
  tip("\u041D\u0418\u0422\u0420\u041E! \u0423\u0441\u043A\u043E\u0440\u0435\u043D\u0438\u0435", 1.4);
  blip("siren");
}
function dimensions(sprite) {
  var _a2, _b2, _c;
  const width = { vinish_fire: 2.5, vinish_ambulance: 2.25 }[sprite] || ((_c = (_b2 = (_a2 = window.VehicleFrames) == null ? void 0 : _a2[sprite]) == null ? void 0 : _b2.rear0) == null ? void 0 : _c.width) || (/bus|fire/.test(sprite) ? 2.45 : /van|ambulance/.test(sprite) ? 2.12 : /police|toyota|china|usa/.test(sprite) ? 1.98 : 1.85);
  return { width, length: /bus/.test(sprite) ? 9.2 : /fire/.test(sprite) ? 7.4 : /ambulance|van/.test(sprite) ? 5.8 : /pickup/.test(sprite) ? 5.1 : 4.65, height: /bus|fire/.test(sprite) ? 2.65 : /van|ambulance/.test(sprite) ? 2.18 : 1.48 };
}
function clearance(a) {
  return dimensions(a.sprite).height + 0.12;
}
function lateralReach(a, b = dimensions(S.vehicle)) {
  return (b.width + (a.width || dimensions(a.sprite).width)) * 0.45;
}
function longitudinalReach(a, b = dimensions(S.vehicle)) {
  return (b.length + (a.length || dimensions(a.sprite).length)) * 0.47;
}
function sweptContact(x0, z0, x1, z1, width, length) {
  let lo = 0, hi = 1;
  for (let [p, d, b] of [[x0, x1 - x0, width], [z0, z1 - z0, length]]) {
    if (Math.abs(d) < 1e-8) {
      if (Math.abs(p) > b) return false;
      continue;
    }
    let a = (-b - p) / d, c = (b - p) / d;
    lo = Math.max(lo, Math.min(a, c));
    hi = Math.min(hi, Math.max(a, c));
    if (lo > hi) return false;
  }
  return true;
}
function puff(x, z, height, color, size = 0.035) {
  if (S.particles.length > 80) return;
  S.particles.push({ x, z, height, color, size, life: 0.65 + Math.random() * 0.32 });
}
function bump(actor,impactFactor = .68) {
  if (S.clock < S.hitUntil) return;
  S.hitUntil = S.clock + 2;
  S.collisions++;
  if (S.patient) S.patientHealth = Math.max(40, S.patientHealth - 13);
  if (S.jumpTime > 0) S.jumpFailed = true;
  S.damage = Math.min(2, S.damage + 1);
  S.damageSide = actor && Math.abs(actor.x - S.x) > 0.12 ? Math.sign(actor.x - S.x) : S.collisions % 2 ? 1 : -1;
  if (!S.manualStop) S.targetSpeed = Math.max(S.controls === "simple" ? 32 : 24, S.targetSpeed - 18);
  S.speed *= impactFactor;
  tip(S.patient ? "\u041E\u0441\u0442\u043E\u0440\u043E\u0436\u043D\u043E! \u041F\u0430\u0446\u0438\u0435\u043D\u0442\u0443 \u043D\u0443\u0436\u043D\u0430 \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u0430\u044F \u0435\u0437\u0434\u0430." : "\u041A\u0443\u0437\u043E\u0432 \u043F\u043E\u0432\u0440\u0435\u0436\u0434\u0451\u043D! \u0418\u0449\u0438 \u0433\u0430\u0435\u0447\u043D\u044B\u0439 \u043A\u043B\u044E\u0447.", 1.8, 3);
  for (let i = 0; i < 14; i++) puff(S.x + (Math.random() - 0.5) * 1.6, S.pos + 0.3, Math.random() * 0.17, "#e7d8ac", 0.04 + Math.random() * 0.035);
  blip("bump");
}
function vehicleContact(actor, oldX, oldZ, dt, isRally = false) {
  let reach = longitudinalReach(actor), width = lateralReach(actor);
  let dx = actor.x - S.x, dz = actor.z - S.pos;
  const px = actor.prevX == null ? actor.x : actor.prevX, pz = actor.prevZ == null ? actor.z : actor.prevZ;
  if (S.jump >= clearance(actor) || !sweptContact(px-oldX,pz-oldZ,dx,dz,width,reach)) return false;
  const newImpact = (actor.contactUntil || 0) <= S.clock && (Math.abs(actor.speed-S.speed)>3 || Math.abs(S.steerVel)>0.6 || Math.abs(actor.lateralVel || 0)>0.6);
  if (newImpact) {
    actor.contactUntil = S.clock + 1.2;
    actor.recoveryUntil = S.clock + 0.9;
    if (isRally) {
      S.speed *= .86;
      S.rallyRecoveryUntil = S.clock + .85;
      actor.speed *= .79;
      S.collisions++;
      S.hitUntil = S.clock + 2;
      for (let i=0;i<5;i++) puff(S.x,S.pos,.15,"#d4c7a6",.05);
      blip("bump");
    } else {
      actor.speed *= .79;
      bump(actor,.86);
    }
    S.braking = actor.braking = true;
  }
  if (Math.abs(dz)<reach+.1 && Math.abs(dx)<width+.08) {
    let dir = Math.abs(dx)>.05 ? Math.sign(dx) : Math.abs(px-oldX)>.05 ? Math.sign(px-oldX) : S.x>0?-1:1;
    let overlap = width+.09-Math.abs(dx), limit=ROAD-0.8;
    let ax=clamp(actor.x+dir*overlap*.62,-limit,limit);
    let playerX=clamp(S.x-dir*overlap*.38,-limit,limit);
    if (Math.abs(ax-playerX) < width+.04) {
      playerX=clamp(ax-dir*(width+.08),-limit,limit);
      ax=clamp(playerX+dir*(width+.08),-limit,limit);
    }
    actor.x=ax; S.x=playerX;
    actor.lateralVel=(actor.x-px)/Math.max(dt,.016);
    S.steerVel=(S.x-oldX)/Math.max(dt,.016);
    if (newImpact) {
      actor.goalLane=clampLane(Math.round(actor.x/LANE));
      S.lane=clampLane(Math.round(S.x/LANE));
      actor.signal=0;
    }
  } else if (Math.abs(dx)<width && (pz-oldZ)*dz<0) {
    // Swept pass through at high closing speed: keep the original fore/aft order.
    if (pz>=oldZ) S.pos=Math.max(oldZ,Math.min(S.pos,actor.z-reach-.08));
    else actor.z=Math.min(actor.z,S.pos-reach-.08);
  }
  return true;
}
function laneClear(a, ln) {
  let x = ln * LANE, own = dimensions(a.sprite);
  return S.traffic.every((b) => b === a || Math.abs(b.x - x) > lateralReach(b, own) + 0.25 || Math.abs(b.z - a.z) > longitudinalReach(b, own) + 5) && !(S.suspect && S.suspect !== a && Math.abs(S.suspect.x - x) < lateralReach(S.suspect, own) + 0.25 && Math.abs(S.suspect.z - a.z) < longitudinalReach(S.suspect, own) + 5) && !(Math.abs(S.x - x) < (own.width + dimensions(S.vehicle).width) * 0.53 && Math.abs(S.pos - a.z) < (own.length + dimensions(S.vehicle).length) / 2 + 5);
}
function updateActor(a, dt) {
  let goal = a.cruise, lead = null;
  if ((a.recoveryUntil||0)>S.clock) goal=Math.min(goal,a.cruise*.72);
  a.prevZ = a.z;
  a.prevX = a.x;
  if (a === S.suspect && S.liveControls && !S.hasDriven) {
    a.speed = 0;
    a.braking = true;
    return;
  }
  let own = dimensions(a.sprite);
  for (let b of S.traffic) {
    let gap2 = b.z - a.z;
    if (gap2 > 0 && gap2 < 22 && Math.abs(b.x - a.x) < lateralReach(b, own) && b !== a && (!lead || b.z < lead.z)) lead = b;
  }
  if (S.suspect && S.suspect !== a && S.suspect.z > a.z && S.suspect.z - a.z < 22 && Math.abs(S.suspect.x - a.x) < lateralReach(S.suspect, own) && (!lead || S.suspect.z < lead.z)) lead = S.suspect;
  if (lead) {
    goal = Math.min(goal, Math.max(14, lead.speed + (lead.z - a.z - 12) * 2.8));
    if (lead.z - a.z < 11 && a.signal === 0) {
      let alt = [a.lane - 1, a.lane + 1].filter((n) => n >= -1 && n <= 1 && laneClear(a, n));
      if (alt.length) {
        a.goalLane = alt[0];
        a.signal = Math.sign(a.goalLane - a.lane);
        S.laneChanges++;
      }
    }
  }
  let gap = a.z - S.pos;
  if (a !== S.suspect && gap > 7 && gap < 36 && a.yieldUntil < S.clock && Math.abs(a.x - S.x) < lateralReach(a) + 0.2) {
    let alt = [a.lane + 1, a.lane - 1].filter((n) => n >= -1 && n <= 1 && laneClear(a, n));
    if (alt.length) {
      a.goalLane = alt[0];
      a.signal = Math.sign(alt[0] - a.lane);
      a.yieldUntil = S.clock + 5;
      S.yielded++;
      if (S.yielded === 1) {
        tip("\u041C\u0430\u0448\u0438\u043D\u044B \u0443\u0441\u0442\u0443\u043F\u0430\u044E\u0442 \u0441\u043F\u0435\u0446\u0442\u0440\u0430\u043D\u0441\u043F\u043E\u0440\u0442\u0443", 1.8);
        blip("horn");
      }
    } else goal = Math.min(goal, 34);
  }
  if (a === S.suspect) {
    if (S.controls === "simple") {
      goal = clamp(35 + Math.sin(S.clock * 0.27) * 3 + (gap < 14 ? 2 : 0), 28, 44);
      if (gap > 85) goal = Math.max(18, Math.min(goal, S.speed - 7));
      if (gap < -7) goal = 48;
    } else {
      goal = clamp(80 + Math.sin(S.clock * 0.21) * 14 + (gap < 25 ? 10 : 0), 58, 118);
      if (gap > 100) goal = Math.max(15, Math.min(goal, S.speed - 20));
      if (gap < 24 && gap > 5) goal = Math.max(goal, 101);
      if (gap < -6) goal = Math.max(goal, 110);
    }
    if (!S.free && S.pos >= tracks[S.track].distance * 0.84 && gap >= -6) {
      let remaining = Math.max(0, tracks[S.track].distance - 25 - a.z);
      goal = Math.min(goal, Math.sqrt(remaining * 8) * 3.6 / 1.62);
      if (remaining < 3) goal = 0;
    }
    if (a.lastChange + (S.controls === "simple" ? 7 : 4.5) < S.clock && gap > 24) {
      let alt = [-1, 0, 1].filter((n) => n !== a.lane && laneClear(a, n));
      if (alt.length) {
        a.goalLane = alt[Math.floor(S.clock) % alt.length];
        a.signal = Math.sign(a.goalLane - a.lane);
        a.lastChange = S.clock;
      }
    }
  }
  let stopLine = S.gate ? S.gate.z - (S.gate.type === "bridge" ? 24 : 19) : 0;
  if (S.gate && !S.gate.done && a.z < stopLine + 1) {
    const distance = stopLine - a.z;
    if (distance < 40) goal = Math.min(goal, Math.max(0, Math.sqrt(Math.max(0, distance) * 5) * 3.6 / 1.62));
  }
  const previous = a.speed;
  a.speed = lerp(a.speed, goal, clamp(dt * (goal < previous ? 2.4 : 0.75), 0, 1));
  a.braking = goal < previous - 4;
  if (a.braking) S.brakeEvents++;
  let old = a.x;
  a.x = lerp(a.x, a.goalLane * LANE, clamp(dt * 1.35, 0, 1));
  a.lateralVel = (a.x - old) / dt;
  if (Math.abs(a.x - a.goalLane * LANE) < 0.1) {
    a.lane = a.goalLane;
    a.signal = 0;
  }
  let next = a.z + a.speed * dt / 3.6 * 1.62;
  if (lead && Math.abs(a.x - lead.x) < lateralReach(lead, own) && next > lead.z - longitudinalReach(lead, own) - 1.4) {
    next = Math.max(a.z, lead.z - longitudinalReach(lead, own) - 1.4);
    a.speed = Math.min(a.speed, lead.speed);
    a.braking = true;
  }
  if (S.gate && !S.gate.done && a.z <= stopLine && next > stopLine) {
    next = stopLine;
    a.speed = 0;
    a.braking = true;
  }
  a.z = next;
  if (a !== S.suspect && a.z < S.pos - 22) {
    let max = Math.max(S.pos + 180, ...S.traffic.filter((b) => b !== a).map((b) => b.z));
    a.z = max + 18 + mod(S.spawned * 19, 25);
    a.lane = mod(S.spawned++, 3) - 1;
    a.goalLane = a.lane;
    a.x = a.lane * LANE;
    a.speed = a.cruise;
    a.yieldUntil = S.clock + 1;
  }
}
function actionLabel(txt) {
  $("action").textContent = txt;
  $("action").classList.add("show");
}
function hideAction() {
  S.actionOpen = false;
  S.actionKind = null;
  S.waterHeld = false;
  $("action").classList.remove("show");
}
function openAction() {
  if (S.actionOpen) return;
  S.actionOpen = true;
  releasePedal();
  S.targetSpeed = 0;
  S.speed = 0;
  S.nitroTime = 0;
  S.boost = 0;
  S.jump = 0;
  S.jumpTime = 0;
  if (S.role === 0 && S.stage === "chase") {
    S.caught = true;
    S.feedback = { icon: "\u2713", until: S.clock + 2 };
    S.captureCount++;
    S.finishDelay = 2.4;
    S.captureClock = S.clock;
    S.actionKind = "arrest";
    if (S.suspect) {
      S.suspect.speed = 0;
      S.suspect.braking = true;
      S.suspect.signal = 0;
      S.suspect.lateralVel = 0;
    }
    actionLabel("\u2713 \u041D\u0410\u0420\u0423\u0428\u0418\u0422\u0415\u041B\u042C \u0417\u0410\u0414\u0415\u0420\u0416\u0410\u041D!");
    tip("\u0423\u0440\u0430! \u041A\u0440\u0430\u0441\u043D\u0430\u044F \u043C\u0430\u0448\u0438\u043D\u0430 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u043B\u0430\u0441\u044C!", 2.4, 4);
    $("objective").textContent = "\u0426\u0435\u043B\u044C \u0437\u0430\u0434\u0435\u0440\u0436\u0430\u043D\u0430";
    blip("success");
    awardSticker("police");
  } else {
    S.parking = true;
    S.parkingStage = "parked";
    S.actionKind = "ready";
    S.finishDelay = 0;
    if (S.role === 1 && S.stage === "patient") {
      actionLabel("\u{1F691} \u0417\u0410\u0411\u0420\u0410\u0422\u042C \u041F\u0410\u0426\u0418\u0415\u041D\u0422\u0410");
      tip("\u041C\u044B \u043D\u0430 \u043C\u0435\u0441\u0442\u0435! \u0417\u0430\u0431\u0435\u0440\u0438 \u043F\u0430\u0446\u0438\u0435\u043D\u0442\u0430.", 3, 3);
    } else if (S.role === 1) {
      actionLabel("\u{1F3E5} \u041F\u0415\u0420\u0415\u0414\u0410\u0422\u042C \u0412\u0420\u0410\u0427\u0410\u041C");
      tip("\u041F\u0430\u0446\u0438\u0435\u043D\u0442 \u0432 \u0431\u043E\u043B\u044C\u043D\u0438\u0446\u0435! \u041F\u0435\u0440\u0435\u0434\u0430\u0439 \u0432\u0440\u0430\u0447\u0430\u043C.", 3, 3);
    } else if (S.role === 2) {
      actionLabel("\u{1F4A7} \u0422\u0423\u0428\u0418\u0422\u042C \u041F\u041E\u0416\u0410\u0420");
      tip(S.controls === "simple" ? "\u041D\u0430\u0436\u043C\u0438 \u043D\u0430 \u0432\u043E\u0434\u0443, \u0447\u0442\u043E\u0431\u044B \u043F\u043E\u0442\u0443\u0448\u0438\u0442\u044C \u043F\u043E\u0436\u0430\u0440!" : "\u0423\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0439 \u043A\u043D\u043E\u043F\u043A\u0443, \u0447\u0442\u043E\u0431\u044B \u043F\u043E\u0434\u0430\u0442\u044C \u0432\u043E\u0434\u0443.", 3, 3);
    } else {
      actionLabel("\u2713 \u0412\u0415\u0420\u041D\u0423\u0422\u042C\u0421\u042F \u041D\u0410 \u0411\u0410\u0417\u0423");
      tip("\u041C\u044B \u0432\u0435\u0440\u043D\u0443\u043B\u0438\u0441\u044C \u0432 \u0443\u0447\u0430\u0441\u0442\u043E\u043A!", 3, 3);
    }
  }
}
function action() {
  if (S.tutorial) {
    finishTutorial();
    return;
  }
  if (!S.actionOpen || S.finishDelay > 0) return;
  if (S.role === 2) {
    if (S.actionKind === "ready" || S.actionKind === "water") {
      S.actionKind = "water";
      S.waterHeld = true;
      actionLabel(waterMeter(S.water));
    }
    return;
  }
  if (S.role === 1 && S.stage === "patient") {
    S.actionKind = "load";
    S.finishDelay = 1.35;
    actionLabel("\u2713 \u041F\u0410\u0426\u0418\u0415\u041D\u0422 \u0421\u0410\u0414\u0418\u0422\u0421\u042F");
    blip("reward");
    return;
  }
  S.actionKind = "deliver";
  S.finishDelay = 1.15;
  actionLabel(S.role === 1 ? "\u2713 \u041F\u041E\u041C\u041E\u0429\u042C \u041E\u041A\u0410\u0417\u0410\u041D\u0410" : "\u2713 \u041C\u0418\u0421\u0421\u0418\u042F \u0412\u042B\u041F\u041E\u041B\u041D\u0415\u041D\u0410");
  S.feedback = { icon: "\u2713", until: S.clock + 1.6 };
  if (S.role === 1 && S.patient && S.stage === "hospital") awardSticker("ambulance");
  blip("reward");
}
function finishArrest() {
  if (S.free) {
    progress.stars++;
    save();
    S.points++;
    hideAction();
    S.caught = false;
    S.finishDelay = 0;
    S.targetSpeed = S.liveControls ? 0 : S.controls === "simple" ? 43 : 70;
    S.manualStop = false;
    S.suspect = { z: S.pos + 95, x: LANE, lane: 1, goalLane: 1, speed: S.controls === "simple" ? 28 : 69, cruise: S.controls === "simple" ? 34 : 76, sprite: "vinish_hatch", width: 2.1, target: true, signal: 0, braking: false, lateralVel: 0, lastChange: S.clock };
    S.escortNotified = false;
    tip("\u041E\u0442\u043B\u0438\u0447\u043D\u043E! \u041D\u043E\u0432\u044B\u0439 \u0432\u044B\u0437\u043E\u0432: \u0438\u0449\u0438 \u043A\u0440\u0430\u0441\u043D\u0443\u044E \u043C\u0430\u0448\u0438\u043D\u0443. +1 \u2605", 3, 3);
    blip("reward");
    return;
  }
  hideAction();
  S.suspect = null;
  S.caught = false;
  S.stage = "return";
  S.destinationZ = Math.max(S.pos + 90, tracks[S.track].distance);
  S.finishDelay = 0;
  S.targetSpeed = S.liveControls ? 0 : S.controls === "simple" ? 56 : 78;
  S.manualStop = false;
  S.arrivalArmed = false;
  S.parking = false;
  S.parkingStage = null;
  S.points += 2;
  $("mission").textContent = "\u041F\u043E\u043B\u0438\u0446\u0438\u044F: \u0432\u043E\u0437\u0432\u0440\u0430\u0449\u0430\u0435\u043C\u0441\u044F";
  $("objective").textContent = "\u0414\u043E\u0432\u0435\u0437\u0438 \u043E\u0442\u0447\u0451\u0442 \u0432 \u0443\u0447\u0430\u0441\u0442\u043E\u043A \u0432\u043F\u0435\u0440\u0435\u0434\u0438";
  tip("\u0423\u0440\u0430, \u043F\u0435\u0440\u0432\u044B\u0439 \u044D\u0442\u0430\u043F! \u0422\u0435\u043F\u0435\u0440\u044C \u0432\u043E\u0437\u0432\u0440\u0430\u0449\u0430\u0439\u0441\u044F \u043D\u0430 \u0431\u0430\u0437\u0443.", 3, 3);
  blip("reward");
}
function finishLoad() {
  hideAction();
  S.patient = true;
  S.patientHealth = 100;
  S.stage = "hospital";
  S.destinationZ = tracks[S.track].distance;
  S.arrivalArmed = false;
  S.parkingHint = false;
  S.parking = false;
  S.parkingStage = "leave";
  S.finishDelay = 0;
  S.targetSpeed = S.liveControls ? 0 : S.controls === "simple" ? 48 : 62;
  S.lane = 1;
  S.manualStop = false;
  tip("\u041F\u0430\u0446\u0438\u0435\u043D\u0442 \u0432 \u043C\u0430\u0448\u0438\u043D\u0435. \u0414\u043E \u0431\u043E\u043B\u044C\u043D\u0438\u0446\u044B \u2014 \u0430\u043A\u043A\u0443\u0440\u0430\u0442\u043D\u043E!", 3, 3);
  $("mission").textContent = "\u0421\u043A\u043E\u0440\u0430\u044F: \u0432 \u0431\u043E\u043B\u044C\u043D\u0438\u0446\u0443";
  $("objective").textContent = "\u0412\u0435\u0437\u0438 \u043F\u0430\u0446\u0438\u0435\u043D\u0442\u0430 \u043F\u043B\u0430\u0432\u043D\u043E. \u041D\u0435 \u043F\u0440\u044B\u0433\u0430\u0439.";
  blip("reward");
}
function finish() {
  if (S.mode !== "play") return;
  if (S.role === 1 && S.patient && S.stage === "hospital") awardSticker("ambulance");
  clearTip();
  setScreen(false);
  S.mode = "result";
  S.speed = 0;
  let checks = S.role === 0 ? [["\u{1F693}", "\u041D\u0430\u0440\u0443\u0448\u0438\u0442\u0435\u043B\u044C \u0437\u0430\u0434\u0435\u0440\u0436\u0430\u043D", S.captureCount > 0], ["\u{1F3E0}", "\u0412\u0435\u0440\u043D\u0443\u043B\u0441\u044F \u043D\u0430 \u0431\u0430\u0437\u0443", S.stage === "return"], ["\u{1F6E1}", "\u0411\u0435\u0440\u0435\u0436\u043D\u043E \u0435\u0445\u0430\u043B", S.collisions <= 2]] : S.role === 1 ? [["\u{1F691}", "\u041F\u0430\u0446\u0438\u0435\u043D\u0442 \u0432 \u0431\u043E\u043B\u044C\u043D\u0438\u0446\u0435", S.patient], ["\u{1F49A}", "\u041F\u0430\u0446\u0438\u0435\u043D\u0442\u0443 \u043A\u043E\u043C\u0444\u043E\u0440\u0442\u043D\u043E", S.patientHealth >= 74], ["\u{1F6E1}", "\u041C\u0430\u043B\u043E \u0441\u0442\u043E\u043B\u043A\u043D\u043E\u0432\u0435\u043D\u0438\u0439", S.collisions <= 2]] : [["\u{1F525}", "\u041F\u043E\u0436\u0430\u0440 \u043F\u043E\u0442\u0443\u0448\u0435\u043D", S.water >= 1], ["\u{1F17F}", "\u0422\u043E\u0447\u043D\u043E \u043F\u0440\u0438\u043F\u0430\u0440\u043A\u043E\u0432\u0430\u043B\u0441\u044F", S.parkingStage === "parked"], ["\u{1F6E1}", "\u0411\u0435\u0440\u0435\u0436\u043D\u043E \u0435\u0445\u0430\u043B", S.collisions <= 2]];
  let stars = clamp(checks.filter((c) => c[2]).length, 1, 3);
  S.earnedStars = stars;
  S.checks = checks;
  progress.stars += stars;
  let key = S.role + "-" + S.track;
  progress.medals[key] = Math.max(progress.medals[key] || 0, stars);
  save();
  hideAction();
  $("turns").classList.remove("show");
  $("map").classList.remove("show");
  $("overlay").hidden = false;
  $("menu").innerHTML = '<div class="bigtext victory"><div class="victory-icon">' + service[S.role].icon + "</div><h1>" + service[S.role].done + '</h1><p class="victory-stars">' + "\u2605".repeat(stars) + "\u2606".repeat(3 - stars) + '</p><div class="mission-checks">' + checks.map((c) => '<div class="mission-check ' + (c[2] ? "pass" : "try") + '"><span>' + c[0] + "</span><b>" + c[1] + "</b><strong>" + (c[2] ? "\u2605" : "\u2606") + "</strong></div>").join("") + "</div><p>+ " + stars + " \u2605 \xB7 \u0412 \u0433\u0430\u0440\u0430\u0436\u0435 " + progress.stars + " \u2605</p><p>\u0411\u043E\u043D\u0443\u0441\u044B: " + S.points + " \xB7 \u041F\u0440\u044B\u0436\u043A\u0438: " + S.jumpOver + " \xB7 \u0420\u0435\u043C\u043E\u043D\u0442\u044B: " + S.repairs + '</p><button class="start" id="again">\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0435 \u0437\u0430\u0434\u0430\u043D\u0438\u0435</button><button class="small" id="repeat" style="margin-top:8px">\u0415\u0449\u0451 \u0440\u0430\u0437</button> <button class="small" id="toGarage" style="margin-top:8px">\u0412 \u0433\u0430\u0440\u0430\u0436</button></div>';
  $("again").onclick = () => {
    chosenTrack = mod(chosenTrack + 1, tracks.length);
    savePreferences();
    restoreMenu();
    start(false);
  };
  $("repeat").onclick = () => {
    restoreMenu();
    start(false);
  };
  $("toGarage").onclick = showGarage;
  blip("success");
}
function failPursuit() {
  if (S.mode !== "play") return;
  clearTip();
  setScreen(false);
  S.mode = "result";
  S.speed = 0;
  S.targetSpeed = 0;
  S.missed = true;
  hideAction();
  $("turns").classList.remove("show");
  $("map").classList.remove("show");
  $("overlay").hidden = false;
  $("menu").innerHTML = '<div class="bigtext victory"><div class="victory-icon">\u{1F693}</div><h1>\u0426\u0435\u043B\u044C \u0443\u0448\u043B\u0430</h1><p>\u041D\u0438\u0447\u0435\u0433\u043E \u0441\u0442\u0440\u0430\u0448\u043D\u043E\u0433\u043E! \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439 \u0435\u0449\u0451 \u0440\u0430\u0437: \u0434\u043E\u0433\u043E\u043D\u044F\u0439 \u043A\u0440\u0430\u0441\u043D\u0443\u044E \u043C\u0430\u0448\u0438\u043D\u0443 \u0438 \u043F\u043E\u0434\u044A\u0435\u0437\u0436\u0430\u0439 \u0432\u043F\u043B\u043E\u0442\u043D\u0443\u044E.</p><button class="start" id="retry">\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C \u043F\u043E\u0433\u043E\u043D\u044E</button><button class="small" id="toGarage" style="margin-top:12px">\u0412\u0435\u0440\u043D\u0443\u0442\u044C\u0441\u044F \u043D\u0430 \u0431\u0430\u0437\u0443</button></div>';
  $("retry").onclick = () => {
    restoreMenu();
    start(false);
  };
  $("toGarage").onclick = showGarage;
}
function chooseTurn(turn) {
  var _a2;
  if (!S.turnOpen || !canTurn(turn)) return;
  S.pendingTurn = turn;
  for (let b of $("turns").children) (_a2 = b.classList) == null ? void 0 : _a2.toggle("selected", +b.dataset.turn === turn);
  if (S.pos >= S.streetEnd - 9) commitTurn();
}
function commitTurn() {
  if (S.pendingTurn === null || !canTurn(S.pendingTurn)) return;
  let turn = S.pendingTurn;
  S.cell.dir = mod(S.cell.dir + turn, 4);
  let d = [[0, -1], [1, 0], [0, 1], [-1, 0]][S.cell.dir];
  S.cell.x += d[0];
  S.cell.y += d[1];
  S.turns++;
  S.branch += turn === 0 ? 0.35 : turn === 2 ? 0.8 : turn * 0.7;
  let newCell = S.cell.y * 5 + S.cell.x, discovery = !S.visitedCells.includes(newCell);
  if (discovery) {
    S.visitedCells.push(newCell);
    S.points++;
  }
  S.turnFade = 0.4;
  S.streetEnd = S.pos + 180;
  S.turnOpen = false;
  S.pendingTurn = null;
  $("turns").classList.remove("show");
  tip(discovery ? "\u041D\u043E\u0432\u0430\u044F \u0443\u043B\u0438\u0446\u0430! +1 \u0431\u043E\u043D\u0443\u0441" : "\u0417\u043D\u0430\u043A\u043E\u043C\u0430\u044F \u0443\u043B\u0438\u0446\u0430!", 1.3, 2);
  if (discovery) blip("pickup");
}
function updateMap() {
  if (!S.free) return;
  let cg = $("map").getContext("2d");
  cg.clearRect(0, 0, 100, 100);
  cg.strokeStyle = "#83a5b7";
  cg.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    let v = 12 + i * 19;
    cg.beginPath();
    cg.moveTo(v, 12);
    cg.lineTo(v, 88);
    cg.stroke();
    cg.beginPath();
    cg.moveTo(12, v);
    cg.lineTo(88, v);
    cg.stroke();
  }
  for (let id of S.visitedCells || []) {
    cg.fillStyle = "#82dba2";
    cg.beginPath();
    cg.arc(12 + 19 * (id % 5), 12 + 19 * Math.floor(id / 5), 2.6, 0, Math.PI * 2);
    cg.fill();
  }
  let x = 12 + 19 * S.cell.x, y = 12 + 19 * S.cell.y;
  if (S.suspect) {
    let d = [[0, -1], [1, 0], [0, 1], [-1, 0]][S.cell.dir], gap = Math.sign(S.suspect.z - S.pos) * 7.5;
    cg.fillStyle = "#f46b62";
    cg.beginPath();
    cg.arc(clamp(x + d[0] * gap, 3, 97), clamp(y + d[1] * gap, 3, 97), 3.7, 0, Math.PI * 2);
    cg.fill();
  }
  cg.save();
  cg.translate(x, y);
  cg.rotate(S.cell.dir * Math.PI / 2);
  cg.fillStyle = "#ffdc78";
  cg.beginPath();
  cg.moveTo(0, -7);
  cg.lineTo(-5, 5);
  cg.lineTo(5, 5);
  cg.fill();
  cg.restore();
}
function update(dt) {
  var _a2, _b2, _c, _d, _e;
  if (S.mode === "pause") return;
  if (tipTime > 0) {
    tipTime -= dt;
    if (tipTime <= 0) clearTip();
  }
  if (S.mode !== "play") return;
  if (S.rally) { rallyUpdate(dt); return; }
  S.clock += dt;
  if (S.pedalTapUntil && S.clock >= S.pedalTapUntil) {
    S.pedalTapUntil = 0;
    releasePedal();
  }
  if (S.tutorial) {
    tutorialTick(dt);
    return;
  }
  if (S.liveControls && !S.actionOpen) {
    let max = S.patient ? S.controls === "simple" ? 54 : 85 : S.controls === "simple" ? 86 : 150;
    if (S.pedalHeld && !S.manualStop) S.targetSpeed = Math.min(max, S.targetSpeed + dt * (S.controls === "simple" ? 36 : 49));
    else S.targetSpeed = Math.max(0, S.targetSpeed - dt * (S.manualStop ? 140 : 15));
  }
  if (S.sirenOn && audio && S.clock >= S.nextSiren && !S.actionOpen) {
    S.nextSiren = S.clock + 4.4;
    blip("siren");
  }
  if (controlHold && S.controls === "advanced" && !S.actionOpen) {
    controlHold.wait -= dt;
    if (controlHold.wait <= 0) {
      gas(controlHold.dir);
      controlHold.wait += 0.17;
    }
  }
  S.elapsed += dt;
  S.branchVisual = lerp(S.branchVisual, S.branch, clamp(dt * 3.2, 0, 1));
  S.turnFade = Math.max(0, S.turnFade - dt);
  for (let p of S.particles) {
    p.life -= dt;
    p.height += dt * 0.15;
    p.z -= dt * 0.8;
    p.x += Math.sin(p.z) * dt * 0.25;
  }
  S.particles = S.particles.filter((p) => p.life > 0);
  if (S.actionOpen) {
    S.speed = 0;
    if (S.role === 2 && S.waterHeld && S.finishDelay <= 0) {
      S.water = Math.min(1, S.water + dt / 3.2);
      actionLabel(waterMeter(S.water));
      if (S.water >= 1) {
        S.waterHeld = false;
        S.feedback = { icon: "\u2713", until: S.clock + 1.6 };
        S.actionKind = "complete";
        S.finishDelay = 1.15;
        actionLabel("\u2713 \u041F\u041E\u0422\u0423\u0428\u0415\u041D\u041E!");
        blip("success");
        awardSticker("fire");
      }
    } else if (S.finishDelay > 0) {
      S.finishDelay -= dt;
      if (S.finishDelay <= 0) {
        S.finishDelay = 0;
        if (S.actionKind === "arrest") finishArrest();
        else if (S.actionKind === "load") finishLoad();
        else finish();
      }
    }
    return;
  }
  let arrivalRole = !S.free && (S.role !== 0 || S.stage === "return"), distanceTo = arrivalRole ? S.destinationZ - S.pos : Infinity;
  if (arrivalRole && distanceTo < 65 && !S.parkingHint) {
    S.parkingHint = true;
    tip("\u0426\u0435\u043B\u044C \u0441\u043F\u0440\u0430\u0432\u0430! \u041F\u043E\u0434\u044A\u0435\u0437\u0436\u0430\u0439 \u043A \u043A\u0430\u0440\u043C\u0430\u043D\u0443.", 3, 3);
    $("objective").textContent = "\u041F\u043E\u0434\u044A\u0435\u0434\u044C \u043A \u0442\u043E\u0447\u043A\u0435 \u0441\u043F\u0440\u0430\u0432\u0430 \u0438 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0441\u044C";
  }
  if (arrivalRole && distanceTo < 60 && (S.controls === "simple" || S.lane === 1)) {
    S.arrivalArmed = true;
    S.lane = 1;
  }
  if (arrivalRole && distanceTo < 15 && S.arrivalArmed && !S.jumpTime && !S.parking) {
    S.parking = true;
    S.parkingStage = "approach";
    S.lane = 1;
  }
  let oldX = S.x, desiredX = S.parking && S.parkingStage === "approach" ? S.parkingX : S.lane * LANE;
  S.x = lerp(S.x, desiredX, clamp(dt * (S.parking ? 1.45 : 3.1), 0, 1));
  S.steerVel = lerp(S.steerVel, (S.x - oldX) / dt, dt * 6);
  S.camX = lerp(S.camX, S.x * 0.42, dt * 3);
  if (S.slip > 0) {
    S.slip = Math.max(0, S.slip - dt);
    S.x = clamp(S.x + Math.sin(S.clock * 15) * dt * 1.7, -LANE * 1.1, LANE * 1.1);
    if (Math.random() < dt * 12) puff(S.x, S.pos - 0.1, 0.04, "#ced4d8", 0.06);
  }
  let wasAirborne = S.jumpTime > 0;
  if (wasAirborne) {
    S.jumpTime = Math.max(0, S.jumpTime - dt);
    S.jump = Math.max(0, Math.sin(S.jumpTime * Math.PI / S.jumpDuration) * S.jumpPower);
    if (S.jumpTime === 0) puff(S.x, S.pos - 0.1, 0.03, "#e2caaf", 0.12);
  } else S.jump = 0;
  S.boost = S.manualStop ? 0 : Math.max(0, S.boost - dt);
  S.nitroTime = S.manualStop ? 0 : Math.max(0, S.nitroTime - dt);
  let want = Math.min(S.controls === "simple" ? S.nitroTime > 0 ? 118 : 92 : S.nitroTime > 0 ? 222 : 168, S.targetSpeed + (S.boost > 0 ? 28 : 0) + (S.nitroTime > 0 ? 65 : 0));
  if (S.nitroTime > 0 && S.targetSpeed > 25 && S.controls === "advanced") want = Math.max(want, 190);
  if (S.damage === 2 && S.nitroTime <= 0) want = Math.min(want, S.controls === "simple" ? 65 : 136);
  if (S.patient) want = Math.min(want, S.controls === "simple" ? 58 : 98);
  if (arrivalRole && distanceTo < 60) {
    S.nitroTime = 0;
    S.boost = 0;
    want = Math.min(want, Math.max(0, Math.sqrt(Math.max(0, distanceTo - 1.6) * 6) * 3.6 / 1.62));
    if (distanceTo < 4) want = 0;
    if (S.parking && distanceTo > 6 && !S.manualStop && (!S.liveControls || S.pedalHeld)) want = Math.max(11, want);
  }
  if (S.gate && !S.gate.done) {
    let stopLine = S.gate.z - (S.gate.type === "bridge" ? 24 : 19), distance = stopLine - S.pos;
    if (distance < 42 && distance > 0) want = Math.min(want, Math.max(0, Math.sqrt(distance * 5) * 3.6 / 1.62));
    if (S.gate.wait === 0 && (distance < 58 || S.traffic.some((a) => a.z >= stopLine - 9 && a.z <= stopLine + 2 && distance < 95))) {
      S.gate.wait = S.gate.duration;
      tip(S.gate.type === "bridge" ? "\u041A\u0440\u0430\u0441\u043D\u044B\u0439! \u041C\u043E\u0441\u0442 \u0440\u0430\u0437\u0432\u043E\u0434\u0438\u0442\u0441\u044F \u2014 \u0436\u0434\u0451\u043C \u043E\u043F\u0443\u0441\u043A\u0430\u043D\u0438\u044F" : "\u041A\u0440\u0430\u0441\u043D\u044B\u0439! \u041F\u043E\u0435\u0437\u0434 \u0432\u0435\u0437\u0451\u0442 \u0438\u0433\u0440\u0443\u0448\u043A\u0438", S.gate.duration, 4);
      blip("gate");
    }
    if (S.gate.wait > 0) {
      S.gate.wait = Math.max(0, S.gate.wait - dt);
      if (distance < 4) want = 0;
      if (S.gate.wait < 0.02) {
        S.gate.done = true;
        S.gate.wait = 0;
        S.gatePassed = true;
        tip("\u0417\u0435\u043B\u0451\u043D\u044B\u0439! \u041F\u0443\u0442\u044C \u043E\u0442\u043A\u0440\u044B\u0442", 2, 3);
        blip("reward");
        awardSticker(S.gate.type === "bridge" ? "barge" : "train");
      }
    } else if (distance <= 0 && !S.gate.done) {
      S.gate.wait = S.gate.duration;
      want = 0;
    }
  }
  if (S.free) {
    if (S.props.length && S.pos > S.props[S.props.length - 1].z - 420) {
      let end = S.props[S.props.length - 1].z + 12, variant = S.cell.x * 17 + S.cell.y * 31 + Math.floor(end / 2400);
      let fresh = World.makeProps(S.track, S.role, true, variant).filter((p) => p.z > 35).map((p) => ({ ...p, z: p.z + end }));
      S.props = S.props.filter((p) => p.z > S.pos - 110).concat(fresh);
    }
    if (S.streetEnd - S.pos < 35 && !S.turnOpen) {
      S.turnOpen = true;
      S.pendingTurn = null;
      $("turns").classList.add("show");
      for (let b of $("turns").children) {
        b.disabled = !canTurn(+b.dataset.turn);
        (_a2 = b.classList) == null ? void 0 : _a2.remove("selected");
      }
      tip("\u041F\u0435\u0440\u0435\u043A\u0440\u0451\u0441\u0442\u043E\u043A. \u0412\u044B\u0431\u0435\u0440\u0438 \u0443\u043B\u0438\u0446\u0443.", 2.5, 3);
    }
    if (S.turnOpen) {
      want = Math.min(want, S.pendingTurn === null ? Math.max(0, (S.streetEnd - S.pos - 5) * 2) : 24);
      if (S.pos >= S.streetEnd - 9 && S.pendingTurn !== null) commitTurn();
    }
  }
  let gateBraking = S.gate && !S.gate.done && Math.abs(S.gate.z - S.pos) < 70;
  let safetyBraking = gateBraking || arrivalRole && distanceTo < 65 || S.turnOpen;
  let oldSpeed = S.speed;
  S.speed = lerp(S.speed, want, clamp(dt * (want < oldSpeed ? 2.3 : 1.1), 0, 1));
  S.braking = want < oldSpeed - 3;
  let advance = S.speed * dt / 3.6 * 1.62;
  if (S.gate && !S.gate.done) {
    let stopLine = S.gate.z - (S.gate.type === "bridge" ? 24 : 19);
    if (S.pos <= stopLine) advance = Math.min(advance, Math.max(0, stopLine - S.pos));
  }
  if (S.free && S.turnOpen && S.pendingTurn === null) advance = Math.min(advance, Math.max(0, S.streetEnd - S.pos - 5));
  if (arrivalRole && distanceTo <= 60) advance = Math.min(advance, Math.max(0, distanceTo - 1.6));
  let prevPos = S.pos, nextPos = S.pos + advance, leader = S.traffic.filter((a) => a.z > S.pos && Math.abs(a.x - S.x) < lateralReach(a) && S.jump < clearance(a)).sort((a, b) => a.z - b.z)[0];
  if (leader) {
    let reach = longitudinalReach(leader), safe = reach + (S.controls === "simple" ? 2.2 : 1.2);
    if (nextPos > leader.z - safe) {
      if (S.speed > leader.speed + 13 && leader.z - S.pos < reach + 2.2 && (leader.contactUntil||0)<=S.clock) { leader.speed *= .79; leader.contactUntil=S.clock+1.2; leader.recoveryUntil=S.clock+0.9; bump(leader,.86); }
      nextPos = Math.max(S.pos, leader.z - safe);
      S.speed = Math.min(S.speed, leader.speed);
      S.braking = true;
    }
  }
  S.pos = nextPos;
  if (S.patient && !safetyBraking && !S.parking) {
    let simple = S.controls === "simple", hardBrake2 = S.manualStop && oldSpeed > (simple ? 43 : 58) && (!leader || leader.z - prevPos > 24) && (oldSpeed - S.speed) / Math.max(dt, 1e-3) > 38, hardTurn = S.speed > (simple ? 45 : 62) && Math.abs(S.steerVel) > (simple ? 7.2 : 5.8);
    if (hardBrake2) patientStress(simple ? 2 : 5, "\u041F\u043B\u0430\u0432\u043D\u043E \u0442\u043E\u0440\u043C\u043E\u0437\u0438 \u2014 \u043F\u0430\u0446\u0438\u0435\u043D\u0442\u0443 \u0442\u0430\u043A \u043A\u043E\u043C\u0444\u043E\u0440\u0442\u043D\u0435\u0435");
    else if (hardTurn) patientStress(simple ? 1 : 3, "\u041F\u043B\u0430\u0432\u043D\u0435\u0435 \u043F\u043E\u0432\u043E\u0440\u0430\u0447\u0438\u0432\u0430\u0439 \u0441 \u043F\u0430\u0446\u0438\u0435\u043D\u0442\u043E\u043C");
  }
  S.traffic.sort((a, b) => b.z - a.z);
  for (let a of S.traffic) updateActor(a, dt);
  if (S.suspect) {
    let beforeGap = S.suspect.z - prevPos, beforeDx = S.suspect.x - oldX;
    updateActor(S.suspect, dt);
    let gap = S.suspect.z - S.pos, dx = S.suspect.x - S.x;
    if (gap > 125) {
      S.suspect.speed = Math.min(S.suspect.speed, Math.max(0, S.speed - 18));
    }
    let contact = S.jump < 0.55 && !wasAirborne && sweptContact(beforeDx, beforeGap, dx, gap, lateralReach(S.suspect), longitudinalReach(S.suspect));
    if (contact) {
      openAction();
      return;
    }
    if (gap < 15 && gap > -10 && !S.escortNotified) {
      S.escortNotified = true;
      tip("\u0426\u0435\u043B\u044C \u0440\u044F\u0434\u043E\u043C! \u041F\u043E\u0434\u044A\u0435\u0434\u044C \u0432\u043F\u043B\u043E\u0442\u043D\u0443\u044E \u043A \u043A\u0440\u0430\u0441\u043D\u043E\u0439 \u043C\u0430\u0448\u0438\u043D\u0435.", 2.5);
      $("objective").textContent = "\u041A\u043E\u0441\u043D\u0438\u0441\u044C \u043A\u0440\u0430\u0441\u043D\u043E\u0439 \u043C\u0430\u0448\u0438\u043D\u044B";
    }
    if (gap < -10) {
      $("objective").textContent = "\u0426\u0435\u043B\u044C \u043F\u043E\u0437\u0430\u0434\u0438: \u043F\u0440\u0438\u0442\u043E\u0440\u043C\u043E\u0437\u0438, \u0434\u0430\u0439 \u0435\u0439 \u0434\u043E\u0433\u043D\u0430\u0442\u044C \u0442\u0435\u0431\u044F";
      if (gap < -30 && S.speed > 78) S.targetSpeed = Math.min(S.targetSpeed, 78);
    } else if (gap >= 15 && S.escortNotified) {
      $("objective").textContent = "\u0414\u043E\u0433\u043E\u043D\u0438 \u043A\u0440\u0430\u0441\u043D\u0443\u044E \u043C\u0430\u0448\u0438\u043D\u0443";
      S.escortNotified = false;
    }
    if (!S.free && S.pos > tracks[S.track].distance + 100) {
      failPursuit();
      return;
    }
  }
  for (let a of S.traffic) {
    let dz = a.z - S.pos, dx = a.x - S.x, reach = longitudinalReach(a), near = Math.abs(dx) < lateralReach(a);
    let overlap = sweptContact(((_b2 = a.prevX) != null ? _b2 : a.x) - oldX, ((_c = a.prevZ) != null ? _c : a.z) - prevPos, dx, dz, lateralReach(a), reach);
    if (wasAirborne && near && Math.abs(dz) <= reach && S.jump >= clearance(a) && !S.jumpCandidates.some((c) => c.a === a)) S.jumpCandidates.push({ a, passed: false, blocked: false });
    if (wasAirborne) {
      let candidate = S.jumpCandidates.find((c) => c.a === a);
      if (candidate) {
        if (dz < -reach - 0.35) candidate.passed = true;
        if (overlap && S.jump < clearance(a)) candidate.blocked = true;
      }
    }
    if (overlap && S.jump < clearance(a)) vehicleContact(a,oldX,prevPos,dt,false);
  }
  if (wasAirborne && !S.jumpTime) {
    let wins = S.jumpFailed ? 0 : S.jumpCandidates.filter((c) => c.passed && !c.blocked).length;
    if (wins) {
      S.jumpOver += wins;
      S.points += wins * 2;
      tip("\u041C\u044F\u0433\u043A\u0430\u044F \u043F\u043E\u0441\u0430\u0434\u043A\u0430! +" + wins * 2 + " \u0431\u043E\u043D\u0443\u0441\u0430", 1.6, 2);
      blip("reward");
    }
    S.jumpCandidates = [];
  }
  function pickupSpark(o, color) {
    for (let j = 0; j < 6; j++) puff(o.x + (Math.random() - 0.5) * 0.8, o.z, 0.1 + Math.random() * 0.65, color, 0.055);
  }
  for (let o of S.obstacles) {
    if (o.used || o.z < prevPos - 2.7 || o.z > S.pos + 2.7 || Math.abs(o.x - S.x) > 1.25) continue;
    if (S.jumpTime > 0 || S.jump > 0.22 || S.parking || S.manualStop && ["ramp", "nitro", "boost"].includes(o.kind)) continue;
    if (o.kind === "ramp") {
      if (launchJump(true)) {
        o.used = true;
        S.points++;
        if (!S.manualStop) S.targetSpeed = Math.min(S.controls === "simple" ? 92 : 168, S.targetSpeed + 7);
        tip("\u0422\u0440\u0430\u043C\u043F\u043B\u0438\u043D! +1 \u0431\u043E\u043D\u0443\u0441", 0.9);
      }
    } else if (o.kind === "oil") {
      o.used = true;
      S.slip = 1.1;
      if (S.patient && !safetyBraking) patientStress(S.controls === "simple" ? 3 : 6, "\u0421\u043A\u043E\u043B\u044C\u0437\u043A\u043E! \u041F\u0430\u0446\u0438\u0435\u043D\u0442\u0443 \u043D\u0443\u0436\u043D\u0430 \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u0430\u044F \u0435\u0437\u0434\u0430.");
      if (!S.manualStop) S.targetSpeed = Math.max(24, S.targetSpeed - 16);
      tip("\u041E\u0441\u0442\u043E\u0440\u043E\u0436\u043D\u043E, \u0441\u043A\u043E\u043B\u044C\u0437\u043A\u043E!", 1.2, 2);
    } else if (o.kind === "nitro") {
      if (S.patient) continue;
      o.used = true;
      S.feedback = { icon: "\u26A1", until: S.clock + 1.3 };
      S.nitro = Math.min(3, S.nitro + 1);
      S.nitroCollected++;
      S.points++;
      pickupSpark(o, "#5bd9ff");
      tip("\u0411\u0430\u043B\u043B\u043E\u043D \u043D\u0438\u0442\u0440\u043E! \u041D\u0430\u0436\u043C\u0438 \u041D\u0418\u0422\u0420\u041E", 1.5);
      blip("pickup");
    } else if (o.kind === "repair") {
      o.used = true;
      S.feedback = { icon: "\u{1F527}", until: S.clock + 1.3 };
      S.damage = 0;
      S.repairs++;
      S.points++;
      pickupSpark(o, "#71ffc4");
      tip("\u0420\u0435\u043C\u043E\u043D\u0442! \u041A\u0443\u0437\u043E\u0432 \u043A\u0430\u043A \u043D\u043E\u0432\u044B\u0439", 1.3);
      blip("repair");
    } else if (o.kind === "boost") {
      if (S.patient) continue;
      o.used = true;
      S.boost = 2.3;
      S.points++;
      tip("\u0422\u0423\u0420\u0411\u041E! +1 \u0431\u043E\u043D\u0443\u0441", 1.2);
      blip("reward");
    } else if (o.kind === "star") {
      o.used = true;
      S.points++;
      pickupSpark(o, "#ffe184");
      blip("pickup");
      tip("+ \u0411\u043E\u043D\u0443\u0441!", 0.7);
    }
  }
  let sec = World.section(S.track, S.pos, S.free).name;
  if (sec !== S.chapter) {
    S.chapter = sec;
    if (S.pos > 30) tip(sec, 2, 0);
  }
  if (S.free && (!S.obstacles.length || S.pos > S.obstacles[S.obstacles.length - 1].z - 320)) {
    let z = (_e = (_d = S.obstacles.at(-1)) == null ? void 0 : _d.z) != null ? _e : S.pos + 60;
    S.obstacles = S.obstacles.filter((o) => o.z > S.pos - 60).concat(makeObstacles(S.track, z, z + 900, S.role, S.controls === "simple"));
  }
  if (arrivalRole && distanceTo < 8 && S.parking && Math.abs(S.x - S.parkingX) < 0.65 && S.speed < 5 && !S.jumpTime) {
    S.parkingStage = "parked";
    openAction();
  }
  if (S.parkingStage === "leave" && Math.abs(S.x - S.lane * LANE) < 0.2) {
    S.parkingStage = null;
    S.parkingHint = false;
  }
  if (S.speed > 75 && Math.random() < dt * 13) puff(S.x + (Math.random() - 0.5) * 1.6, S.pos - 0.5, 0.04, "#ddd7c3", 0.035);
  if (S.damage === 2 && Math.random() < dt * 9) puff(S.x + S.damageSide * 0.4, S.pos + 1.6, 0.45, "#6b737a", 0.1);
  if (S.nitroTime > 0 && Math.random() < dt * 32) puff(S.x + (Math.random() - 0.5) * 1, S.pos - 1.6, 0.12, "#58d8ff", 0.07);
}
function updateHUD() {
  var _a2, _b2, _c, _d, _e, _f, _g, _h, _i;
  if (S.mode !== "play") return;
  if (S.rally) { rallyHUD(); return; }
  let fb = $("successFeedback");
  if (fb) {
    let active = !!(S.feedback && S.feedback.until > S.clock);
    if (active) {
      fb.textContent = S.feedback.icon;
      fb.classList.add("show");
      if (fb.dataset) fb.dataset.feedbackActive = "true";
    } else if (((_a2 = fb.dataset) == null ? void 0 : _a2.feedbackActive) === "true") {
      fb.classList.remove("show");
      delete fb.dataset.feedbackActive;
    }
  }
  let siren = $("siren");
  if (siren) {
    siren.classList.toggle("active", S.sirenOn);
    (_b2 = siren.setAttribute) == null ? void 0 : _b2.call(siren, "aria-pressed", String(S.sirenOn));
  }
  let gasButton = $("gas");
  if (gasButton) {
    let label = (_c = gasButton.querySelector) == null ? void 0 : _c.call(gasButton, "span");
    if (label) label.textContent = S.liveControls && S.manualStop ? "\u0415\u0425\u0410\u0422\u042C" : "\u0413\u0410\u0417";
    gasButton.classList.toggle("held", !!S.pedalHeld);
  }
  let brake = $("brake");
  if (brake) {
    if (brake.dataset) brake.dataset.stopped = String(!S.liveControls && S.controls === "simple" && S.manualStop);
    let small = (_d = brake.querySelector) == null ? void 0 : _d.call(brake, "span");
    if (small) small.textContent = !S.liveControls && S.controls === "simple" && S.manualStop ? "\u0415\u0425\u0410\u0422\u042C" : "\u0422\u041E\u0420\u041C\u041E\u0417";
    (_e = brake.setAttribute) == null ? void 0 : _e.call(brake, "aria-label", !S.liveControls && S.controls === "simple" && S.manualStop ? "\u041F\u043E\u0435\u0445\u0430\u0442\u044C" : "\u0422\u043E\u0440\u043C\u043E\u0437");
  }
  let chase = S.role === 0 && S.stage === "chase", dist = chase && S.suspect ? Math.max(0, Math.round(S.suspect.z - S.pos)) : Math.max(0, Math.round(S.destinationZ - S.pos));
  $("speed").textContent = Math.round(S.speed) + " \u043A\u043C/\u0447";
  $("rating").textContent = "\u25C6 " + S.points;
  $("nitroCount").textContent = String(S.nitro);
  $("damageStatus").textContent = S.damage === 0 ? "\u041A\u0443\u0437\u043E\u0432 \u2713" : S.damage === 1 ? "\u041A\u0443\u0437\u043E\u0432 \u26A0" : "\u041A\u0443\u0437\u043E\u0432 \u2715";
  $("nitro").disabled = S.nitro < 1 || S.nitroTime > 0 || S.patient || S.parking || S.manualStop || !!S.tutorial;
  $("nitro").classList.toggle("active", S.nitroTime > 0);
  $("nitroBar").style.width = (S.nitroTime > 0 ? S.nitroTime / 3.25 * 100 : 0) + "%";
  $("jump").disabled = S.speed < 24 || S.jumpTime > 0 || S.patient || S.parking || S.manualStop || !!S.tutorial;
  $("chapter").textContent = S.chapter || World.section(S.track, S.pos, S.free).name;
  $("distance").textContent = chase ? S.caught ? "\u0426\u0435\u043B\u044C \u0437\u0430\u0434\u0435\u0440\u0436\u0430\u043D\u0430" : S.suspect && S.suspect.z < S.pos - 5 ? "\u0426\u0435\u043B\u044C \u043F\u043E\u0437\u0430\u0434\u0438: " + Math.round(S.pos - S.suspect.z) + " \u043C" : "\u0426\u0435\u043B\u044C: " + dist + " \u043C" : "\u0414\u043E \u0442\u043E\u0447\u043A\u0438: " + dist + " \u043C";
  if (!S.tutorial && S.controls === "simple" && chase && S.suspect && !S.actionOpen) {
    let dx = S.suspect.goalLane - S.lane, gap = S.suspect.z - S.pos;
    $("objective").textContent = gap < -7 ? "\u{1F6D1} \u0426\u0435\u043B\u044C \u043F\u043E\u0437\u0430\u0434\u0438 \u2014 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0441\u044C" : dx < 0 ? "\u2B05 \u041A\u0440\u0430\u0441\u043D\u0430\u044F \u043C\u0430\u0448\u0438\u043D\u0430 \u0441\u043B\u0435\u0432\u0430" : dx > 0 ? "\u27A1 \u041A\u0440\u0430\u0441\u043D\u0430\u044F \u043C\u0430\u0448\u0438\u043D\u0430 \u0441\u043F\u0440\u0430\u0432\u0430" : "\u2B06 \u0414\u043E\u0433\u043E\u043D\u044F\u0439 \u043A\u0440\u0430\u0441\u043D\u0443\u044E \u043C\u0430\u0448\u0438\u043D\u0443";
  }
  let pr = S.free ? mod(S.pos, 170) / 170 * 100 : chase ? clamp((125 - Math.abs(((_g = (_f = S.suspect) == null ? void 0 : _f.z) != null ? _g : S.pos) - S.pos)) / 125 * 45, 0, 45) : S.role === 0 ? 50 + clamp(S.pos / Math.max(1, S.destinationZ) * 50, 0, 50) : S.role === 1 && S.stage === "patient" ? clamp(S.pos / Math.max(1, S.destinationZ) * 50, 0, 50) : S.role === 1 ? 50 + clamp((S.pos - tracks[S.track].distance * 0.55) / Math.max(1, tracks[S.track].distance * 0.45) * 50, 0, 50) : clamp(S.pos / Math.max(1, S.destinationZ) * 80 + S.water * 20, 0, 100);
  $("progress").style.width = pr + "%";
  setText("stageBadge", S.free ? "\u041F\u0410\u0422\u0420\u0423\u041B\u042C" : S.role === 0 ? chase ? "1/2 \u{1F693} \u041F\u043E\u0433\u043E\u043D\u044F" : "2/2 \u{1F3E0} \u041D\u0430 \u0431\u0430\u0437\u0443" : S.role === 1 ? S.stage === "patient" ? "1/2 \u{1F691} \u0417\u0430 \u043F\u0430\u0446\u0438\u0435\u043D\u0442\u043E\u043C" : "2/2 \u{1F3E5} \u0412 \u0431\u043E\u043B\u044C\u043D\u0438\u0446\u0443" : S.parkingStage === "parked" ? "2/2 \u{1F4A7} \u0422\u0443\u0448\u0435\u043D\u0438\u0435" : "1/2 \u{1F692} \u041A \u043F\u043E\u0436\u0430\u0440\u0443");
  setText("patientStatus", S.patient ? patientMeter() : "");
  let ps = $("patientStatus");
  if (ps) (_h = ps.setAttribute) == null ? void 0 : _h.call(ps, "aria-label", S.patient ? "\u041A\u043E\u043C\u0444\u043E\u0440\u0442 \u043F\u0430\u0446\u0438\u0435\u043D\u0442\u0430 " + Math.round(S.patientHealth) + " \u043F\u0440\u043E\u0446\u0435\u043D\u0442\u043E\u0432" : "");
  setText("pickupStatus", S.nitro ? "\u26A1 \u041D\u0438\u0442\u0440\u043E: " + S.nitro : "");
  let gate = $("gateStatus");
  if (gate) {
    let show = S.gate && Math.abs(S.gate.z - S.pos) < 75, textGate = show ? S.gate.done ? "\u{1F7E2} \u041C\u041E\u0416\u041D\u041E \u0415\u0425\u0410\u0422\u042C" : "\u{1F534} \u0421\u0422\u041E\u041F \xB7 " + (S.gate.type === "bridge" ? "\u041C\u043E\u0441\u0442" : "\u041F\u043E\u0435\u0437\u0434") : "";
    setText("gateStatus", textGate);
    gate.classList.toggle("danger", !!show && !S.gate.done);
    gate.classList.toggle("go", !!show && S.gate.done);
  }
  let watch = $("watchGate");
  if (watch) {
    watch.hidden = !(!S.actionOpen && S.gate && !S.gate.done && S.gate.wait > 0 && Math.abs(S.gate.z - S.pos) < 105);
    watch.classList.toggle("active", !!S.manualStop);
    (_i = watch.setAttribute) == null ? void 0 : _i.call(watch, "aria-pressed", String(!!S.manualStop));
  }
  updateMap();
}
$("turns").onclick = (e) => {
  let b = e.target.closest("[data-turn]");
  if (b && !b.disabled) chooseTurn(+b.dataset.turn);
};
$("left").onclick = () => steer(-1);
$("right").onclick = () => steer(1);
function bindPedal(id, dir) {
  let el = $(id), suppressClick = false;
  el.addEventListener("pointerdown", (e) => {
    var _a2, _b2, _c;
    if (S.mode !== "play" || S.actionOpen) return;
    (_a2 = e.preventDefault) == null ? void 0 : _a2.call(e);
    suppressClick = true;
    if (S.liveControls) {
      if (dir > 0) holdPedal(e.pointerId);
      else hardBrake();
      try {
        (_b2 = el.setPointerCapture) == null ? void 0 : _b2.call(el, e.pointerId);
      } catch {
      }
      return;
    }
    if (controlHold) return;
    gas(dir);
    if (S.controls === "advanced") controlHold = { dir, id: e.pointerId, wait: 0.35 };
    try {
      (_c = el.setPointerCapture) == null ? void 0 : _c.call(el, e.pointerId);
    } catch {
    }
  });
  const stop = (e) => {
    if (S.liveControls && dir > 0) releasePedal(e == null ? void 0 : e.pointerId);
    if (controlHold && (!e || e.pointerId === void 0 || e.pointerId === controlHold.id)) controlHold = null;
  };
  el.addEventListener("pointerup", stop);
  el.addEventListener("pointercancel", stop);
  el.addEventListener("lostpointercapture", stop);
  el.onclick = (e) => {
    if (suppressClick && (e == null ? void 0 : e.detail) > 0) {
      suppressClick = false;
      return;
    }
    suppressClick = false;
    gas(dir);
  };
}
bindPedal("gas", 1);
bindPedal("brake", -1);
$("jump").onclick = jump;
$("nitro").onclick = nitro;
$("pause").onclick = pauseGame;
if ($("siren")) $("siren").onclick = toggleSiren;
if ($("watchGate")) $("watchGate").onclick = watchGate;
$("action").addEventListener("pointerdown", (e) => {
  e.preventDefault();
  action();
});
window.addEventListener("pointerup", (e) => {
  if (S.liveControls && S.pedalPointer === e.pointerId) releasePedal(e.pointerId);
  if (!controlHold || e.pointerId === void 0 || e.pointerId === controlHold.id) controlHold = null;
  if (S.controls === "advanced") S.waterHeld = false;
});
window.addEventListener("pointercancel", (e) => {
  if (S.liveControls && S.pedalPointer === e.pointerId) releasePedal(e.pointerId);
  if (!controlHold || e.pointerId === void 0 || e.pointerId === controlHold.id) controlHold = null;
  if (S.controls === "advanced") S.waterHeld = false;
});
window.addEventListener("blur", pauseForBackground);
window.addEventListener("pagehide", pauseForBackground);
(_a = document.addEventListener) == null ? void 0 : _a.call(document, "visibilitychange", () => {
  if (document.hidden) pauseForBackground();
});
canvas.addEventListener("pointerdown", (e) => {
  if (mouse) return;
  mouse = { x: e.clientX, y: e.clientY, id: e.pointerId };
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch {
  }
});
canvas.addEventListener("pointerup", (e) => {
  if (!mouse || e.pointerId !== void 0 && mouse.id !== void 0 && e.pointerId !== mouse.id) return;
  let dx = e.clientX - mouse.x, dy = e.clientY - mouse.y;
  mouse = null;
  if (window.innerHeight > window.innerWidth) {
    let t = dx;
    dx = dy;
    dy = -t;
  }
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 12) return;
  if (Math.abs(dx) > Math.abs(dy)) {
    let d = dx < 0 ? -1 : 1;
    if (S.turnOpen) {
      if (canTurn(d)) chooseTurn(d);
      else tip("\u0422\u0443\u0434\u0430 \u0434\u043E\u0440\u043E\u0433\u0438 \u043D\u0435\u0442. \u0412\u044B\u0431\u0435\u0440\u0438 \u0434\u0440\u0443\u0433\u0443\u044E \u0443\u043B\u0438\u0446\u0443.", 1.8, 3);
    } else steer(d);
  } else if (dy < 0) jump();
  else hardBrake();
});
canvas.addEventListener("pointercancel", () => mouse = null);
window.addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "w", "W"].includes(e.key)) e.preventDefault();
  if (e.key === "ArrowLeft") steer(-1);
  if (e.key === "ArrowRight") steer(1);
  if (e.key === "ArrowUp" || e.key === " ") jump();
  if (e.key === "ArrowDown") hardBrake();
  if (e.key.toLowerCase() === "w" && !e.repeat) holdPedal("keyboard");
  if (e.key.toLowerCase() === "n") nitro();
  if (e.key === "Escape") pauseGame();
  if (e.key === "Enter") action();
});
window.addEventListener("keyup", (e) => {
  if (e.key.toLowerCase() === "w") releasePedal("keyboard");
});
function loop(now) {
  let dt = last ? Math.min(0.12, (now - last) / 1e3) : 0;
  last = now;
  if (document.hidden) {
    if (S.mode === "play") pauseForBackground();
    accumulator = 0;
    if (engine && ctx) engine.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    requestAnimationFrame(loop);
    return;
  }
  accumulator += dt;
  while (accumulator >= 1 / 60) {
    update(1 / 60);
    accumulator -= 1 / 60;
  }
  const target = S.mode === "play" ? 1e3 / 60 : 1e3 / 12;
  if (now - lastDraw >= target) {
    world.draw(S);
    lastDraw = now;
    frameCount++;
  }
  if (now - lastHUD > 120) {
    updateHUD();
    engineSound();
    lastHUD = now;
  }
  if (now - benchTime > 2e3) {
    frameRate = frameCount * 1e3 / (now - benchTime);
    if (S.mode === "play" && frameRate < 29) {
      slowWindows++;
      fastWindows = 0;
      if (slowWindows >= 2 && quality) {
        quality = 0;
        world.setQuality(0);
      }
    } else {
      slowWindows = 0;
      if (S.mode === "play" && frameRate > 52 && !quality) {
        fastWindows++;
        if (fastWindows >= 5) {
          quality = 1;
          world.setQuality(0);
          fastWindows = 0;
        }
      } else fastWindows = 0;
    }
    if (canvas.dataset) {
      canvas.dataset.fps = Math.round(frameRate);
      canvas.dataset.quality = quality ? "high" : "adaptive";
    }
    frameCount = 0;
    benchTime = now;
  }
  requestAnimationFrame(loop);
}
(_b = document.body) == null ? void 0 : _b.classList.toggle("simple-mode", controlMode === "simple");
bindMenu();
refreshMenu();
world.draw(S);
requestAnimationFrame(loop);

// Dedicated two-lap race engine. Rescue jobs retain their existing update path.
const rallySpecs = {
  snow:{base:5,len:560,grip:.56,curve:2.4,color:"#e5edf0"},
  mud:{base:0,len:520,grip:.64,curve:2.1,color:"#917354"},
  summer:{base:6,len:580,grip:.95,curve:1.0,color:"#ceb68c"},
  desert:{base:4,len:630,grip:.72,curve:1.5,color:"#dfc28b"},
  mountain:{base:2,len:510,grip:.82,curve:2.8,color:"#bab0a1"},
  coast:{base:3,len:600,grip:.86,curve:1.35,color:"#d1c5a6"}
};
function rallyAssets() { return window.RallyCatalog || {cars:[],tracks:[]}; }
function startRally(opts={}) {
  const cat=rallyAssets(), car=cat.cars.find(c=>c.id===opts.carId)||cat.cars[0]||{id:"blue",sprite:"blue",width:1.9,label:"Машина"};
  const id=rallySpecs[opts.trackId]?opts.trackId:"snow", conf=rallySpecs[id], track=cat.tracks.find(t=>t.id===id)||{id,label:"Ралли"};
  const lapLen=Number(track.distance)||conf.len, config=Object.assign({},opts,{carId:car.id,trackId:id});
  releasePedal(); controlHold=null; clearTip();
  setScreen(true); state(0,conf.base,false,"play");
  S.rally=true; S.rallyTrackId=id; S.rallyTrack=track.label; S.rallyConfig=config;
  S.rallyLapLen=lapLen; S.rallyLap=1; S.rallyRank=3; S.rallyFinish=lapLen*2;
  S.rallyEasy=opts.difficulty!=="profi" && opts.difficulty!=="advanced" && opts.assist!=="profi" && opts.assist!==false && opts.controls!=="advanced" && (opts.difficulty||opts.assist||opts.controls?true:controlMode!=="advanced");
  S.controls=S.rallyEasy?"simple":"advanced";
  S.rallyBrakeUntil=0; S.rallyRecoveryUntil=0; S.rallyDrifts=0; S.rallySurface=conf.color;
  S.stage="drive"; S.gate=null; S.suspect=null; S.sirenOn=false; S.patient=false;
  S.destinationZ=Infinity; S.vehicle=car.sprite||car.id; S.carWidth=car.width||1.95; S.color=config.color==="original"?"white":config.color||"white"; S.wheels=config.wheels||"classic"; S.tires=config.tires||"standard"; S.lights=config.lights||"standard"; S.glass=config.glass||"clear";
  S.liveControls=true; S.hasDriven=true; S.nitro=2; S.go=2.2;
  S.props=[];
  const names={snow:["snowpine","snowpine","snowpine"],mud:["tree","oak2","rock"],summer:["oak2","birch","flowers"],desert:["cactus","rock2","rock3"],mountain:["rock3","pine","boulders"],coast:["palm","rock","shrub"]}[id];
  for(let lap=-1;lap<3;lap++) for(let i=0;i<Math.floor(lapLen/22);i++) for(let side of [-1,1]) {
    const z=lap*lapLen+9+i*22, n=names[mod(i*2+side,3)];
    S.props.push({z,x:side*(9+(i*7%5)),name:n,w:n==="pine"||n==="snowpine"||n==="tree"||n==="oak2"?4.8:3.2,h:n==="pine"||n==="snowpine"?7:3.5});
  }
  S.obstacles=[];
  for(let lap=0;lap<2;lap++) {
    for(let i=0;i<3;i++) {
      const z=lap*lapLen+Math.round(lapLen*(.22+i*.28)), lane=[0,-1,1][i];
      S.obstacles.push({kind:i===1?"nitro":"ramp",z,x:lane*LANE,used:false});
      if (i!==1) S.obstacles.push({kind:"nitro",z:z+32,x:[1,0,-1][i]*LANE,used:false});
    }
  }
  const fleet=cat.cars.filter(c=>c.id!==car.id), grid=[[0,13],[-1,13],[1,0],[-1,-13],[1,-13]];
  S.traffic=grid.map((g,i)=>{const a=fleet[i%Math.max(1,fleet.length)]||{sprite:["blue","yellow","traffic_green","traffic_orange","vinish_sedan"][i],width:1.9};return {raceId:i+1,sprite:a.sprite||a.id,width:a.width||1.95,z:g[1],x:g[0]*LANE,lane:g[0],goalLane:g[0],speed:0,cruise:83+i*3,signal:0,braking:false,lateralVel:0,yieldUntil:0,prevX:g[0]*LANE,prevZ:g[1],lastChange:0};});
  if(document.body){document.body.classList.add("rally-mode");document.body.classList.toggle("simple-mode",S.rallyEasy);}
  $("overlay").hidden=true; $("action").classList.remove("show"); $("turns").classList.remove("show"); $("map").classList.remove("show");
  $("pause").textContent="Пауза"; if($("watchGate")) $("watchGate").hidden=true;
  $("mission").textContent="Ралли · "+S.rallyTrack; $("objective").textContent="2 круга · Финишируй!";
  tip("Приготовься! Гони, поворачивай и собирай нитро.",3,3);
  rallyHUD();
  return true;
}
function rallyUpdate(dt) {
  S.clock+=dt;
  if(S.go>0){S.go=Math.max(0,S.go-dt);return;}
  S.elapsed+=dt;
  const c=rallySpecs[S.rallyTrackId], easy=S.rallyEasy, oldX=S.x, oldZ=S.pos, oldSpeed=S.speed;
  if(S.pedalTapUntil && S.clock>=S.pedalTapUntil){S.pedalTapUntil=0;releasePedal();}
  if(S.manualStop && S.clock>=S.rallyBrakeUntil) S.manualStop=false;
  let grip=c.grip;
  if (/snow|winter|зим/i.test(S.tires)) grip=Math.min(1,grip+(S.rallyTrackId==="snow"?.18:.04));
  if (/off|mud|gravel|гряз/i.test(S.tires)) grip=Math.min(1,grip+(["mud","desert","mountain"].includes(S.rallyTrackId)?.18:.05));
  let phase=mod(S.pos,S.rallyLapLen)/S.rallyLapLen*Math.PI*2;
  let curve=Math.sin(phase*2+c.curve)*c.curve;
  let target= S.manualStop?22 : (easy?90:102)+(S.pedalHeld?18:0);
  target-=Math.abs(curve)*(easy?3:6);
  if(S.rallyRecoveryUntil>S.clock)target*=.65;
  S.nitroTime=Math.max(0,S.nitroTime-dt);
  if(S.nitroTime>0 && !S.manualStop) target+=55;
  S.targetSpeed=target;
  S.speed=lerp(S.speed,target,clamp(dt*(target<S.speed?2.1:.88),0,1));
  S.braking=S.speed<oldSpeed-.2;
  let drift=curve*(1-grip)*(easy?.21:.73)*S.speed/95;
  S.x=clamp(lerp(S.x,S.lane*LANE,clamp(dt*(easy?4.4:2.4)*grip,0,1))+drift*dt,-ROAD+.8,ROAD-.8);
  S.steerVel=lerp(S.steerVel,(S.x-oldX)/Math.max(dt,.016),clamp(dt*6,0,1));
  S.camX=lerp(S.camX,S.x*.42,clamp(dt*3,0,1));
  if (Math.abs(drift)>.33 && Math.abs(S.steerVel)>.22 && S.speed>65) {
    S.slip=.35; S.rallyDrifts+=dt;
    if(Math.random()<dt*12)puff(S.x,S.pos,.08,c.color,.08);
  } else S.slip=Math.max(0,S.slip-dt);
  if(S.jumpTime>0){S.jumpTime=Math.max(0,S.jumpTime-dt);S.jump=Math.max(0,Math.sin(S.jumpTime*Math.PI/S.jumpDuration)*S.jumpPower);}else S.jump=0;
  S.pos+=S.speed*dt/3.6*1.62;
  for(let a of S.traffic) {
    a.prevZ=a.z;a.prevX=a.x;
    if(a.finishTime){a.speed=0;continue;}
    const pace=(easy?78:99)+a.raceId*3.8+Math.sin(a.z/75+a.raceId)*4;
    let goal=pace-Math.abs(curve)*(easy?2.4:3.8);
    // Keep easy opponents within reach without teleporting them.
    if(easy && a.z>S.pos+85)goal-=14;
    if(easy && a.z<S.pos-100)goal+=10;
    if(a.recoveryUntil>S.clock)goal*=.57;
    const peers=S.traffic.filter(b=>b!==a);
    const lead=peers.find(b=>b.z>a.z && b.z-a.z<20 && Math.abs(a.x-b.x)<2.1);
    if(lead)goal=Math.min(goal,Math.max(25,lead.speed+(lead.z-a.z-9)*2));
    if(a.lastChange+4+a.raceId*.5<S.clock) {
      let opts=[-1,0,1].filter(l=>l!==a.goalLane && Math.abs(S.pos-a.z)>14 && peers.every(b=>Math.abs(b.x-l*LANE)>2.1||Math.abs(b.z-a.z)>15));
      if(opts.length)a.goalLane=opts[mod(a.raceId+Math.floor(S.clock/4),opts.length)];
      a.lastChange=S.clock;
    }
    a.speed=lerp(a.speed,Math.max(16,goal),clamp(dt*(goal<a.speed?2:.85),0,1));
    a.x=lerp(a.x,a.goalLane*LANE,clamp(dt*2.15*grip,0,1));
    a.lateralVel=(a.x-a.prevX)/Math.max(dt,.016);
    a.braking=goal<a.speed-4;
    let z=a.z+a.speed*dt/3.6*1.62;
    if(lead && Math.abs(lead.x-a.x)<2.1 && z>lead.z-longitudinalReach(lead,dimensions(a.sprite))-.1) { z=Math.max(a.z,lead.z-longitudinalReach(lead,dimensions(a.sprite))-.1);a.speed=Math.min(a.speed,lead.speed); }
    a.z=Math.min(S.rallyFinish,z);
    if(a.z>=S.rallyFinish && !a.finishTime)a.finishTime=S.elapsed;
  }
  for(let a of S.traffic) if(!a.finishTime)vehicleContact(a,oldX,oldZ,dt,true);
  // Opponent-to-opponent contact: separate, never reset their position.
  for(let i=0;i<S.traffic.length;i++)for(let j=i+1;j<S.traffic.length;j++){
    const a=S.traffic[i],b=S.traffic[j];if(a.finishTime||b.finishTime)continue;
    let width=(a.width+b.width)*.45, reach=longitudinalReach(b,dimensions(a.sprite)), dx=b.x-a.x,dz=b.z-a.z;
    if(Math.abs(dx)<width && Math.abs(dz)<reach){
      let dir=Math.abs(dx)>.01?Math.sign(dx):1, overlap=width-Math.abs(dx)+.1;
      a.x=clamp(a.x-dir*overlap*.5,-ROAD+.8,ROAD-.8); b.x=clamp(b.x+dir*overlap*.5,-ROAD+.8,ROAD-.8);
      if(Math.abs(a.x-b.x)<width-.02){let rear=a.z<b.z?a:b,front=rear===a?b:a; rear.z=Math.min(rear.z,front.z-reach-.1);}
      if((a.recoveryUntil||0)<S.clock && (b.recoveryUntil||0)<S.clock){a.speed*=.85;b.speed*=.85;a.recoveryUntil=b.recoveryUntil=S.clock+.6;}
    }
  }
  for(let o of S.obstacles)if(!o.used && o.z>=oldZ-2 && o.z<=S.pos+2 && Math.abs(o.x-S.x)<1.33 && S.jumpTime<=0){
    if(o.kind==="ramp"&&launchJump(true)){o.used=true;S.jumpOver++;S.points++;tip("Трамплин!",1);}
    if(o.kind==="nitro"){o.used=true;S.nitro=Math.min(3,S.nitro+1);S.nitroCollected++;S.points++;for(let k=0;k<6;k++)puff(o.x,o.z,.15,"#5bd9ff",.05);blip("pickup");tip("Нитро +1",1);}
  }
  for(let p of S.particles){p.life-=dt;p.height+=dt*.15;p.z-=dt*.8;}
  S.particles=S.particles.filter(p=>p.life>0);
  const lastLap=S.rallyLap;
  S.rallyLap=Math.min(2,Math.floor(S.pos/S.rallyLapLen)+1);
  S.rallyRank=1+S.traffic.filter(a=>a.finishTime||a.z>S.pos).length;
  if(lastLap!==S.rallyLap){S.nitro=Math.min(3,S.nitro+1);tip("Второй круг! Вперёд!",2,3);blip("reward");}
  if(S.pos>=S.rallyFinish){S.pos=S.rallyFinish;finishRally();}
}
function rallyHUD(){
  const lap=S.rallyLap, rank=S.rallyRank;
  $("speed").textContent=Math.round(S.speed)+" км/ч";
  $("rating").textContent="🏁 "+rank+"/6"; $("nitroCount").textContent=String(S.nitro);
  $("damageStatus").textContent="Круг "+lap+"/2";
  $("chapter").textContent=S.rallyTrack;
  $("distance").textContent=Math.floor(S.elapsed)+" с · "+Math.max(0,Math.round(S.rallyFinish-S.pos))+" м";
  setText("stageBadge","🏁 КРУГ "+lap+"/2");
  setText("pickupStatus",S.nitro?"⚡ Нитро: "+S.nitro:"");
  $("objective").textContent=S.go>0?"На старт!":("Круг "+lap+"/2 · Место "+rank+"/6");
  $("progress").style.width=(S.pos/S.rallyFinish*100)+"%";
  $("nitro").disabled=S.nitro<1 || S.nitroTime>0 || S.manualStop || S.go>0;
  $("nitro").classList.toggle("active",S.nitroTime>0);
  $("nitroBar").style.width=(S.nitroTime/3.25*100)+"%";
  $("jump").disabled=S.speed<24||S.jumpTime>0||S.manualStop;
  const gate=$("gateStatus");if(gate)gate.textContent="";
  const patient=$("patientStatus");if(patient)patient.textContent="";
  const siren=$("siren");if(siren)siren.classList.remove("active");
}
function finishRally(){
  if(S.mode!=="play")return;
  clearTip();releasePedal();setScreen(false);S.mode="result";S.speed=0;
  const rank=S.rallyRank, stars=1+(rank<=3?1:0)+(S.collisions<=2?1:0), cfg=S.rallyConfig;
  S.earnedStars=stars; progress.stars+=stars;
  const key="rally-"+S.rallyTrackId;
  progress.medals[key]=Math.max(progress.medals[key]||0,stars);
  if(!progress.rally)progress.rally={};
  const old=progress.rally[key]||{};
  progress.rally[key]={time:Math.min(old.time||Infinity,S.elapsed),place:Math.min(old.place||6,rank)};
  save();$("overlay").hidden=false;
  $("menu").innerHTML='<div class="bigtext victory"><div class="victory-icon">🏁</div><h1>Финиш!</h1><p class="victory-stars">'+"★".repeat(stars)+"☆".repeat(3-stars)+'</p><p>Место '+rank+' из 6 · '+Math.round(S.elapsed)+' с</p><p>Два круга пройдены! + '+stars+' ★</p><p>Прыжки: '+S.jumpOver+' · Столкновения: '+S.collisions+'</p><button class="start" id="repeat">Ещё гонка</button> <button class="small" id="toGarage">В гараж</button></div>';
  if($("repeat"))$("repeat").onclick=()=>startRally(cfg);
  if($("toGarage"))$("toGarage").onclick=showGarage;
  blip("success");
}
window.RallyAPI={start:startRally,state:()=>({rally:!!S.rally,mode:S.mode,lap:S.rallyLap,place:S.rallyRank,elapsed:S.elapsed,pos:S.pos,total:S.rallyFinish,trackId:S.rallyTrackId,car:S.vehicle,stars:progress.stars,collisions:S.collisions,traffic:S.traffic.map(a=>Object.assign({},a))}),update,steer,nitro,brake:hardBrake,pedalDown:holdPedal,pedalUp:releasePedal,garage:showGarage};

window.__misha = { version: 7, frame: () => world.frameChoice(S, { sprite: S.vehicle, speed: S.speed, x: S.x, z: S.pos }, true), state: () => ({ ...S, traffic: S.traffic.map((a) => ({ ...a })), suspect: S.suspect ? { ...S.suspect } : null, stars: progress.stars, stickers: { ...progress.stickers }, fps: frameRate }), start: (r, t, free = false, controls = "advanced") => {
  chosenRole = r;
  chosenTrack = t;
  chosenCar = service[r].sprite;
  controlMode = controls === "simple" ? "simple" : "advanced";
  start(free, false);
}, steer, gas, jump, nitro, siren: toggleSiren, watchGate, update, action, release: () => S.waterHeld = false, chooseTurn, pause: pauseForBackground, resume: resumeGame, controls: () => controlMode, learn: () => {
  controlMode = "simple";
  progress.settings.tutorialDone = false;
  start(false, true);
}, startLive: (r, t, free = false, controls = "simple", tutorial = false) => {
  chosenRole = r;
  chosenTrack = t;
  chosenCar = service[r].sprite;
  controlMode = controls;
  progress.settings.tutorialDone = !tutorial;
  start(free, true);
}, pedalDown: holdPedal, pedalUp: releasePedal, brake: hardBrake, render: () => world.draw(S) };
