"use strict";
window.World = (() => {
  let W = 960;
  const H = 540, NEAR = 6.05, FAR = 290, ROAD = 4.8, LANE = 3.12;
  let F = 570, CAMH = 4.6, PD = 9.6, HY = 132, cameraYaw = 0, cameraSide = 0;
  const names = [
    "police_c",
    "ambulance_c",
    "fire_c",
    "police",
    "ambulance",
    "fire",
    "red",
    "blue",
    "yellow",
    "china",
    "usa",
    "toyota",
    "castle",
    "police_station",
    "hospital",
    "fire_station",
    "tree",
    "pine",
    "building",
    "rock",
    "crane",
    "barge",
    "boat",
    "bridge",
    "helicopter",
    "plane_fire",
    "plane_med",
    "train",
    "pano0",
    "pano1",
    "pano2",
    "tunnel",
    "bridge_closed",
    "rail_signal",
    "streetlight",
    "ramp",
    "oil",
    "oak2",
    "birch",
    "firgroup",
    "shrub",
    "cottage",
    "timber",
    "wall",
    "fence",
    "castle2",
    "barn",
    "boulders",
    "sign",
    "apartment",
    "brick",
    "glass",
    "bakery",
    "busstop",
    "trafficlight",
    "bench",
    "planter",
    "roadworks",
    "crosssign",
    "van",
    "tram",
    "rock2",
    "rock3",
    "pines2",
    "flowers",
    "chalet",
    "guardrail",
    "chevron",
    "lookout",
    "grass_tex",
    "asphalt_tex",
    "paving_tex",
    "gravel_tex",
    "walker_m1",
    "walker_m2",
    "walker_m3",
    "walker_f1",
    "walker_f2",
    "walker_f3",
    "paramedic",
    "patient",
    "firefighter",
    "cyclist",
    "bird_up",
    "bird_down",
    "dog",
    "buoy",
    "reflector",
    "wirefence",
    "hedge",
    "flame1",
    "flame2",
    "flame3",
    "flame4",
    "smoke1",
    "smoke2",
    "smoke3",
    "smoke4",
    "water_tex",
    "traffic_silver",
    "traffic_green",
    "traffic_van",
    "traffic_pickup",
    "traffic_orange",
    "traffic_sedan",
    "traffic_turquoise",
    "traffic_bus",
    "pano3",
    "pano4",
    "pano5",
    "pano6",
    "pano7",
    "lighthouse",
    "coastalhouse",
    "lifeguard",
    "palm",
    "cactus",
    "adobe",
    "archrock",
    "fuelstop",
    "snowpine",
    "windmill",
    "hangar",
    "tower"
  ];
  const fallback = { lighthouse: "tower", coastalhouse: "cottage", lifeguard: "lookout", palm: "tree", cactus: "shrub", adobe: "barn", archrock: "rock2", fuelstop: "busstop", snowpine: "pine", windmill: "barn", hangar: "building", tower: "streetlight", pano3: "pano0", pano4: "pano2", pano5: "pano2", pano6: "pano0", pano7: "pano1", oak2: "tree", birch: "tree", firgroup: "pine", shrub: "rock", cottage: "building", timber: "building", wall: "rock", fence: "rock", castle2: "castle", barn: "building", boulders: "rock", sign: "streetlight", apartment: "building", brick: "building", glass: "hospital", bakery: "building", busstop: "building", trafficlight: "streetlight", bench: "rock", planter: "tree", roadworks: "ramp", crosssign: "rail_signal", van: "blue", tram: "building", rock2: "rock", rock3: "rock", pines2: "pine", flowers: "shrub", chalet: "building", guardrail: "rock", chevron: "rail_signal", lookout: "building", reflector: "chevron", hedge: "shrub", wirefence: "fence" };
  const rallyThemes = {
    snow:{kind:"snowforest",road:"#b8c5c7",verge:"#e9f1f3",bg:["#e8eff2","#bccbd4"],amp:17,wave:2,grade:1.6,base:5,tex:"rally_snow_road"},
    mud:{kind:"woods",road:"#846752",verge:"#a68b66",bg:["#bea17c","#8f6947"],amp:18,wave:2,grade:.7,base:0,tex:"rally_mud_road"},
    summer:{kind:"farm",road:"#bca17c",verge:"#b6a36e",bg:["#bac27a","#73934f"],amp:11,wave:1,grade:.7,base:6,tex:"rally_summer_road"},
    desert:{kind:"desert",road:"#cbb183",verge:"#d5b987",bg:["#d9b986","#b88b52"],amp:20,wave:1,grade:1.8,base:4,tex:"rally_desert_road"},
    mountain:{kind:"mountain",road:"#98978b",verge:"#9d998e",bg:["#b5b4a0","#858679"],amp:20,wave:2,grade:2.4,base:2,tex:"rally_mountain_road"},
    coast:{kind:"cliff",road:"#b9ae91",verge:"#bdba9e",bg:["#c8c69b","#a9ae80"],amp:15,wave:1,grade:1.2,base:3,tex:"rally_coast_road"}
  };
  let rallyView=null;
  for (const id of Object.keys(rallyThemes)) {
    const theme=rallyThemes[id],name="rally_"+id+"_pano";
    names.push(name);fallback[name]="pano"+theme.base;
    if(!names.includes(theme.tex))names.push(theme.tex);
    fallback[theme.tex]=id==="snow"?"paving_tex":"gravel_tex";
  }
  for(const car of (window.RallyCatalog||{cars:[]}).cars||[]) {
    const sprite=car.sprite||car.id;
    for(const suffix of ["","_front","_rear_m16","_rear_p16"]) if(!names.includes(sprite+suffix)) names.push(sprite+suffix);
    fallback[sprite]="blue";
  }
  const frameTable = window.VehicleFrames || {};
  for (const [base, frames] of Object.entries(frameTable)) {
    if (!names.includes(base)) names.push(base);
    for (let f of Object.values(frames)) if (!names.includes(f.file)) names.push(f.file);
  }
  const imgs = {}, lastUse = {}, known = new Set(names);
  let assetTick = 0;
  function ensure(n) {
    if (!n || !known.has(n)) return null;
    if (!imgs[n]) {
      const im = new Image();
      im.src = "assets/" + n + ".png";
      imgs[n] = im;
    }
    lastUse[n] = assetTick;
    return imgs[n];
  }
  const loaded = (n) => {
    const a = ensure(n);
    return a && a.complete && a.naturalWidth > 0;
  };
  const constants = ["grass_tex", "asphalt_tex", "gravel_tex", "paving_tex", "water_tex", "bird_up", "bird_down", "reflector", "shrub", "fence", "sign", "tree", "pine", "rock"];
  constants.forEach(ensure);
  function prefetch(s) {
    var _a;
    assetTick++;
    let need = new Set(constants);
    need.add("pano" + s.track);
    if(s.rally){need.add("rally_"+s.rallyTrackId+"_pano");need.add(rallyThemes[s.rallyTrackId].tex);}
    for (let z = s.pos - 15; z < s.pos + FAR + 55; z += 50) {
      let k = section(s.track, z, s.free).kind;
      for (let n of choices[k] || choices.village) {
        need.add(n === "warehouse" ? "barn" : n);
      }
    }
    for (let p of s.props || []) if (p.z > s.pos - 25 && p.z < s.pos + FAR + 85) need.add(p.name);
    let vs = [s.vehicle, ...(s.traffic || []).map((t) => t.sprite), (_a = s.suspect) == null ? void 0 : _a.sprite].filter(Boolean);
    for (let v of vs) {
      need.add(v);
      for (let f of Object.values(frameTable[v] || {})) need.add(f.file);
    }
    for (let n of ["police_station", "hospital", "fire_station", "walker_m1", "walker_m2", "walker_m3", "walker_f1", "walker_f2", "walker_f3", "dog", "cyclist", "paramedic", "patient", "firefighter", "buoy", "rail_signal", "flame1", "flame2", "flame3", "flame4", "smoke1", "smoke2", "smoke3", "smoke4", "barge", "boat", "train", "crane", "helicopter", "plane_fire", "plane_med", "oil"]) need.add(n);
    need.forEach(ensure);
    if (Object.keys(imgs).length > 145) {
      let old = Object.keys(imgs).filter((n) => !need.has(n)).sort((a, b) => lastUse[a] - lastUse[b]);
      for (let n of old.slice(0, Math.max(0, Object.keys(imgs).length - 130))) {
        delete imgs[n];
        delete lastUse[n];
      }
    }
  }
  function asset(n) {
    for (let i = 0; i < 3; i++) {
      if (loaded(n)) return imgs[n];
      n = fallback[n];
    }
    return null;
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, mod = (a, b) => (a % b + b) % b;
  const routes = [
    { title: "\u0420\u0435\u0447\u043D\u0430\u044F \u0434\u043E\u043B\u0438\u043D\u0430", distance: 1680, sections: [{ to: 125, name: "\u0423\u0442\u0440\u0435\u043D\u043D\u0438\u0439 \u0432\u044B\u0435\u0437\u0434", kind: "village" }, { to: 260, name: "\u0424\u0435\u0440\u043C\u0435\u0440\u0441\u043A\u0438\u0435 \u0434\u0432\u043E\u0440\u044B", kind: "farm" }, { to: 365, name: "\u0411\u0435\u0440\u0435\u0433 \u0440\u0435\u043A\u0438", kind: "river" }, { to: 485, name: "\u0420\u0430\u0437\u0432\u043E\u0434\u043D\u043E\u0439 \u043C\u043E\u0441\u0442", kind: "harbor" }, { to: 610, name: "\u041D\u0430\u0431\u0435\u0440\u0435\u0436\u043D\u0430\u044F", kind: "river" }, { to: 745, name: "\u0414\u0443\u0431\u043E\u0432\u0430\u044F \u0440\u043E\u0449\u0430", kind: "woods" }, { to: 875, name: "\u0422\u043E\u043D\u043D\u0435\u043B\u044C", kind: "tunnel" }, { to: 1020, name: "\u0421\u0442\u0430\u0440\u044B\u0439 \u0437\u0430\u043C\u043E\u043A", kind: "castlepark" }, { to: 1210, name: "\u041B\u0435\u0441\u043D\u044B\u0435 \u0432\u0438\u0440\u0430\u0436\u0438", kind: "woods" }, { to: 1400, name: "\u0421\u0430\u0434\u043E\u0432\u0430\u044F \u0434\u0435\u0440\u0435\u0432\u043D\u044F", kind: "farm" }, { to: 99999, name: "\u041F\u043B\u043E\u0449\u0430\u0434\u044C \u0443 \u0437\u0430\u043C\u043A\u0430", kind: "village" }], gate: { z: 410, type: "bridge" }, tunnel: [750, 830] },
    { title: "\u0411\u043E\u043B\u044C\u0448\u043E\u0439 \u0433\u043E\u0440\u043E\u0434", distance: 1760, sections: [{ to: 125, name: "\u0416\u0438\u043B\u043E\u0439 \u043A\u0432\u0430\u0440\u0442\u0430\u043B", kind: "town" }, { to: 260, name: "\u0422\u043E\u0440\u0433\u043E\u0432\u044B\u0439 \u043F\u0440\u043E\u0441\u043F\u0435\u043A\u0442", kind: "market" }, { to: 390, name: "\u0413\u043E\u0440\u043E\u0434\u0441\u043A\u043E\u0439 \u043F\u0430\u0440\u043A", kind: "park" }, { to: 505, name: "\u0416\u0435\u043B\u0435\u0437\u043D\u043E\u0434\u043E\u0440\u043E\u0436\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u0435\u0437\u0434", kind: "rail" }, { to: 660, name: "\u0414\u0435\u043B\u043E\u0432\u043E\u0439 \u0446\u0435\u043D\u0442\u0440", kind: "boulevard" }, { to: 815, name: "\u0421\u0442\u0430\u0440\u044B\u0439 \u0433\u043E\u0440\u043E\u0434", kind: "town" }, { to: 975, name: "\u041F\u043B\u043E\u0449\u0430\u0434\u044C \u0438 \u0444\u043E\u043D\u0442\u0430\u043D\u044B", kind: "plaza" }, { to: 1160, name: "\u041F\u0440\u043E\u043C\u0437\u043E\u043D\u0430", kind: "industrial" }, { to: 1340, name: "\u0417\u0435\u043B\u0451\u043D\u044B\u0439 \u0431\u0443\u043B\u044C\u0432\u0430\u0440", kind: "boulevard" }, { to: 1520, name: "\u0420\u044B\u043D\u043E\u043A", kind: "market" }, { to: 99999, name: "\u0413\u043E\u0440\u043E\u0434\u0441\u043A\u0430\u044F \u043F\u043B\u043E\u0449\u0430\u0434\u044C", kind: "plaza" }], gate: { z: 447, type: "rail" } },
    { title: "\u0413\u043E\u0440\u043D\u044B\u0439 \u0441\u0435\u0440\u043F\u0430\u043D\u0442\u0438\u043D", distance: 1820, sections: [{ to: 145, name: "\u0410\u043B\u044C\u043F\u0438\u0439\u0441\u043A\u0430\u044F \u0434\u0435\u0440\u0435\u0432\u043D\u044F", kind: "alpine" }, { to: 280, name: "\u0412\u044B\u0441\u043E\u043A\u043E\u0433\u043E\u0440\u043D\u043E\u0435 \u043F\u0430\u0441\u0442\u0431\u0438\u0449\u0435", kind: "farm" }, { to: 450, name: "\u0421\u043E\u0441\u043D\u043E\u0432\u044B\u0439 \u043B\u0435\u0441", kind: "woods" }, { to: 575, name: "\u0421\u043A\u0430\u043B\u044C\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u0432\u0430\u043B", kind: "mountain" }, { to: 725, name: "\u0421\u043C\u043E\u0442\u0440\u043E\u0432\u0430\u044F \u043F\u043B\u043E\u0449\u0430\u0434\u043A\u0430", kind: "lookout" }, { to: 875, name: "\u0413\u043E\u0440\u043D\u044B\u0439 \u0442\u043E\u043D\u043D\u0435\u043B\u044C", kind: "tunnel" }, { to: 1050, name: "\u041A\u0440\u0435\u043F\u043E\u0441\u0442\u044C \u043D\u0430 \u043F\u0435\u0440\u0435\u0432\u0430\u043B\u0435", kind: "castlepark" }, { to: 1200, name: "\u0421\u043A\u043E\u0440\u043E\u0441\u0442\u043D\u043E\u0439 \u0441\u043F\u0443\u0441\u043A", kind: "mountain" }, { to: 1450, name: "\u0415\u043B\u043E\u0432\u044B\u0439 \u043B\u0435\u0441", kind: "woods" }, { to: 99999, name: "\u0413\u043E\u0440\u043D\u044B\u0439 \u043F\u043E\u0441\u0451\u043B\u043E\u043A", kind: "alpine" }], tunnel: [770, 855] },
    { title: "\u041C\u043E\u0440\u0441\u043A\u043E\u0435 \u043F\u043E\u0431\u0435\u0440\u0435\u0436\u044C\u0435", distance: 1850, sections: [{ to: 170, name: "\u041A\u0443\u0440\u043E\u0440\u0442\u043D\u044B\u0439 \u0433\u043E\u0440\u043E\u0434\u043E\u043A", kind: "coasttown" }, { to: 340, name: "\u041F\u0430\u043B\u044C\u043C\u043E\u0432\u0430\u044F \u0430\u043B\u043B\u0435\u044F", kind: "coast" }, { to: 520, name: "\u041C\u0430\u044F\u043A \u043D\u0430 \u0441\u043A\u0430\u043B\u0430\u0445", kind: "cliff" }, { to: 700, name: "\u041F\u043B\u044F\u0436\u0438", kind: "beach" }, { to: 850, name: "\u041F\u0440\u0438\u0447\u0430\u043B", kind: "harbor" }, { to: 1020, name: "\u0420\u044B\u0431\u0430\u0446\u043A\u0430\u044F \u0434\u0435\u0440\u0435\u0432\u043D\u044F", kind: "coasttown" }, { to: 1200, name: "\u041F\u0440\u0438\u0431\u0440\u0435\u0436\u043D\u044B\u0439 \u043F\u0430\u0440\u043A", kind: "coast" }, { to: 1440, name: "\u041A\u0440\u0443\u0442\u044B\u0435 \u0441\u043A\u0430\u043B\u044B", kind: "cliff" }, { to: 99999, name: "\u041D\u0430\u0431\u0435\u0440\u0435\u0436\u043D\u0430\u044F \u043A\u0443\u0440\u043E\u0440\u0442\u0430", kind: "coasttown" }], gate: { z: 785, type: "bridge" } },
    { title: "\u041A\u0440\u0430\u0441\u043D\u044B\u0439 \u043A\u0430\u043D\u044C\u043E\u043D", distance: 1950, sections: [{ to: 180, name: "\u041F\u0440\u0438\u0434\u043E\u0440\u043E\u0436\u043D\u0430\u044F \u0441\u0442\u0430\u043D\u0446\u0438\u044F", kind: "deserttown" }, { to: 350, name: "\u0414\u043E\u0440\u043E\u0433\u0430 \u0441\u0440\u0435\u0434\u0438 \u043A\u0430\u043A\u0442\u0443\u0441\u043E\u0432", kind: "desert" }, { to: 530, name: "\u041A\u0440\u0430\u0441\u043D\u044B\u0435 \u0441\u043A\u0430\u043B\u044B", kind: "canyon" }, { to: 700, name: "\u0413\u043B\u0438\u043D\u044F\u043D\u0430\u044F \u0434\u0435\u0440\u0435\u0432\u043D\u044F", kind: "deserttown" }, { to: 900, name: "\u041A\u0430\u043C\u0435\u043D\u043D\u044B\u0435 \u0430\u0440\u043A\u0438", kind: "canyon" }, { to: 1090, name: "\u041E\u0430\u0437\u0438\u0441", kind: "oasis" }, { to: 1280, name: "\u041F\u0435\u0441\u0447\u0430\u043D\u044B\u0435 \u0434\u044E\u043D\u044B", kind: "desert" }, { to: 1510, name: "\u0413\u043E\u0440\u043D\u043E\u0435 \u0443\u0449\u0435\u043B\u044C\u0435", kind: "canyon" }, { to: 99999, name: "\u041F\u0443\u0441\u0442\u044B\u043D\u043D\u044B\u0439 \u0433\u043E\u0440\u043E\u0434\u043E\u043A", kind: "deserttown" }], tunnel: [1400, 1490] },
    { title: "\u0421\u043D\u0435\u0436\u043D\u044B\u0435 \u0433\u043E\u0440\u044B", distance: 1830, sections: [{ to: 155, name: "\u0417\u0438\u043C\u043D\u044F\u044F \u0434\u0435\u0440\u0435\u0432\u043D\u044F", kind: "snowtown" }, { to: 320, name: "\u0417\u0430\u0441\u043D\u0435\u0436\u0435\u043D\u043D\u044B\u0439 \u043B\u0435\u0441", kind: "snowforest" }, { to: 490, name: "\u041B\u044B\u0436\u043D\u0430\u044F \u0441\u0442\u0430\u043D\u0446\u0438\u044F", kind: "ski" }, { to: 650, name: "\u041B\u0435\u0434\u044F\u043D\u043E\u0435 \u0443\u0449\u0435\u043B\u044C\u0435", kind: "snowrock" }, { to: 820, name: "\u0417\u0438\u043C\u043D\u0438\u0439 \u0442\u043E\u043D\u043D\u0435\u043B\u044C", kind: "snowrock" }, { to: 995, name: "\u0413\u043E\u0440\u043D\u043E\u0435 \u043E\u0437\u0435\u0440\u043E", kind: "snowforest" }, { to: 1180, name: "\u0417\u0430\u0441\u043D\u0435\u0436\u0435\u043D\u043D\u044B\u0435 \u0441\u043A\u0430\u043B\u044B", kind: "snowrock" }, { to: 1450, name: "\u041B\u044B\u0436\u043D\u044B\u0439 \u043A\u0443\u0440\u043E\u0440\u0442", kind: "ski" }, { to: 99999, name: "\u0417\u0438\u043C\u043D\u0438\u0439 \u043F\u043E\u0441\u0451\u043B\u043E\u043A", kind: "snowtown" }], tunnel: [690, 785] },
    { title: "\u0421\u0430\u0434\u044B \u0438 \u043C\u0435\u043B\u044C\u043D\u0438\u0446\u044B", distance: 1740, sections: [{ to: 150, name: "\u0421\u0430\u0434\u043E\u0432\u0430\u044F \u0434\u0435\u0440\u0435\u0432\u043D\u044F", kind: "farm" }, { to: 315, name: "\u0426\u0432\u0435\u0442\u0443\u0449\u0438\u0435 \u0441\u0430\u0434\u044B", kind: "orchard" }, { to: 475, name: "\u0412\u0435\u0442\u0440\u044F\u043D\u044B\u0435 \u043C\u0435\u043B\u044C\u043D\u0438\u0446\u044B", kind: "mill" }, { to: 650, name: "\u041F\u043E\u043B\u044F \u0438 \u0438\u0437\u0433\u043E\u0440\u043E\u0434\u0438", kind: "farm" }, { to: 830, name: "\u0421\u0435\u043B\u044C\u0441\u043A\u0438\u0439 \u043F\u0435\u0440\u0435\u0435\u0437\u0434", kind: "rail" }, { to: 1e3, name: "\u0412\u0438\u043D\u043E\u0433\u0440\u0430\u0434\u043D\u0438\u043A\u0438", kind: "orchard" }, { to: 1180, name: "\u0414\u043E\u043B\u0438\u043D\u0430 \u0437\u0430\u043C\u043A\u0430", kind: "castlepark" }, { to: 1410, name: "\u041B\u0435\u0441\u043D\u044B\u0435 \u0444\u0435\u0440\u043C\u044B", kind: "farm" }, { to: 99999, name: "\u0421\u0442\u0430\u0440\u0430\u044F \u043C\u0435\u043B\u044C\u043D\u0438\u0446\u0430", kind: "mill" }], gate: { z: 760, type: "rail" } },
    { title: "\u0410\u044D\u0440\u043E\u043F\u043E\u0440\u0442 \u0438 \u043F\u043E\u0440\u0442", distance: 1940, sections: [{ to: 150, name: "\u0413\u0440\u0443\u0437\u043E\u0432\u044B\u0435 \u0442\u0435\u0440\u043C\u0438\u043D\u0430\u043B\u044B", kind: "industrial" }, { to: 330, name: "\u0410\u044D\u0440\u043E\u043F\u043E\u0440\u0442", kind: "airport" }, { to: 505, name: "\u0410\u0432\u0438\u0430\u0446\u0438\u043E\u043D\u043D\u044B\u0435 \u0430\u043D\u0433\u0430\u0440\u044B", kind: "airport" }, { to: 680, name: "\u0421\u043A\u043B\u0430\u0434\u0441\u043A\u043E\u0439 \u0440\u0430\u0439\u043E\u043D", kind: "industrial" }, { to: 860, name: "\u041F\u043E\u0440\u0442\u043E\u0432\u044B\u0435 \u043A\u0440\u0430\u043D\u044B", kind: "harbor" }, { to: 1040, name: "\u0421\u043B\u0443\u0436\u0435\u0431\u043D\u044B\u0435 \u0434\u043E\u0440\u043E\u0433\u0438", kind: "airport" }, { to: 1250, name: "\u041D\u043E\u0432\u044B\u0439 \u0434\u0435\u043B\u043E\u0432\u043E\u0439 \u0446\u0435\u043D\u0442\u0440", kind: "boulevard" }, { to: 1500, name: "\u0422\u0440\u0430\u043D\u0441\u043F\u043E\u0440\u0442\u043D\u044B\u0439 \u0443\u0437\u0435\u043B", kind: "industrial" }, { to: 99999, name: "\u0410\u044D\u0440\u043E\u043F\u043E\u0440\u0442: \u0434\u0438\u0441\u043F\u0435\u0442\u0447\u0435\u0440\u0441\u043A\u0430\u044F", kind: "airport" }], gate: { z: 770, type: "bridge" } }
  ];
  const urbanKinds = /* @__PURE__ */ new Set(["town", "rail", "market", "boulevard", "plaza", "industrial", "airport", "coasttown"]);
  const waterKinds = /* @__PURE__ */ new Set(["river", "harbor", "coast", "beach", "cliff"]);
  const snowyKinds = /* @__PURE__ */ new Set(["snowtown", "snowforest", "snowrock", "ski"]);
  const desertKinds = /* @__PURE__ */ new Set(["deserttown", "desert", "canyon", "oasis"]);
  function section(track, z, free = false) {
    if(rallyView) return {name:rallyView.rallyTrack,kind:rallyThemes[rallyView.rallyTrackId].kind};
    if (free) {
      const kinds = ["town", "boulevard", "market", "park", "plaza"];
      return { name: "\u0413\u043E\u0440\u043E\u0434\u0441\u043A\u0430\u044F \u0443\u043B\u0438\u0446\u0430", kind: kinds[mod(Math.floor(z / 180), kinds.length)] };
    }
    ;
    return routes[track].sections.find((s) => z < s.to) || routes[track].sections.at(-1);
  }
  function center(track, z, branch = 0, free = false) {
    if(rallyView){let c=rallyThemes[rallyView.rallyTrackId],p=2*Math.PI*z/rallyView.rallyLapLen;
      return c.amp*Math.sin(p*c.wave)+c.amp*.23*Math.sin(p*3+c.wave)+2*Math.sin(p*5);
    }
    if (free) return 5 * Math.sin((z + branch * 12) / 65) + 2 * Math.sin((z + branch * 6) / 31);
    const amp = [15, 9, 24, 18, 23, 20, 13, 9][track], wave = [66, 89, 74, 56, 94, 69, 62, 79][track];
    return amp * Math.sin(z / wave) + amp * 0.3 * Math.sin(z / (wave * 0.46)) + 2.6 * Math.sin(z / 23 + track);
  }
  function grade(track, z, free) {
    if(rallyView){let c=rallyThemes[rallyView.rallyTrackId],p=2*Math.PI*z/rallyView.rallyLapLen;return c.grade*(Math.sin(p*2)+.32*Math.sin(p*4));}
    if (free) return 0;
    let a = [0.35, 0.17, 2.1, 1.3, 1.5, 2.2, 0.7, 0.2][track];
    return a * Math.sin(z / 95) + a * 0.35 * Math.sin(z / 34);
  }
  function project(s, z, x = 0) {
    var _a, _b, _c, _d;
    const d = z - (s.pos - PD), heading = (center(s.track, s.pos + 1, (_a = s.branchVisual) != null ? _a : s.branch, s.free) - center(s.track, s.pos - 1, (_b = s.branchVisual) != null ? _b : s.branch, s.free)) / 2;
    const base = center(s.track, s.pos, (_c = s.branchVisual) != null ? _c : s.branch, s.free) - heading * PD;
    const dx = center(s.track, z, (_d = s.branchVisual) != null ? _d : s.branch, s.free) - base - heading * d + x - (s.camX || 0) - cameraSide + cameraYaw * (d - PD);
    let factor = F / Math.max(d, 0.1);
    let dy = grade(s.track, z, s.free) - grade(s.track, s.pos, s.free);
    return { x: W * 0.5 + dx * factor, y: HY + (CAMH - dy) * factor, k: factor, d };
  }
  const styles = {
    village: { wide: 0.48, edge: 1.55, verge: "#b3a087", road: "#666d6c", paint: "#efefdd", side: "grass" },
    farm: { wide: 0.18, edge: 2.6, verge: "#c5a77c", road: "#656663", paint: "#edebcf", side: "field" },
    river: { wide: 0.1, edge: 1, verge: "#969e8d", road: "#535f65", paint: "#f0f3e5", side: "bank" },
    harbor: { wide: 0.65, edge: 2.55, verge: "#adafa5", road: "#59636a", paint: "#f4d96b", side: "port" },
    woods: { wide: 0, edge: 1.6, verge: "#796e52", road: "#5c6262", paint: "#edece0", side: "forest" },
    tunnel: { wide: 0, edge: 0.65, verge: "#8b9292", road: "#5a6468", paint: "#e3e3d6", side: "rock" },
    castlepark: { wide: 0.3, edge: 3.1, verge: "#9e9a87", road: "#636869", paint: "#ecede3", side: "garden" },
    town: { wide: 0.4, edge: 4.7, verge: "#b4b1a6", road: "#5f6568", paint: "#ecece5", side: "city" },
    market: { wide: 0.55, edge: 5.4, verge: "#af9a83", road: "#686a69", paint: "#faf8e0", side: "city" },
    park: { wide: 0.3, edge: 3.6, verge: "#c7b9a2", road: "#5c6767", paint: "#eeefdd", side: "garden" },
    rail: { wide: 0.3, edge: 3, verge: "#89887a", road: "#595f62", paint: "#f0d76b", side: "industrial" },
    boulevard: { wide: 1.28, edge: 5.65, verge: "#a6aeaa", road: "#555e66", paint: "#ececed", side: "city" },
    plaza: { wide: 1, edge: 6.7, verge: "#c6beae", road: "#6b6d6c", paint: "#f5f2e7", side: "plaza" },
    industrial: { wide: 1.6, edge: 5.7, verge: "#9a9d97", road: "#565e60", paint: "#f3d170", side: "industrial" },
    airport: { wide: 1.7, edge: 6.4, verge: "#a4a8a4", road: "#555e66", paint: "#f3d76f", side: "airport" },
    alpine: { wide: 0.05, edge: 1.85, verge: "#969789", road: "#5c6366", paint: "#ecece4", side: "mountain" },
    mountain: { wide: 0, edge: 1, verge: "#99978c", road: "#5f6669", paint: "#f2f1e8", side: "mountain" },
    lookout: { wide: 0.42, edge: 2.4, verge: "#a5a18e", road: "#5f6769", paint: "#eee9dc", side: "mountain" },
    coasttown: { wide: 0.65, edge: 4.9, verge: "#d5b894", road: "#656b6d", paint: "#fff3df", side: "promenade" },
    coast: { wide: 0.28, edge: 2.35, verge: "#d1bea1", road: "#65686c", paint: "#fff0df", side: "promenade" },
    cliff: { wide: 0, edge: 1.25, verge: "#b6ad98", road: "#687072", paint: "#f7f0e2", side: "mountain" },
    beach: { wide: 0.22, edge: 2.9, verge: "#ddc6a0", road: "#6f7473", paint: "#fff6e4", side: "promenade" },
    deserttown: { wide: 0.38, edge: 3.7, verge: "#c5a279", road: "#82736a", paint: "#f2d89e", side: "sand" },
    desert: { wide: 0, edge: 3, verge: "#bc9b71", road: "#766c65", paint: "#f8d994", side: "sand" },
    canyon: { wide: 0, edge: 1.5, verge: "#af8161", road: "#746a65", paint: "#f8d994", side: "mountain" },
    oasis: { wide: 0.22, edge: 3.3, verge: "#bb9f78", road: "#706e61", paint: "#f5e5bb", side: "garden" },
    snowtown: { wide: 0.24, edge: 3, verge: "#d0dce1", road: "#596770", paint: "#f9e9af", side: "snow" },
    snowforest: { wide: 0, edge: 2.1, verge: "#dce4e7", road: "#63717b", paint: "#f7e6ac", side: "snow" },
    snowrock: { wide: 0, edge: 1.2, verge: "#c5d5db", road: "#65737d", paint: "#f9e7a9", side: "snow" },
    ski: { wide: 0.35, edge: 4.2, verge: "#d6e0e5", road: "#586a76", paint: "#f5e4ad", side: "snow" },
    orchard: { wide: 0.1, edge: 2.8, verge: "#9a7652", road: "#696760", paint: "#ece3cb", side: "field" },
    mill: { wide: 0.14, edge: 3.4, verge: "#bc9f74", road: "#62665e", paint: "#eee4cb", side: "field" }
  };
  function profile(s, z) {
    if(s.rally){let c=rallyThemes[s.rallyTrackId];return Object.assign({},styles[c.kind]||styles.woods,{wide:.25,edge:1.2,road:c.road,verge:c.verge,paint:"#d8cbb180"});}
    return styles[section(s.track, z, s.free).kind] || styles.village;
  }
  const widthMemo = /* @__PURE__ */ new Map();
  function widthProfile(s, z, key) {
    let step = 4, z0 = Math.floor(z / step) * step, t = (z - z0) / step;
    function at(n) {
      let k = s.track + "|" + s.free + "|" + (s.rallyTrackId||"") + "|" + key + "|" + n;
      if (widthMemo.has(k)) return widthMemo.get(k);
      let total = 0, sum = 0;
      for (let i = -5; i <= 5; i++) {
        let w = 6 - Math.abs(i);
        total += profile(s, n + i * step)[key] * w;
        sum += w;
      }
      if (widthMemo.size > 28e3) widthMemo.clear();
      let value = total / sum;
      widthMemo.set(k, value);
      return value;
    }
    return lerp(at(z0), at(z0 + step), t);
  }
  function roadWidth(s, z) {
    return ROAD + widthProfile(s, z, "wide");
  }
  function edgeWidth(s, z) {
    return roadWidth(s, z) + widthProfile(s, z, "edge");
  }
  function gateClear(s, z, pad = 20) {
    return s.gate && Math.abs(z - s.gate.z) < pad;
  }
  function destinationNear(s, z, pad = 15) {
    return s.stage !== "drive" && s.stage !== "chase" && Number.isFinite(s.destinationZ) && Math.abs(z - s.destinationZ) < pad;
  }
  let envSeed = 1;
  function rnd() {
    envSeed = envSeed * 1664525 + 1013904223 >>> 0;
    return envSeed / 4294967296;
  }
  const propDefs = { lighthouse: [5.5, 12], coastalhouse: [8, 6], lifeguard: [4, 4.2], palm: [4, 7], cactus: [2, 3], adobe: [8, 5.5], archrock: [15, 10], fuelstop: [10, 5.5], snowpine: [5, 9], windmill: [6, 10], hangar: [14, 8], tower: [6, 15], oak2: [5.5, 7.4], birch: [4.3, 6.8], firgroup: [5.8, 8.3], shrub: [1.9, 1.4], cottage: [6.5, 5.1], timber: [6.6, 6], wall: [5, 1.1], fence: [5.4, 1.2], castle2: [18, 15], barn: [6.7, 4.8], boulders: [3.8, 2], sign: [1.8, 2.4], apartment: [8.9, 10], brick: [8.5, 9.1], glass: [10, 5.6], bakery: [7, 4.1], busstop: [3.5, 2.7], trafficlight: [0.85, 3.8], bench: [2.3, 1.1], planter: [1.3, 2.2], roadworks: [2.2, 1.1], crosssign: [0.85, 2.7], van: [4.6, 2.2], tram: [6.7, 3.1], rock2: [5.8, 3.8], rock3: [6.3, 4], pines2: [6.1, 8.4], flowers: [1.8, 0.7], chalet: [7.1, 6], guardrail: [4.2, 1], chevron: [1, 1.7], lookout: [4.8, 3.6], pine: [4.2, 7.3], tree: [5.2, 6.3], castle: [15, 13], building: [8.5, 9], rock: [3.6, 2.5], police_station: [8.8, 6.8], hospital: [10.5, 6.2], fire_station: [9.3, 7.5], crane: [8.5, 10], streetlight: [1, 3.2], roadworks: [2.2, 1.1] };
  const choices = { farm: ["barn", "fence", "timber", "cottage", "oak2", "wall", "flowers", "windmill"], castlepark: ["castle2", "wall", "oak2", "birch", "bench", "flowers", "fence"], market: ["bakery", "busstop", "apartment", "planter", "bench", "brick", "van", "trafficlight"], boulevard: ["glass", "apartment", "streetlight", "planter", "bench", "trafficlight", "birch"], plaza: ["bakery", "glass", "planter", "bench", "castle2", "wall", "oak2"], industrial: ["hangar", "hangar", "wirefence", "roadworks", "van", "tower", "fuelstop"], airport: ["hangar", "tower", "fuelstop", "wirefence", "roadworks", "streetlight"], coasttown: ["coastalhouse", "palm", "coastalhouse", "bakery", "wall", "planter", "fuelstop"], coast: ["palm", "coastalhouse", "lighthouse", "flowers", "wall", "boulders"], cliff: ["rock2", "archrock", "boulders", "lighthouse", "palm", "lookout"], beach: ["palm", "lifeguard", "coastalhouse", "flowers", "boulders"], deserttown: ["adobe", "fuelstop", "cactus", "boulders", "wall"], desert: ["cactus", "rock3", "boulders", "adobe"], canyon: ["archrock", "rock2", "rock3", "cactus", "boulders"], oasis: ["palm", "adobe", "wall", "flowers", "fuelstop"], snowtown: ["chalet", "snowpine", "timber", "fence", "streetlight"], snowforest: ["snowpine", "snowpine", "rock3", "snowpine", "fence"], ski: ["chalet", "snowpine", "lookout", "fence", "streetlight"], snowrock: ["snowpine", "rock2", "rock3", "chevron", "boulders"], orchard: ["oak2", "birch", "fence", "flowers", "shrub", "cottage"], mill: ["windmill", "barn", "timber", "oak2", "fence", "flowers"], lookout: ["lookout", "guardrail", "boulders", "chalet", "pine", "sign"], village: ["cottage", "timber", "barn", "oak2", "fence", "shrub", "wall", "birch", "cottage", "flowers"], river: ["birch", "oak2", "shrub", "boulders", "flowers", "fence", "sign"], harbor: ["wall", "warehouse", "roadworks", "oak2", "boulders", "sign"], woods: ["firgroup", "birch", "oak2", "pines2", "shrub", "boulders", "pine", "flowers"], tunnel: ["rock2", "firgroup", "rock3", "pine", "chevron", "boulders", "shrub"], town: ["apartment", "brick", "glass", "bakery", "planter", "streetlight", "busstop", "bench", "tree", "crosssign", "wall", "trafficlight"], park: ["oak2", "birch", "bench", "shrub", "flowers", "planter", "fence", "streetlight"], rail: ["wall", "roadworks", "oak2", "barn", "streetlight", "fence", "sign"], alpine: ["chalet", "timber", "oak2", "pines2", "flowers", "boulders", "fence"], mountain: ["rock2", "pines2", "rock3", "firgroup", "flowers", "lookout", "boulders", "chevron"] };
  function makeProps(track, role, free = false, variant = 0) {
    var _a, _b, _c;
    let props = [];
    envSeed = 7289 + track * 325 + variant * 127;
    let length = free ? 2400 : routes[track].distance + 420;
    let base = ["police_station", "hospital", "fire_station"][role];
    props.push({ z: 27, x: 10.4, name: base, w: 10, h: 7, tag: "base" });
    props.push({ z: 18, x: -9, name: "fence", w: 5.2, h: 1.2 });
    let last = {}, lastAt = {}, lastBuilding = {};
    for (let z = 14; z < length; z += 4.5 + rnd() * 4) {
      const sk = section(track, z, free).kind;
      let gate = routes[track].gate;
      if (gate && Math.abs(z - gate.z) < (gate.type === "bridge" ? 52 : 30) && !free) continue;
      let tun = routes[track].tunnel;
      if (tun && z > tun[0] - 13 && z < tun[1] + 13 && !free) continue;
      for (let side of [-1, 1]) {
        if (rnd() < 0.045) continue;
        let list = choices[sk] || choices.village;
        let name = list[Math.floor(rnd() * list.length)];
        if (sk === "town" && Math.floor(z / 21) % 3 !== 2) {
          const blocks = ["apartment", "brick", "glass", "bakery", "building"];
          name = blocks[mod(Math.floor(z / 21) + (side === 1 ? 2 : 0), 5)];
        }
        if (sk === "woods") name = ["firgroup", "birch", "pine", "pines2"][mod(Math.floor(z / 6) + (side === 1 ? 2 : 0), 4)];
        if (name === "warehouse") name = "barn";
        if (["lighthouse", "tower", "windmill", "castle2", "archrock", "crane"].includes(name)) {
          let alt = { lighthouse: "palm", tower: "hangar", windmill: "barn", castle2: "wall", archrock: "rock2", crane: "hangar" };
          name = alt[name];
        }
        if (name === last[side] || z - ((_a = lastAt[name + side]) != null ? _a : -100) < 28) {
          let options = list.filter((n) => !["lighthouse", "tower", "windmill", "castle2", "archrock", "crane", name].includes(n));
          if (options.length) name = options[Math.floor(rnd() * options.length)];
        }
        last[side] = name;
        const building = /cottage|timber|barn|apartment|brick|glass|bakery|chalet|coastalhouse|adobe|hangar|building|fuelstop/.test(name);
        if (building) {
          const spacing = urbanKinds.has(sk) ? 17 : 34;
          if (z - ((_b = lastBuilding[side]) != null ? _b : -100) < spacing || !urbanKinds.has(sk) && Math.floor(z / 43) % 3 === 1) {
            name = sk === "farm" || sk === "orchard" || sk === "mill" ? "fence" : sk === "snowtown" ? "snowpine" : desertKinds.has(sk) ? "cactus" : sk === "coasttown" ? "palm" : urbanKinds.has(sk) ? "planter" : "oak2";
          } else {
            lastBuilding[side] = z;
            if (["town", "boulevard", "market", "plaza"].includes(sk)) {
              let blocks = ["brick", "glass", "apartment", "building", "bakery"];
              name = blocks[mod(Math.floor(z / 17) + track + (side > 0 ? 2 : 0), blocks.length)];
            }
          }
        }
        lastAt[name + side] = z;
        if (!propDefs[name]) name = "oak2";
        let [w, h] = propDefs[name], sc = 0.83 + rnd() * 0.3;
        w *= sc;
        h *= sc;
        let style = styles[sk] || styles.village;
        let margin = ROAD + style.wide + w * 0.5 + Math.max(1, style.edge * 0.5) + rnd() * 2.2;
        if (building && urbanKinds.has(sk)) margin = Math.max(margin, ROAD + style.wide + style.edge + w * 0.45);
        if (waterKinds.has(sk) && side < 0) margin = Math.max(margin, 49 + w * 0.5 + 2);
        if (name === "castle" || name === "castle2") margin += 9;
        if (name === "trafficlight" || name === "streetlight" || name === "crosssign" || name === "sign" || name === "chevron") margin = ROAD + 1.4;
        if (sk === "town" && /apartment|brick|glass|bakery/.test(name)) margin = ROAD + style.wide + style.edge + w * 0.5;
        if (z < 36 && side > 0 && name !== "sign") continue;
        props.push({ z: z + (rnd() - 0.5) * 5, x: side * margin, name, w, h });
        if (!(waterKinds.has(sk) && side < 0) && !building && (rnd() < 0.6 && !urbanKinds.has(sk) && !desertKinds.has(sk) || rnd() < 0.22 && urbanKinds.has(sk))) {
          let n = snowyKinds.has(sk) ? "snowpine" : waterKinds.has(sk) && track === 3 ? "palm" : sk === "mountain" ? "pines2" : sk === "airport" || sk === "industrial" ? "hangar" : sk === "coasttown" ? "coastalhouse" : urbanKinds.has(sk) ? "apartment" : "oak2";
          let [ww, hh] = propDefs[n];
          props.push({ z: z + 4, x: side * (margin + w * 0.7 + 2.7), name: n, w: ww, h: hh });
        }
      }
    }
    for (let z = 18; z < length; z += 7) {
      let kind = section(track, z, free).kind;
      let gt = routes[track].gate, tn = routes[track].tunnel;
      if (!free && (gt && Math.abs(z - gt.z) < (gt.type === "bridge" ? 52 : 22) || tn && z > tn[0] - 10 && z < tn[1] + 10)) continue;
      for (let side of [-1, 1]) {
        let i = Math.floor(z / 7), n = urbanKinds.has(kind) ? ["streetlight", "planter", "bench", "crosssign", "streetlight"][i % 5] : desertKinds.has(kind) ? ["cactus", "reflector", "boulders", "sign"][i % 4] : snowyKinds.has(kind) ? ["reflector", "snowpine", "fence", "rock3"][i % 4] : kind === "mountain" || kind === "alpine" || kind === "cliff" ? ["reflector", "chevron", "guardrail", "boulders"][i % 4] : ["fence", "flowers", "shrub", "reflector", "flowers"][i % 5];
        if (waterKinds.has(kind) && side < 0) n = "reflector";
        let [ww, hh] = propDefs[n] || [0.25, 1];
        let scale = n === "reflector" ? 1 : n === "snowpine" ? 0.45 : n === "boulders" ? 0.55 : n === "rock3" ? 0.4 : n === "shrub" ? 1.2 : n === "flowers" ? 1.5 : 1;
        ww *= scale;
        hh *= scale;
        props.push({ z: z + (side > 0 ? 4 : 0), x: side * (ROAD + (styles[kind] || styles.village).wide + 1.15 + ww / 2), name: n, w: ww, h: hh });
      }
    }
    if (!free) {
      let landmarks = [["castle2", 990], ["castle2", 1220], ["castle2", 955], ["lighthouse", 470], ["archrock", 840], ["snowpine", 1130], ["windmill", 400], ["tower", 395]];
      let [n, z] = landmarks[track];
      let [ww, hh] = propDefs[n];
      props.push({ z, x: 19 + ww / 2, name: n, w: ww * 1.25, h: hh * 1.25 });
      if (((_c = routes[track].gate) == null ? void 0 : _c.type) === "bridge") props.push({ z: routes[track].gate.z + 20, x: -33, name: "crane", w: 9, h: 11, tag: "crane" });
    }
    return props.sort((a, b) => a.z - b.z);
  }
  function bridgePose(e) {
    const active = e.wait > 0 && !e.done, f = active ? clamp(1 - e.wait / e.duration, 0, 1) : e.done ? 1 : 0;
    const lift = active ? clamp(Math.min(f / 0.2, (1 - f) / 0.2), 0, 1) * 0.74 : 0;
    return { active, f, lift, bx: active ? lerp(-36, 36, clamp((f - 0.2) / 0.6, 0, 1)) : e.done ? 36 : -36, transit: active && f >= 0.2 && f <= 0.8 };
  }
  function railPose(e) {
    let active = e.wait > 0 && !e.done, phase = active ? clamp(1 - e.wait / e.duration, 0, 1) : e.done ? 1 : 0;
    return { active, phase, closed: active ? clamp(Math.min(phase / 0.14, (1 - phase) / 0.16), 0, 1) : 0, tx: lerp(-38, 38, clamp((phase - 0.16) / 0.68, 0, 1)) };
  }
  function Renderer(c) {
    const g = c.getContext("2d", { alpha: false }), canvas = c;
    let quality = 0;
    function setQuality(q) {
      quality = q ? 1 : 0;
      resize();
    }
    function resize() {
      let cw=canvas.clientWidth||window.innerWidth,ch=canvas.clientHeight||window.innerHeight;let aspect = cw&&ch ? clamp(Math.max(cw,ch)/Math.min(cw,ch), 1.2, 2.65) : 16/9;
      W = Math.round(H * aspect);
      let w = Math.round(W * (quality ? 1 : 0.8)), h = quality ? 540 : 432;
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
    }
    resize();
    let texture = document.createElement("canvas");
    texture.width = 128;
    texture.height = 128;
    let tg = texture.getContext("2d");
    envSeed = 17;
    for (let j = 0; j < 3200; j++) {
      tg.fillStyle = rnd() > 0.5 ? "#b9bdbe13" : "#16213112";
      tg.fillRect(rnd() * 128, rnd() * 128, 1 + rnd() * 2, 1 + rnd() * 1.7);
    }
    let dirt = document.createElement("canvas");
    dirt.width = 128;
    dirt.height = 128;
    let dg = dirt.getContext("2d");
    envSeed = 18;
    for (let j = 0; j < 1200; j++) {
      dg.fillStyle = rnd() > 0.5 ? "#d1dca125" : "#2447231b";
      dg.fillRect(rnd() * 128, rnd() * 128, 1 + rnd() * 3, 1 + rnd() * 2.2);
    }
    function poly(p, color) {
      var _a, _b, _c, _d;
      g.fillStyle = color;
      g.beginPath();
      for (let i = 0; i < p.length; i++) {
        let q = p[i];
        i ? g.lineTo((_a = q.x) != null ? _a : q[0], (_b = q.y) != null ? _b : q[1]) : g.moveTo((_c = q.x) != null ? _c : q[0], (_d = q.y) != null ? _d : q[1]);
      }
      g.closePath();
      g.fill();
    }
    function line(p, color, width) {
      var _a, _b, _c, _d;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.lineWidth = width;
      g.strokeStyle = color;
      g.beginPath();
      for (let i = 0; i < p.length; i++) {
        let q = p[i];
        i ? g.lineTo((_a = q.x) != null ? _a : q[0], (_b = q.y) != null ? _b : q[1]) : g.moveTo((_c = q.x) != null ? _c : q[0], (_d = q.y) != null ? _d : q[1]);
      }
      g.stroke();
    }
    function ellipse(x, y, rx, ry, col) {
      if (rx <= 0 || ry <= 0) return;
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
    }
    function round(x, y, w, h, fill, r = 5) {
      g.fillStyle = fill;
      g.beginPath();
      if (g.roundRect) g.roundRect(x, y, w, h, r);
      else g.rect(x, y, w, h);
      g.fill();
    }
    function label(t, x, y, size, fill = "#fff", align = "center") {
      g.font = "800 " + size + "px system-ui, sans-serif";
      g.textAlign = align;
      g.fillStyle = fill;
      g.fillText(t, x, y);
    }
    function pic(n, x, y, w, h = null, rot = 0, alpha = 1, flip = false) {
      let im = asset(n);
      if (!im || w < 0.8) return;
      h = h || w * im.naturalHeight / im.naturalWidth;
      g.save();
      g.translate(x, y);
      if (rot) g.rotate(rot);
      if (flip) g.scale(-1, 1);
      g.globalAlpha *= alpha;
      g.drawImage(im, -w / 2, -h, w, h);
      g.restore();
    }
    const surfaceCache = {};
    function surface(n) {
      if (surfaceCache[n]) return surfaceCache[n];
      let im = asset(n);
      if (!im) return null;
      let a = document.createElement("canvas");
      a.width = 2048;
      a.height = 256;
      let ctx = a.getContext("2d");
      for (let y = 0; y < 2; y++) for (let x = 0; x < 16; x++) {
        ctx.save();
        ctx.translate(x * 128 + (x % 2 ? 128 : 0), y * 128 + (y % 2 ? 128 : 0));
        ctx.scale(x % 2 ? -1 : 1, y % 2 ? -1 : 1);
        ctx.drawImage(im, 0, 0, 128, 128);
        ctx.restore();
      }
      return surfaceCache[n] = a;
    }
    function texturePlane(s, name, tileM, alpha = 0.72) {
      let a = surface(name);
      if (!a) return;
      g.save();
      let step = quality ? 7 : 11;
      for (let y = HY + 25; y < H; y += step) {
        let d = CAMH * F / (y - HY);
        let k = F / d, z = s.pos - PD + d, width = Math.min(a.width - 256, W / (tileM * k) * 128);
        let q = project(s, z);
        let sourceX = mod((0 - q.x) / k, tileM) / tileM * 128;
        let sourceY = mod(z + (name === "water_tex" ? s.clock * 0.85 : 0), tileM) / tileM * 128;
        let d2 = CAMH * F / (y + step - HY);
        let sh = clamp(Math.abs(d - d2) / tileM * 128, 1, 128);
        g.globalAlpha = alpha * clamp((y - (HY + 25)) / 45, 0, 1);
        g.drawImage(a, sourceX, sourceY, width, sh, 0, y, W, step + 0.25);
      }
      g.restore();
    }
    const tintCache = {};
    function tint(name, color) {
      let im = asset(name);
      if (!im) return null;
      if (color === "white") return im;
      let key = name + color;
      if (tintCache[key]) return tintCache[key];
      if (Object.keys(tintCache).length > 20) delete tintCache[Object.keys(tintCache)[0]];
      let ca = document.createElement("canvas");
      ca.width = im.naturalWidth;
      ca.height = im.naturalHeight;
      let ctx = ca.getContext("2d");
      ctx.drawImage(im, 0, 0);
      ctx.globalCompositeOperation = "source-atop";
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, ca.width, ca.height * 0.67);
      return tintCache[key] = ca;
    }
    function background(s) {
      var _a;
      let k = section(s.track, s.pos, s.free).kind;
      let pano = asset(s.rally?"rally_"+s.rallyTrackId+"_pano":"pano" + s.track);
      let grad = g.createLinearGradient(0, 0, 0, HY + 15);
      grad.addColorStop(0, "#83c8ed");
      grad.addColorStop(1, "#e5f1ef");
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
      if (pano) {
        const iw = pano.naturalWidth, ih = pano.naturalHeight;
        let sw = iw * 0.83, shift = clamp(0.5 + (center(s.track, s.pos + 10, s.branch, s.free) - center(s.track, s.pos, (_a = s.branchVisual) != null ? _a : s.branch, s.free)) * 0.025, 0, 1);
        g.drawImage(pano, (iw - sw) * shift, 0, sw, ih, 0, 0, W, HY + 43);
      }
      let palette = s.track === 4 ? ["#cdb28a", "#ac8356"] : s.track === 5 ? ["#e1e9ed", "#bfcfd7"] : s.track === 3 ? ["#cabe8b", "#97985b"] : s.track === 7 ? ["#a8a99d", "#8a8b81"] : ["#a0b17a", "#66884a"];
      if(s.rally) palette=rallyThemes[s.rallyTrackId].bg;
      let g1 = g.createLinearGradient(0, HY, 0, H);
      g1.addColorStop(0, palette[0] + "00");
      g1.addColorStop(0.045, palette[0] + "80");
      g1.addColorStop(0.11, palette[0]);
      g1.addColorStop(1, palette[1]);
      g.fillStyle = g1;
      g.fillRect(0, HY, W, H - HY);
      texturePlane(s, s.rally?(s.rallyTrackId==="snow"?rallyThemes.snow.tex:s.rallyTrackId==="desert"?rallyThemes.desert.tex:"grass_tex"):s.track === 4 ? "gravel_tex" : s.track === 5 ? "paving_tex" : s.track === 7 ? "paving_tex" : "grass_tex", s.track === 4 ? 4.5 : 4.7, s.rally?.16:s.track === 5 ? 0.2 : 0.56);
      let haze = g.createLinearGradient(0, HY, 0, HY + 50);
      haze.addColorStop(0, "#a9b5a56e");
      haze.addColorStop(1, "#a9b5a500");
      g.fillStyle = haze;
      g.fillRect(0, HY, W, 50);
    }
    function band(s, z1, z2, l, r, fill) {
      poly([project(s, z1, l), project(s, z1, r), project(s, z2, r), project(s, z2, l)], fill);
    }
    function water(s, a, b, l, r) {
      let pts = [project(s, a, l), project(s, a, r), project(s, b, r), project(s, b, l)];
      poly(pts, "#4e9cb5");
      if (asset("water_tex")) {
        g.save();
        g.beginPath();
        pts.forEach((v, i) => i ? g.lineTo(v.x, v.y) : g.moveTo(v.x, v.y));
        g.closePath();
        g.clip();
        texturePlane(s, "water_tex", 7, 0.76);
        g.restore();
      }
    }
    function pathRoad(s, l, r) {
      let pts = [], other = [], n = quality ? 85 : 55;
      for (let i = 0; i <= n; i++) {
        let d = NEAR * Math.pow(FAR / NEAR, i / n), z = s.pos - PD + d;
        pts.push(project(s, z, typeof l === "function" ? l(z) : l));
        other.unshift(project(s, z, typeof r === "function" ? r(z) : r));
      }
      return pts.concat(other);
    }
    function treeBelt(s) {
      var _a;
      let cam = s.pos - PD, first = Math.ceil((cam + 45) / 17) * 17;
      for (let z = Math.floor((cam + FAR) / 17) * 17; z >= first; z -= 17) {
        let kind = section(s.track, z, s.free).kind;
        for (let side of [-1, 1]) {
          if (((_a = s.gate) == null ? void 0 : _a.type) === "bridge" && Math.abs(z - s.gate.z) < 53 || waterKinds.has(kind) && side < 0 || destinationNear(s, z, 26) && side > 0) continue;
          let seed = mod(Math.floor(z) * 37 + side * 21, 31), p = project(s, z, side * (19 + seed * 0.8)), n = snowyKinds.has(kind) ? "snowpine" : desertKinds.has(kind) ? seed % 3 ? "rock2" : "rock3" : kind === "industrial" || kind === "airport" ? ["hangar", "tower", "glass", "hangar"][seed % 4] : kind === "coasttown" ? "coastalhouse" : urbanKinds.has(kind) ? ["brick", "glass", "apartment", "bakery", "oak2", "building"][seed % 6] : s.track === 3 ? "palm" : s.track === 2 ? "firgroup" : "oak2";
          let [ww, hh] = propDefs[n];
          let fog = clamp((p.d - 35) / 260, 0.05, 0.8);
          pic(n, p.x, p.y, ww * p.k * (1.15 + seed * 0.018), hh * p.k * (1.15 + seed * 0.018), 0, 1 - fog * 0.65);
        }
      }
    }
    function terrain(s) {
      const cam = s.pos - PD, n = quality ? 100 : 60;
      for (let i = n - 1; i >= 0; i--) {
        let d1 = NEAR * Math.pow(FAR / NEAR, i / n), d2 = NEAR * Math.pow(FAR / NEAR, (i + 1) / n), a = cam + d1, b = cam + d2, z = (a + b) * 0.5, k = section(s.track, z, s.free).kind, pr = profile(s, z), rw = roadWidth(s, z), outer = rw + pr.edge;
        if (waterKinds.has(k)) {
          band(s, a, b, -48, -Math.max(8.7, outer + 0.5), "#3f90ab");
          band(s, a, b, -Math.max(8.9, outer + 0.7), -Math.max(8.1, outer - 0.1), "#b2c2a8");
          if (Math.sin(z * 0.7 + s.clock * 0.7) > 0.7) band(s, a, b, -23, -13, "#b3e4ed28");
        }
        for (let side of [-1, 1]) {
          band(s, a, b, side * rw, side * outer, pr.verge);
          let city = ["city", "plaza", "industrial", "airport", "promenade", "port"].includes(pr.side);
          if (city) {
            band(s, a, b, side * (rw + 0.14), side * (rw + 0.35), "#e7e5d7");
            band(s, a, b, side * (outer - 0.18), side * outer, "#757e78");
            if (Math.floor(z / 2) % 2 === 0) band(s, a, b, side * (rw + 0.47), side * (rw + 0.55), "#8f8e7c55");
            if (pr.side === "promenade") {
              band(s, a, b, side * (outer - 0.9), side * (outer - 0.72), "#8e7757");
              for (let j = 1; j <= 3; j++) band(s, a, b, side * (rw + j * 0.55), side * (rw + j * 0.55 + 0.08), "#b09d7c55");
            }
            if (pr.side === "city" && side > 0) {
              band(s, a, b, rw + 0.42, rw + 1.65, "#536c637b");
              band(s, a, b, rw + 1.65, rw + 1.73, "#e4e6d9");
            }
            if (pr.side === "industrial" || pr.side === "airport") {
              band(s, a, b, side * (rw + 0.7), side * (outer - 0.3), "#828d92");
              band(s, a, b, side * (rw + 0.7), side * (rw + 0.78), "#efc85e");
              if (Math.floor(z / 6) % 3 === 0) band(s, a, b, side * (rw + 1.1), side * (rw + 1.34), "#ecce71");
            }
          } else if (pr.side === "snow") {
            band(s, a, b, side * (rw + 0.4), side * (outer + 0.8), "#eff4f5");
            band(s, a, b, side * (outer + 0.7), side * (outer + 1.06), "#b3c5cb");
          } else if (pr.side === "field") {
            for (let row = 1; row <= 4; row++) band(s, a, b, side * (outer + row * 2.7), side * (outer + row * 2.7 + 0.26), row % 2 ? "#576d426e" : "#c6af7970");
          } else if (pr.side === "sand") {
            band(s, a, b, side * (outer + 0.5), side * (outer + 1.25), "#c5a27770");
            if (Math.floor(z / 4) % 2 === 0) band(s, a, b, side * (outer + 2.2), side * (outer + 2.45), "#ad8b6870");
          } else if (!waterKinds.has(k)) {
            band(s, a, b, side * outer, side * (outer + 0.4), "#a2a27a55");
          }
        }
      }
      let e = s.free ? null : routes[s.track].gate;
      if (e && e.type === "bridge" && e.z - s.pos < FAR && e.z - s.pos > -(PD + 70)) {
        let Z = e.z, pts = [], back = [], near = cam + NEAR;
        const reach = (z) => {
          let v = clamp(1 - Math.max(0, Math.abs(z - Z) - 9) / 32, 0, 1);
          return 5.7 + v * v * (52 + 5 * Math.sin(z * 0.12));
        };
        for (let z = Z - 41; z <= Z + 43; z += 2) {
          if (z < near) continue;
          pts.push(project(s, z, -48));
          back.unshift(project(s, z, reach(z)));
        }
        if (pts.length > 1) {
          let shape = pts.concat(back);
          poly(shape, "#4395af");
          g.save();
          g.beginPath();
          shape.forEach((v, i) => i ? g.lineTo(v.x, v.y) : g.moveTo(v.x, v.y));
          g.closePath();
          g.clip();
          texturePlane(s, "water_tex", 6.9, 0.78);
          g.restore();
          for (let z = Math.max(Z - 41, near); z < Z + 40; z += 2) {
            let x = reach(z), x2 = reach(z + 2);
            if (x > 7) poly([project(s, z, x - 0.55), project(s, z + 2, x2 - 0.55), project(s, z + 2, x2 + 0.12), project(s, z, x + 0.12)], "#bec5ab79");
          }
        }
        band(s, e.z + 15, e.z + 27, -41, -23, "#899891");
        band(s, e.z + 15, e.z + 16, -41, -23, "#5e716b");
        for (let x = -39; x < -24; x += 4) band(s, e.z + 17, e.z + 19, x, x + 0.28, "#d7c78c");
      }
    }
    function footprints(s) {
      for (let p of s.props) {
        let z = p.z;
        if (z - s.pos > FAR || z < s.pos - PD + NEAR + 3 || destinationNear(s, z, 14) && p.x > 0) continue;
        let main = /station|hospital|apartment|brick|glass|bakery|cottage|timber|barn|chalet|building|hangar|fuelstop/.test(p.name);
        if (!main) continue;
        let k = section(s.track, z, s.free).kind, side = Math.sign(p.x);
        if (waterKinds.has(k) && side < 0) continue;
        let a = Math.max(s.pos - PD + NEAR, z - p.w * 0.38), b = z + p.w * 0.5, from = side * (Math.abs(p.x) - p.w * 0.55), to = p.x + side * p.w * 0.55;
        band(s, a, b, from, to, urbanKinds.has(k) ? "#adaaa1" : "#a097845c");
        if (!urbanKinds.has(k)) band(s, z - 0.72, z + 0.72, side * roadWidth(s, z), p.x, "#c9b7979c");
      }
    }
    function riverTexture(s) {
      if (s.free) return;
      let cam = s.pos - PD, previous = 0;
      for (let sec of routes[s.track].sections) {
        let aa = Math.max(cam + NEAR, previous), bb = Math.min(cam + FAR, sec.to);
        previous = sec.to;
        if (!waterKinds.has(sec.kind) || bb <= aa) continue;
        let L = [], R = [];
        for (let i = 0; i <= 24; i++) {
          let z = lerp(aa, bb, i / 24);
          L.push(project(s, z, -48));
          R.unshift(project(s, z, -8.6));
        }
        let pts = L.concat(R);
        g.save();
        g.beginPath();
        pts.forEach((v, i) => i ? g.lineTo(v.x, v.y) : g.moveTo(v.x, v.y));
        g.closePath();
        g.clip();
        texturePlane(s, "water_tex", 7, 0.78);
        g.restore();
      }
    }
    function roadDetail(s) {
      let cam = s.pos - PD;
      for (let lane of [-1, 0, 1]) {
        let x = LANE * lane;
        for (let tyre of [-0.68, 0.68]) poly(pathRoad(s, x + tyre - 0.14, x + tyre + 0.14), "#12191a17");
      }
      for (let z = Math.ceil((cam + NEAR) / 9) * 9; z < cam + FAR; z += 9) {
        let p = project(s, z), q = project(s, z + 1);
        if (p.d < NEAR || q.d > FAR || gateClear(s, z, 16)) continue;
        let sk = section(s.track, z, s.free).kind, pr = profile(s, z), rw = roadWidth(s, z), i = Math.floor(z / 9);
        if (["town", "market", "plaza", "boulevard"].includes(sk) && i % 11 === 5) {
          for (let j = 0; j < 7; j++) {
            let l = -4.5 + j * 1.35;
            band(s, z, z + 2.15, l, l + 0.65, "#efeee7df");
          }
          for (let side of [-1, 1]) band(s, z - 0.95, z, side * rw, side * (rw + 0.8), "#eeeee3");
        } else if (pr.side === "airport" || pr.side === "industrial" || pr.side === "port") {
          for (let side of [-1, 1]) {
            band(s, z, z + 3.4, side * (ROAD + 0.28), side * (rw - 0.08), "#d9b74d24");
            line([project(s, z, side * (rw - 0.35)), project(s, z + 3, side * (rw - 0.9))], "#efd164", Math.max(0.7, p.k * 0.04));
          }
        } else if (i % 4 === 0) {
          let l = mod(Math.floor(z * 37), 7) - 3.5;
          band(s, z, z + 0.43, l, l + 0.78, "#303a3e45");
        }
        if (pr.side === "city" && i % 7 === 2) {
          let q2 = project(s, z, roadWidth(s, z) + 1.08);
          if (q2.k > 4) {
            ellipse(q2.x, q2.y - q2.k * 0.16, q2.k * 0.24, q2.k * 0.24, "#eef5e5bb");
            ellipse(q2.x + q2.k * 0.51, q2.y - q2.k * 0.16, q2.k * 0.24, q2.k * 0.24, "#eef5e5bb");
            line([[q2.x, q2.y - q2.k * 0.16], [q2.x + q2.k * 0.26, q2.y - q2.k * 0.56], [q2.x + q2.k * 0.51, q2.y - q2.k * 0.16]], "#f6f7ec", Math.max(0.7, q2.k * 0.04));
          }
        }
        if (pr.side === "snow") for (let side of [-1, 1]) band(s, z, z + 1.8, side * (rw - 0.2), side * (rw + 0.3), "#e4edf0bb");
      }
    }
    function shoulderTexture(s) {
      g.save();
      g.beginPath();
      for (let side of [-1, 1]) {
        let pts = pathRoad(s, (z) => side * roadWidth(s, z), (z) => side * edgeWidth(s, z));
        pts.forEach((v, i) => i ? g.lineTo(v.x, v.y) : g.moveTo(v.x, v.y));
        g.closePath();
      }
      g.clip();
      texturePlane(s, s.track === 5 || s.track === 1 || s.track === 7 ? "paving_tex" : "gravel_tex", 4.3, 0.24);
      g.restore();
    }
    function road(s) {
      let r = pathRoad(s, (z) => -roadWidth(s, z), (z) => roadWidth(s, z)), cam = s.pos - PD, n = quality ? 72 : 46;
      poly(r, "#646b6d");
      for (let i = n - 1; i >= 0; i--) {
        let a = cam + NEAR * Math.pow(FAR / NEAR, i / n), b = cam + NEAR * Math.pow(FAR / NEAR, (i + 1) / n), z = (a + b) / 2;
        let color = profile(s, z).road;
        poly([project(s, a, -roadWidth(s, a)), project(s, a, roadWidth(s, a)), project(s, b, roadWidth(s, b)), project(s, b, -roadWidth(s, b))], color);
      }
      g.save();
      g.beginPath();
      r.forEach((v, i) => i ? g.lineTo(v.x, v.y) : g.moveTo(v.x, v.y));
      g.closePath();
      g.clip();
      texturePlane(s, s.rally?rallyThemes[s.rallyTrackId].tex:"asphalt_tex", 3.3, s.rally?.65:.62);
      g.restore();
      if(!s.rally)roadDetail(s);
      if(s.rally){
        for(let lap=0;lap<=2;lap++){
          let z=lap*s.rallyLapLen;
          if(z>cam+NEAR && z<cam+FAR)for(let i=0;i<10;i++)for(let row=0;row<2;row++){
            let x=-roadWidth(s,z)+i*roadWidth(s,z)*.2;
            band(s,z+row*.65,z+(row+1)*.65,x,x+roadWidth(s,z)*.2,(i+row)%2?"#293437":"#f5f3e7");
          }
        }
        for(let lane of [-1,0,1])for(let wheel of [-.68,.68]){
          let x=lane*LANE+wheel;
          poly(pathRoad(s,x-.14,x+.14),s.rallyTrackId==="snow"?"#4d667130":s.rallyTrackId==="mud"?"#49332340":"#685b3d19");
        }
        // Rally ribbon and safety marker posts, not normal painted traffic lanes.
        for(let side of [-1,1])for(let z=Math.ceil((cam+NEAR)/9)*9;z<cam+FAR;z+=9){
          band(s,z,z+3,side*(roadWidth(s,z)-.04),side*(roadWidth(s,z)+.17),Math.floor(z/9)%2?"#f5f0d7":"#bc5940");
        }
        return;
      }
      let start = Math.floor((cam + NEAR) / 6) * 6;
      for (let z = start; z < cam + FAR; z += 6) {
        let a = clamp(z, cam + NEAR, cam + FAR), b = clamp(z + 3, cam + NEAR, cam + FAR);
        if (b <= a) continue;
        let pr = profile(s, z);
        for (let l of [-1.6, 1.6]) band(s, a, b, l - 0.055, l + 0.055, pr.paint);
      }
      for (let side of [-1, 1]) {
        poly(pathRoad(s, (z) => side * (roadWidth(s, z) - 0.13) - 0.045, (z) => side * (roadWidth(s, z) - 0.13) + 0.045), s.track === 4 || s.track === 5 ? "#e9d8a0" : "#e9e9df");
        if (s.track === 1 || s.track === 7) poly(pathRoad(s, (z) => side * (ROAD + 0.04), (z) => side * (ROAD + 0.12)), "#edca5daa");
      }
      if (s.free) {
        let j = s.streetEnd;
        if (j > s.pos - 4 && j < s.pos + FAR) {
          let a = j - 4, b = j + 4;
          for (let t of [-1, 1]) if (s.turnAllowed(t)) {
            band(s, a, b, t * roadWidth(s, j), t * 36, "#646d72");
            for (let v = 0; v < 4; v++) band(s, a + 0.3 + v * 1.1, a + 0.6 + v * 1.1, t * 8, t * 10, "#eee8db");
          }
          for (let q = 0; q < 7; q++) {
            let l = -4.5 + q * 1.35;
            band(s, j - 5, j - 4.1, l, l + 0.65, "#dfe0d4");
          }
        }
      }
      parkingBay(s);
    }
    function parkingBay(s) {
      if (!Number.isFinite(s.destinationZ) || s.stage === "chase" || s.stage === "drive" || s.mode === "menu") return;
      let z = s.destinationZ, cam = s.pos - PD;
      if (z - cam < NEAR - 18 || z - cam > FAR + 12) return;
      let a = Math.max(cam + NEAR, z - 15), b = z + 8;
      if (b <= a) return;
      let outer = 9.8, rw = roadWidth(s, z);
      poly([project(s, a, rw - 0.3), project(s, Math.max(a, z - 9), outer), project(s, b, outer), project(s, b + 4, rw), project(s, b + 4, rw - 0.3)], "#697578");
      for (let zz = z - 9; zz < z + 8; zz += 3) {
        if (zz < cam + NEAR) continue;
        line([project(s, zz, outer - 0.2), project(s, zz + 1.6, outer - 0.2)], "#f5cb59", Math.max(1, project(s, zz).k * 0.05));
      }
      let l = project(s, z, 6.6);
      if (l.d > NEAR && l.d < 80) {
        ellipse(l.x, l.y, l.k * 0.68, l.k * 0.16, "#65f6a991");
        let c2 = project(s, z - 2, 6.6);
        ellipse(c2.x, c2.y, c2.k * 0.62, c2.k * 0.14, "#5cf18aaa");
      }
    }
    function roadside(s) {
      let cam = s.pos - PD, first = Math.floor((cam + NEAR) / 5) * 5, rail2 = [];
      for (let z = first; z < cam + FAR; z += 5) {
        let kind = section(s.track, z, s.free).kind, pr = profile(s, z);
        if (!["river", "harbor", "mountain", "tunnel", "alpine", "cliff", "canyon", "snowrock", "coast", "beach", "lookout"].includes(kind) || gateClear(s, z, 15) || destinationNear(s, z, 18)) continue;
        for (let side of waterKinds.has(kind) ? [-1] : [-1, 1]) {
          let a = Math.max(cam + NEAR, z), b = Math.min(cam + FAR, z + 5);
          if (b <= a) continue;
          let x = side * (roadWidth(s, a) + 0.72), p = project(s, a, x), q = project(s, b, side * (roadWidth(s, b) + 0.72));
          rail2.push({ p, q, side, pr });
        }
      }
      for (let i = rail2.length - 1; i >= 0; i--) {
        let { p, q, side, pr } = rail2[i], h = p.k * 0.66, k = q.k * 0.66, stone = pr.side === "mountain" && (s.track === 2 || s.track === 4);
        if (stone) {
          poly([p, q, { x: q.x, y: q.y - k }, { x: p.x, y: p.y - h }], s.track === 4 ? "#a48a6f" : "#a9aca5");
          line([{ x: p.x, y: p.y - h }, { x: q.x, y: q.y - k }], "#dbd6ca", Math.max(1, p.k * 0.08));
        } else {
          line([{ x: p.x, y: p.y - h }, { x: q.x, y: q.y - k }], "#bfc4bf", Math.max(1, p.k * 0.095));
          line([{ x: p.x, y: p.y - h }, { x: p.x, y: p.y }], "#7a817d", Math.max(1, p.k * 0.06));
        }
      }
    }
    function prop(s, p) {
      var _a;
      let sk = section(s.track, p.z, s.free).kind;
      if (destinationNear(s, p.z, 17) && p.x > 0 && p.tag !== "base") return;
      if (((_a = s.gate) == null ? void 0 : _a.type) === "bridge" && Math.abs(p.z - s.gate.z) < 50 && p.tag !== "crane") return;
      if (waterKinds.has(sk) && p.x < -8.6 && p.x > -49 && p.tag !== "crane") return;
      let q = project(s, p.z, p.x);
      if (q.d < NEAR || q.d > FAR || q.y > H + 170) return;
      let im = asset(p.name);
      if (!im) return;
      let ar = im ? im.naturalWidth / im.naturalHeight : p.w / p.h;
      let h = Math.min(p.h * q.k, p.w * q.k / ar), w = h * ar;
      if (q.x + w / 2 < -30 || q.x - w / 2 > W + 30 || h < 2) return;
      let fog = clamp((q.d - 85) / 180, 0, 0.68);
      if (w > 12 && h > 8) {
        let sh = w * 0.43;
        ellipse(q.x + w * 0.12, q.y + 1, sh, Math.max(0.7, w * 0.085), "rgba(22,33,24," + 0.17 * (1 - fog) + ")");
        ellipse(q.x, q.y + 0.7, w * 0.31, Math.max(0.45, w * 0.045), "rgba(22,29,25," + 0.16 * (1 - fog) + ")");
      }
      let sway = /tree|oak|birch|fir|pine|shrub/.test(p.name) ? Math.sin(s.clock * 0.7 + p.z) * 0.012 : 0;
      pic(p.name, q.x, q.y, w, h, sway, 1 - fog * 0.65);
      if (p.name === "sign" && w > 26) {
        label(section(s.track, p.z + 45, s.free).name.split(" ")[0], q.x, q.y - h * 0.73, clamp(w * 0.12, 5, 13), "#f0f3db");
        label("\u041F\u0423\u0422\u042C", q.x, q.y - h * 0.44, clamp(w * 0.11, 5, 10), "#f0f3db");
      }
    }
    function waitingBarge(s) {
      let e = s.gate;
      if (!e || e.type !== "bridge" || Math.abs(e.z - s.pos) > FAR) return;
      let pose = bridgePose(e);
      if (pose.transit) return;
      let p = project(s, e.z + 3, pose.bx);
      if (p.d < NEAR || p.d > FAR) return;
      pic("barge", p.x, p.y - 2 + Math.sin(s.clock * 1.8) * 1.5, 19 * p.k, 4.1 * p.k);
    }
    function movingWater(s) {
      let e = s.gate;
      if (!e || e.type !== "bridge" || Math.abs(e.z - s.pos) > FAR) return;
      let q = project(s, e.z - 1);
      if (q.d < NEAR) return;
      let { active, f, lift, bx, transit } = bridgePose(e), boat = project(s, e.z + 3, bx);
      for (let dir of [-1, 1]) {
        let z = e.z + dir * 11;
        for (let side of [-1, 1]) {
          let off = side * 5.7, p2 = project(s, z, off), a = project(s, z - 2.5, off - side * 0.65), b = project(s, z + 2.5, off + side * 0.65);
          if (p2.d > NEAR && p2.d < FAR) {
            poly([a, b, { x: b.x, y: b.y + b.k * 1.5 }, { x: a.x, y: a.y + a.k * 1.5 }], "#626f71");
            round(p2.x - p2.k * 0.48, p2.y - p2.k * 0.8, p2.k * 0.96, p2.k * 0.85, "#a6a99d", Math.max(0.3, p2.k * 0.04));
            ellipse(p2.x, p2.y - p2.k * 0.24, p2.k * 0.27, p2.k * 0.27, "#445760");
          }
        }
      }
      for (let xx of [-8, 8]) {
        let u = project(s, e.z + 6, xx);
        if (u.d > NEAR) pic("buoy", u.x, u.y + Math.sin(s.clock * 2 + xx) * 0.7, u.k * 0.32, u.k * 0.42);
      }
      if (active && lift > 0.015) water(s, Math.max(e.z - 9, s.pos - PD + NEAR), e.z + 9, -6.2, 6.2);
      if (transit) {
        for (let i = 0; i < 4; i++) {
          let p2 = project(s, e.z + 3, bx - i * 2.7 - 5);
          line([[p2.x - p2.k * 1.1, p2.y], [p2.x + p2.k * 1.3, p2.y]], "#cfefdd99", Math.max(1, p2.k * 0.035));
        }
      }
      if (transit) pic("barge", boat.x, boat.y - 2 + Math.sin(s.clock * 1.8) * 1.5, 19 * boat.k, 4.1 * boat.k);
      if (active && lift > 0.015) {
        for (let dir of [1, -1]) {
          let onDeck = function(t, u) {
            return { x: lerp(lerp(a.x, C.x, t), lerp(b.x, D.x, t), u), y: lerp(lerp(a.y, C.y, t), lerp(b.y, D.y, t), u) };
          };
          let ang = lift * Math.PI / 2 * (dir < 0 ? 0.3 : 0.98), hinge = e.z + dir * 9, tip = hinge - dir * 9 * Math.cos(ang), a = project(s, hinge, -ROAD), b = project(s, hinge, ROAD), c2 = project(s, tip, -ROAD), d = project(s, tip, ROAD), raise = 9 * Math.sin(ang) * c2.k;
          let C = { x: c2.x, y: c2.y - raise }, D = { x: d.x, y: d.y - raise };
          let metal = g.createLinearGradient(a.x, a.y, C.x, C.y);
          metal.addColorStop(0, dir < 0 ? "#555c60" : "#48585e");
          metal.addColorStop(0.52, dir < 0 ? "#727779" : "#6b7b82");
          metal.addColorStop(1, dir < 0 ? "#5c6468" : "#354951");
          let thick = Math.max(2, c2.k * 0.38), C2 = { x: C.x, y: C.y + thick }, D2 = { x: D.x, y: D.y + thick }, a2 = { x: a.x, y: a.y + a.k * 0.35 }, b2 = { x: b.x, y: b.y + b.k * 0.35 };
          poly([a, a2, C2, C], "#445258");
          poly([b, b2, D2, D], "#2f424b");
          poly([C, D, D2, C2], dir < 0 ? "#b8a566" : "#3e5962");
          poly([a, b, D, C], metal);
          if (dir < 0) {
            for (let u of [0.04, 0.96]) line([onDeck(0, u), onDeck(1, u)], "#e9e9df", Math.max(1, c2.k * 0.045));
            for (let u of [1 / 3, 2 / 3]) for (let t of [0.06, 0.43, 0.8]) line([onDeck(t, u), onDeck(Math.min(1, t + 0.2), u)], "#f1eee0", Math.max(1, c2.k * 0.06));
          } else {
            for (let j = 1; j < 5; j++) {
              let t = j / 5;
              line([onDeck(t, 0), onDeck(t, 1)], "#35464d", Math.max(0.7, c2.k * 0.065));
            }
            for (let j = 0; j < 4; j++) {
              let t = j / 4, u = (j + 1) / 4;
              line([onDeck(t, 0.04), onDeck(u, 0.96)], "#36454b", Math.max(0.7, c2.k * 0.06));
              line([onDeck(t, 0.96), onDeck(u, 0.04)], "#85949a", Math.max(0.7, c2.k * 0.048));
            }
          }
          for (let side of [-1, 1]) {
            let A = side < 0 ? a : b, B = side < 0 ? C : D;
            line([{ x: A.x, y: A.y - 2 }, { x: B.x, y: B.y - 2 }], "#e1e2d9", Math.max(1, c2.k * 0.07));
          }
          line([C, D], "#d2a760", Math.max(2, c2.k * 0.13));
          line([a, C], "#d3d9d4", Math.max(1, c2.k * 0.08));
          line([b, D], "#d3d9d4", Math.max(1, c2.k * 0.08));
        }
      }
      if (!active || lift <= 0.015) for (let side of [-1, 1]) {
        let lo = Math.max(e.z - 10, s.pos - PD + NEAR), hi = e.z + 11;
        if (lo >= hi) continue;
        let p2 = project(s, lo, side * 5.25), r = project(s, hi, side * 5.25);
        line([p2, r], "#8a9490", Math.max(2, p2.k * 0.11));
        for (let i = 0; i < 5; i++) {
          let t = project(s, e.z - 10 + i * 5, side * 5.25);
          if (t.d > NEAR) line([{ x: t.x, y: t.y }, { x: t.x, y: t.y - t.k * 0.95 }], "#b7bcb8", Math.max(1, t.k * 0.09));
        }
        line([{ x: p2.x, y: p2.y - p2.k * 0.95 }, { x: r.x, y: r.y - r.k * 0.95 }], "#e1e5d7", Math.max(1.7, p2.k * 0.09));
      }
      let p = project(s, e.z - 23, 5.75);
      if (p.d > NEAR) {
        round(p.x - p.k * 0.14, p.y - p.k * 1.9, p.k * 0.28, p.k * 0.7, "#263533", 3);
        ellipse(p.x, p.y - p.k * 1.65, p.k * 0.1, p.k * 0.1, e.wait > 0 ? "#ff5256" : "#55e39a");
        if (e.wait > 0) {
          let a = project(s, e.z - 23, -5.1), b = project(s, e.z - 23, 5.1);
          let A = { x: a.x, y: a.y - a.k * 0.78 }, B = { x: b.x, y: b.y - b.k * 0.78 };
          line([A, B], "#f4e7d2", Math.max(2, a.k * 0.06));
          for (let j = 0; j < 8; j += 2) line([{ x: lerp(A.x, B.x, j / 8), y: lerp(A.y, B.y, j / 8) }, { x: lerp(A.x, B.x, (j + 1) / 8), y: lerp(A.y, B.y, (j + 1) / 8) }], "#c64c41", Math.max(2, a.k * 0.06));
        }
      }
    }
    function rail(s) {
      let e = s.gate;
      if (!e || e.type !== "rail" || Math.abs(e.z - s.pos) > FAR || project(s, e.z - 3).d < NEAR) return;
      let a = e.z - 2.5, b = e.z + 2.5;
      band(s, a, b, -45, 45, "#7c7568");
      for (let x = -42; x < 42; x += 0.8) {
        band(s, a + 0.3, b - 0.3, x, x + 0.28, "#5f554c");
        band(s, a + 0.3, b - 0.3, x + 0.2, x + 0.28, "#ad9c84");
      }
      for (let z of [a + 0.95, b - 0.95]) {
        band(s, z, z + 0.16, -45, 45, "#39434a");
        band(s, z - 0.05, z + 0.03, -45, 45, "#d4d7d2");
      }
      let { phase, active, closed, tx } = railPose(e);
      if (active) {
        let p = project(s, e.z, tx);
        if (p.d > NEAR) {
          ellipse(p.x, p.y + 1, 10.6 * p.k, 0.38 * p.k, "#273b3b44");
          pic("train", p.x, p.y, 25 * p.k, 3.8 * p.k);
          if (p.k > 4) label("\u0418\u0413\u0420\u0423\u0428\u041A\u0418", p.x, p.y - p.k * 2.35, clamp(p.k * 0.52, 6, 14), "#ffe197");
        }
      }
      let stop = Number.isFinite(e.stopZ) ? e.stopZ : e.z - 19;
      for (let side of [-1, 1]) {
        let q = project(s, stop, side * (roadWidth(s, stop) + 0.74));
        if (q.d < NEAR || q.d > FAR) continue;
        let h = 2.3 * q.k;
        round(q.x - q.k * 0.13, q.y - h, q.k * 0.26, h, "#67716d", Math.max(0.5, q.k * 0.04));
        round(q.x - q.k * 0.44, q.y - h * 1.05, q.k * 0.88, q.k * 0.62, "#273537", Math.max(0.5, q.k * 0.06));
        let on = active && Math.floor(s.clock * 4) % 2 === (side > 0 ? 1 : 0);
        ellipse(q.x, q.y - h * 0.9, q.k * 0.13, q.k * 0.13, on ? "#ff3e43" : active ? "#a33d3e" : "#5ee18d");
        let base = { x: q.x, y: q.y - q.k * 0.86 }, end = { x: q.x - side * q.k * 5 * closed, y: q.y - q.k * (0.86 + 5 * Math.sqrt(Math.max(0, 1 - closed * closed))) };
        line([base, end], "#f4f0e6", Math.max(2, q.k * 0.1));
        for (let j = 0; j < 8; j += 2) line([{ x: lerp(base.x, end.x, j / 8), y: lerp(base.y, end.y, j / 8) }, { x: lerp(base.x, end.x, (j + 1) / 8), y: lerp(base.y, end.y, (j + 1) / 8) }], "#c03936", Math.max(2, q.k * 0.1));
      }
    }
    function portal(s, z) {
      let p = project(s, z), k = p.k;
      if (p.d < NEAR || p.d > FAR) return;
      for (let side of [-1, 1]) {
        let L = project(s, z + 2, side * 9.8);
        pic(s.track === 4 ? "rock3" : "rock2", L.x, L.y, 11 * L.k, 9.3 * L.k);
        let R = project(s, z + 5, side * 15);
        pic("rock3", R.x, R.y, 12 * R.k, 12 * R.k);
      }
      let inner = (a, r = 5.1, h = 3.5) => ({ x: p.x + Math.cos(a) * r * k, y: p.y - (2.15 + h * Math.sin(a)) * k }), outer = (a) => inner(a, 6.7, 4.55);
      let cavity = [{ x: p.x - 5.1 * k, y: p.y }];
      for (let j = 20; j >= 0; j--) cavity.push(inner(j * Math.PI / 20));
      cavity.push({ x: p.x + 5.1 * k, y: p.y });
      poly(cavity, "#202e34");
      let roadM = [{ x: p.x - 3.8 * k, y: p.y }, { x: p.x + 3.8 * k, y: p.y }, { x: p.x + 1.6 * k, y: p.y - 0.66 * k }, { x: p.x - 1.6 * k, y: p.y - 0.66 * k }];
      poly(roadM, "#41494b");
      for (let v of [-1, 1]) ellipse(p.x + v * 3.75 * k, p.y - 2.8 * k, k * 0.25, k * 0.09, "#f8eab9");
      for (let i = 0; i < 20; i++) {
        let a = i * Math.PI / 20, b = (i + 1) * Math.PI / 20;
        poly([inner(a), inner(b), outer(b), outer(a)], i % 2 ? "#7c827d" : "#89908a");
        line([inner(a), outer(a)], "#5c6563", Math.max(0.5, k * 0.025));
      }
      for (let side of [-1, 1]) {
        let x = p.x + side * 5.1 * k, X = p.x + side * 6.7 * k;
        poly([[x, p.y], [X, p.y], [X, p.y - 2.15 * k], [x, p.y - 2.15 * k]], "#7c857f");
        for (let h = 0.55; h < 2.1; h += 0.55) line([[x, p.y - h * k], [X, p.y - h * k]], "#616c65", Math.max(0.5, k * 0.025));
      }
      let apex = inner(Math.PI / 2, 6, 4), top = p.y - k * 7.75;
      poly([[p.x - k * 7.1, top + k * 0.85], [p.x - k * 5.7, top], [p.x - k * 3.4, top - k * 0.32], [p.x - k * 1.1, top + k * 0.14], [p.x + k * 1.8, top - k * 0.25], [p.x + k * 4.4, top + k * 0.05], [p.x + k * 7.2, top + k * 0.88], [p.x + k * 6.2, top + k * 1.12], [p.x - k * 6, top + k * 1.12]], s.track === 4 ? "#a58065" : "#818b7e");
      round(apex.x - 1.6 * k, apex.y - 1.3 * k, 3.2 * k, 0.67 * k, "#1d4b68", Math.max(0.5, k * 0.07));
      if (k > 3.5) label("\u0422\u041E\u041D\u041D\u0415\u041B\u042C", apex.x, apex.y - 0.82 * k, clamp(k * 0.34, 5, 16), "#e9f1f1");
    }
    function frameChoice(s, o, player) {
      var _a, _b, _c, _d;
      let base = o.sprite || "blue", t = frameTable[base] || {}, v = player ? s.steerVel : o.lateralVel || 0, dir = (center(s.track, o.z + 1, (_a = s.branchVisual) != null ? _a : s.branch, s.free) - center(s.track, o.z - 1, (_b = s.branchVisual) != null ? _b : s.branch, s.free)) * 0.5, camDir = (center(s.track, s.pos + 1, (_c = s.branchVisual) != null ? _c : s.branch, s.free) - center(s.track, s.pos - 1, (_d = s.branchVisual) != null ? _d : s.branch, s.free)) * 0.5;
      let angle = Math.atan2(v, Math.max(7, (player ? s.speed : o.speed || 60) / 3.6 * 1.62)) * 180 / Math.PI + Math.atan(dir - camDir) * 180 / Math.PI * 0.82;
      angle = clamp(angle, -22, 22);
      let abs = Math.abs(angle), suffix = angle > 0 ? "m" : "p", turn = abs > 11 ? "rear_" + suffix + "16" : abs > 4.5 ? "rear_" + suffix + "8" : "rear0", pitch = "";
      if (player && s.jumpTime > 0) {
        let ph = s.jumpTime / (s.jumpDuration || 1.13);
        pitch = ph > 0.58 ? "jump_up" : ph < 0.43 ? "jump_down" : "";
      }
      let k = pitch ? abs > 8 ? pitch + "_" + suffix + "16" : pitch : turn;
      let selected = t[k] || (pitch ? t[pitch] : t["rear_" + suffix + "16"]) || t[turn] || t.rear0;
      if (abs <= 4.5 && !pitch) selected = t.rear0 || null;
      return (selected == null ? void 0 : selected.file) && loaded(selected.file) ? { ...selected, key: k } : { file: base, key: "rear0" };
    }
    const rallyPaintCache={};
    function rallyPainted(name,s){
      const im=asset(name), paint=window.RallyPaint;
      if(!im||!paint||!paint.paint)return tint(name,s.color);
      let gen=typeof paint.key==="function"?paint.key(name):0;
      let key=[name,s.color,s.wheels,s.tires,s.lights,s.glass,gen].join("|");
      if(rallyPaintCache[key])return rallyPaintCache[key];
      const ca=document.createElement("canvas");ca.width=im.naturalWidth||im.width;ca.height=im.naturalHeight||im.height;
      paint.paint(ca,im,{asset:name,color:s.rallyConfig&&s.rallyConfig.color||s.color,wheels:s.wheels,tires:s.tires,lights:s.lights,glass:s.glass},"rear");
      if(Object.keys(rallyPaintCache).length>20)for(let k of Object.keys(rallyPaintCache).slice(0,8))delete rallyPaintCache[k];
      return rallyPaintCache[key]=ca;
    }
    function vehicle(s, o, player = false) {
      let calibrated = { vinish_fire: 2.5, vinish_ambulance: 2.25 }[o.sprite];
      if (calibrated) o = { ...o, width: calibrated };
      let x = o.x, z = o.z, q = project(s, z, x), k = q.k;
      if (q.d < NEAR || q.d > FAR || q.x < -270 || q.x > W + 270) return;
      let base = o.sprite || "blue", f = frameChoice(s, o, player), name = f.file, im = player ? s.rally?rallyPainted(name,s):tint(name, s.color) : asset(name);
      if (!im) return;
      let baseIm = asset(base) || im, w0 = (o.width || 2.02) * k, jump = player ? Math.max(0, s.jump || 0) : 0, y = q.y - Math.min(jump, 3.8) * k * 0.72;
      let iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, w, h, dx, dy;
      if (f.mpp) {
        let scale = f.mpp * k * ((o.width || f.width) / f.width);
        w = iw * scale;
        h = ih * scale;
        dx = -f.ax * scale;
        dy = -f.ay * scale;
      } else {
        const biw = baseIm.naturalWidth || baseIm.width, bih = baseIm.naturalHeight || baseIm.height, baseH = w0 * bih / biw;
        if (f.legacy && f.key.startsWith("rear_")) {
          h = baseH;
          w = h * iw / ih;
        } else {
          w = w0;
          h = w0 * ih / iw;
        }
        dx = -w / 2;
        dy = -h;
      }
      let shadowAlpha = clamp(0.27 - jump * 0.065, 0.08, 0.28), soft = w0 * (0.48 + jump * 0.035);
      ellipse(q.x + w0 * 0.07, q.y + 2, soft, w0 * 0.14, "rgba(24,33,40," + shadowAlpha + ")");
      if (jump < 0.2) ellipse(q.x, q.y + 1, w0 * 0.36, w0 * 0.08, "#141e2680");
      g.save();
      g.translate(q.x, y);
      let tunnel = s.rally?null:routes[s.track].tunnel, shade = tunnel && !s.free && z >= tunnel[0] && z <= tunnel[1];
      if (shade && "filter" in g) {
        let glow = 0.81 + 0.09 * Math.sin(z * 0.78);
        g.filter = "brightness(" + glow.toFixed(2) + ") saturate(.86)";
      }
      let roll = clamp((player ? s.steerVel || 0 : o.lateralVel || 0) * 4e-3, -0.055, 0.055);
      if (player && s.speed > 15 && jump < 0.2) g.translate(0, Math.sin(s.pos * 1.6) * Math.min(0.6, s.speed * 4e-3));
      g.rotate(roll);
      g.drawImage(im, dx, dy, w, h);
      if (shade && "filter" in g) g.filter = "none";
      let left = -w0 * 0.31, right = w0 * 0.31, bodyY = dy + h * 0.8;
      let actualTop = dy + h * 0.09;
      if (player && !s.rally && s.wheels === "sport") {
        ellipse(dx + w * 0.12, dy + h * 0.94, w0 * 0.034, h * 0.018, "#c7d0d5");
        ellipse(dx + w * 0.88, dy + h * 0.94, w0 * 0.034, h * 0.018, "#c7d0d5");
      }
      if(player && s.rally && !window.RallyPaint){
        if(s.glass && !["clear","standard","stock"].includes(s.glass)){
          g.save();g.globalAlpha=.20;round(dx+w*.27,dy+h*.24,w*.46,h*.13,s.glass==="blue"?"#4a7cbb":"#07171e",h*.026);g.restore();
        }
        if(s.lights && !["standard","stock","classic"].includes(s.lights)){
          const col=/blue|led/i.test(s.lights)?"#d6f1ff":"#ffdd9b";ellipse(left,bodyY,w0*.043,w0*.017,col);ellipse(right,bodyY,w0*.043,w0*.017,col);
        }
        if(s.tires && !["standard","stock","classic"].includes(s.tires)){
          const col=/snow|winter/i.test(s.tires)?"#becacf":"#242a2c";ellipse(dx+w*.11,dy+h*.95,w0*.073,h*.027,col);ellipse(dx+w*.89,dy+h*.95,w0*.073,h*.027,col);
        }
      }
      if (o.braking || player && s.braking) {
        let rad = Math.max(1, w0 * 0.05);
        ellipse(left, bodyY, rad, rad * 0.48, "#ff5539");
        ellipse(right, bodyY, rad, rad * 0.48, "#ff5539");
      }
      if (o.signal && Math.sin(s.clock * 10) > 0) {
        ellipse(w0 * 0.42 * o.signal, bodyY, Math.max(1, w0 * 0.045), Math.max(1, w0 * 0.025), "#ffb84b");
      }
      if (player && s.sirenOn !== false || o.emergency) {
        const r = w0 * 0.11, xx = (Math.sin(s.clock * 20) > 0 ? -1 : 1) * w0 * 0.19, yy = actualTop;
        let col = s.role === 0 && xx < 0 ? "#ff3757" : "#4cb9ff";
        let glow = g.createRadialGradient(xx, yy, 0.5, xx, yy, r * 2.1);
        glow.addColorStop(0, col + "bb");
        glow.addColorStop(1, col + "00");
        g.fillStyle = glow;
        g.fillRect(xx - r * 2, yy - r * 2, r * 4, r * 4);
        ellipse(xx, yy, w0 * 0.072, w0 * 0.022, col);
      }
      if (player && s.damage > 0) {
        let side = s.damageSide || 1, xx = side * w0 * 0.28, yy = dy + h * 0.84, sc = Math.max(0.65, w0 / 116);
        ellipse(xx, yy, w0 * 0.12, h * 0.038, "#383d4277");
        for (let j = 0; j < 5; j++) {
          let off = (j - 2) * w0 * 0.027;
          line([[xx + off - w0 * 0.058, yy + h * 0.014], [xx + off, yy - h * 0.022], [xx + off + w0 * 0.035, yy - h * 0.012]], j % 2 ? "#3b434cd0" : "#eef1f1b0", 0.9 * sc);
        }
        if (s.damage >= 2) {
          let x2 = -side * w0 * 0.31, y2 = dy + h * 0.79;
          ellipse(x2, y2, w0 * 0.105, h * 0.042, "#20272ab0");
          line([[x2 - w0 * 0.065, y2 + h * 0.028], [x2 + w0 * 0.035, y2 - h * 0.017], [x2 + w0 * 0.066, y2 + h * 0.035]], "#b7b9b8", 1.8 * sc);
          ellipse(x2, y2, w0 * 0.045, h * 0.019, "#30191b");
        }
      }
      if (player && s.nitroTime > 0) {
        for (let side of [-1, 1]) {
          let xx = side * w0 * 0.27, yy = dy + h * 0.96;
          let glow = g.createRadialGradient(xx, yy, 1, xx, yy + w0 * 0.06, w0 * 0.15);
          glow.addColorStop(0, "#e1ffff");
          glow.addColorStop(0.35, "#2eaaffcc");
          glow.addColorStop(1, "#1178ff00");
          g.fillStyle = glow;
          g.fillRect(xx - w0 * 0.15, yy - w0 * 0.09, w0 * 0.3, w0 * 0.3);
          poly([[xx - w0 * 0.035, yy], [xx + w0 * 0.035, yy], [xx, yy + w0 * (0.09 + 0.05 * Math.sin(s.clock * 37))]], "#72ddff");
        }
      }
      g.restore();
    }
    function marker(s) {
      let o = s.suspect;
      if (!o) return;
      let p = project(s, o.z, o.x);
      if (p.d < NEAR || p.d > FAR) return;
      let x = clamp(p.x, 35, W - 35), y = p.y - 2 * p.k - 12;
      let caught = s.role === 0 && s.actionOpen;
      round(x - (caught ? 46 : 20), y - 12, caught ? 92 : 40, 15, caught ? "#237650" : "#c94841", 4);
      label(caught ? "\u0417\u0410\u0414\u0415\u0420\u0416\u0410\u041D" : "\u0426\u0415\u041B\u042C", x, y - 1, 9);
      poly([[x - 4, y + 3], [x + 4, y + 3], [x, y + 8]], "#ffe082");
    }
    function obstacle(s, o) {
      let p = project(s, o.z, o.x);
      if (p.d < NEAR || p.d > FAR) return;
      let k = p.k;
      if (o.kind === "oil") pic("oil", p.x, p.y, 2.4 * k, 0.7 * k);
      if (o.kind === "ramp") {
        let a = project(s, o.z - 2.7, o.x - 1.42), b = project(s, o.z - 2.7, o.x + 1.42), c2 = project(s, o.z + 1.7, o.x + 1.42), d = project(s, o.z + 1.7, o.x - 1.42);
        let C = { ...c2, y: c2.y - c2.k * 0.85 }, D = { ...d, y: d.y - d.k * 0.85 }, A = { ...a, y: a.y - a.k * 0.17 }, B = { ...b, y: b.y - b.k * 0.17 };
        poly([a, b, c2, d], "#252c3060");
        poly([d, D, C, c2], "#72502a");
        poly([a, A, D, d], "#7a5731");
        poly([b, B, C, c2], "#664927");
        poly([a, b, B, A], "#996b30");
        let top = g.createLinearGradient(A.x, A.y, D.x, D.y);
        top.addColorStop(0, "#e4b954");
        top.addColorStop(1, "#b67c31");
        poly([A, B, C, D], top);
        for (let i = 1; i < 4; i++) {
          let t = i / 4;
          let X = lerp(A.x, D.x, t), Y = lerp(A.y, D.y, t), U = lerp(B.x, C.x, t), V = lerp(B.y, C.y, t);
          line([[X + (U - X) * 0.25, Y], [lerp(X, U, 0.5), lerp(Y, V, 0.5) - 2], [X + (U - X) * 0.75, V]], "#fff4cf", Math.max(1, p.k * 0.04));
        }
        line([A, D], "#f4cb76", Math.max(1, p.k * 0.06));
        line([B, C], "#785630", Math.max(1, p.k * 0.06));
      }
      if (o.kind === "nitro" || o.kind === "repair") {
        let r = clamp(k * 0.34, 4, 22), yy = p.y - r * (1.15 + 0.18 * Math.sin(s.clock * 5 + o.z));
        ellipse(p.x, p.y, r * 0.84, r * 0.22, "#1c344b46");
        let glow = g.createRadialGradient(p.x, yy, 0, p.x, yy, r * 1.8);
        glow.addColorStop(0, o.kind === "nitro" ? "#38baff88" : "#7cf49b88");
        glow.addColorStop(1, "#ffffff00");
        g.fillStyle = glow;
        g.fillRect(p.x - r * 2, yy - r * 2, r * 4, r * 4);
        if (o.kind === "nitro") {
          let ww = r * 0.83, hh = r * 1.65;
          round(p.x - ww * 0.42, yy - hh * 0.48, ww * 0.84, hh, "#1b75c7", r * 0.18);
          round(p.x - ww * 0.23, yy - hh * 0.73, ww * 0.46, hh * 0.31, "#c6e8f4", r * 0.08);
          poly([[p.x + r * 0.05, yy - r * 0.4], [p.x - r * 0.24, yy + r * 0.08], [p.x - r * 0.02, yy + r * 0.08], [p.x - r * 0.09, yy + r * 0.4], [p.x + r * 0.28, yy - r * 0.12], [p.x + r * 0.03, yy - r * 0.12]], "#e9fbff");
        } else {
          g.save();
          g.translate(p.x, yy);
          g.rotate(-0.64 + Math.sin(s.clock * 3) * 0.1);
          round(-r * 0.14, -r * 0.1, r * 0.28, r * 1.15, "#c4d6db", r * 0.11);
          ellipse(0, -r * 0.34, r * 0.44, r * 0.45, "#e5f1ef");
          poly([[-r * 0.29, -r * 0.83], [r * 0.29, -r * 0.83], [r * 0.18, -r * 0.29], [-r * 0.18, -r * 0.29]], "#355864");
          ellipse(0, r * 0.73, r * 0.23, r * 0.23, "#d0e8e5");
          ellipse(0, r * 0.73, r * 0.1, r * 0.1, "#355864");
          g.restore();
        }
        if (r > 8) {
          round(p.x - r * 1.25, yy - r * 2.05, r * 2.5, r * 0.7, o.kind === "nitro" ? "#154b7d" : "#216c48", 3);
          label(o.kind === "nitro" ? "NITRO" : "\u0420\u0415\u041C\u041E\u041D\u0422", p.x, yy - r * 1.55, Math.max(7, r * 0.65));
        }
      }
      if (o.kind === "boost") {
        let a = project(s, o.z - 2.6, o.x - 1.22), b = project(s, o.z - 2.6, o.x + 1.22), c2 = project(s, o.z + 1.8, o.x + 1.22), d = project(s, o.z + 1.8, o.x - 1.22);
        poly([a, b, c2, d], "#1b816b");
        for (let j = 0; j < 4; j++) {
          let t = (j + 0.4) / 4, x1 = lerp(a.x, d.x, t), y1 = lerp(a.y, d.y, t), x2 = lerp(b.x, c2.x, t), y2 = lerp(b.y, c2.y, t);
          line([[lerp(x1, x2, 0.17), y1], [lerp(x1, x2, 0.5), lerp(y1, y2, 0.5) - p.k * 0.1], [lerp(x1, x2, 0.83), y2]], "#a7f5ba", Math.max(1, p.k * 0.055));
        }
      }
      if (o.kind === "star") {
        let r = clamp(k * 0.33, 3, 18);
        let yy = p.y - r * (1.35 + 0.24 * Math.sin(s.clock * 6 + o.z));
        ellipse(p.x, p.y, r * 0.65, r * 0.18, "#39473540");
        let pts = [];
        for (let j = 0; j < 10; j++) {
          let a = -Math.PI / 2 + j * Math.PI / 5, rr = r * (j % 2 ? 0.46 : 1);
          pts.push([p.x + Math.cos(a) * rr * (0.82 + 0.18 * Math.cos(s.clock * 4)), yy + Math.sin(a) * rr]);
        }
        poly(pts, "#f8cb4f");
        line(pts.concat([pts[0]]), "#fff1a7", Math.max(0.7, r * 0.12));
      }
    }
    function lifePic(n, p, h, flip = false) {
      let im = asset(n);
      if (!im) return;
      let w = h * im.naturalWidth / im.naturalHeight;
      pic(n, p.x, p.y, w, h, 0, 1, flip);
    }
    function people(s) {
      let cam = s.pos - PD, list = [], first = Math.floor((cam + NEAR - 6) / 35), last = Math.ceil((cam + FAR + 6) / 35), phaseList = [1, 2, 3, 2];
      for (let i = first; i <= last; i++) {
        let anchor = i * 35 + 17 + mod(i * 13, 9), k = section(s.track, anchor, s.free).kind;
        if (!["town", "park", "rail", "village", "boulevard", "market", "plaza", "coasttown"].includes(k) || gateClear(s, anchor, 27) || destinationNear(s, anchor, 22)) continue;
        let side = mod(i, 2) ? 1 : -1, phase = s.clock * 0.48 + i * 1.37, z = anchor + Math.sin(phase) * 4.5, offset = side * (roadWidth(s, anchor) + Math.min(3, profile(s, anchor).edge * 0.72));
        if (z - cam < NEAR || z - cam > FAR || s.props.some((p) => Math.abs(p.z - anchor) < 3 && Math.abs(p.x - offset) < 1.9)) continue;
        let nm = "walker_" + (mod(i, 2) ? "f" : "m") + phaseList[mod(Math.floor(s.clock * 6 + i), 4)];
        if (loaded(nm)) {
          list.push({ id: "person:" + i, z, x: offset, name: nm, h: 1.72, flip: Math.cos(phase) < 0 });
          if (mod(i, 3) === 0) list.push({ id: "dog:" + i, z: z + 0.2, x: offset + side * 0.65, name: "dog", h: 0.51, flip: Math.cos(phase) < 0 });
        }
        if (mod(i, 4) === 1 && ["park", "town", "boulevard", "coasttown"].includes(k)) {
          let z2 = anchor + 12 + Math.sin(s.clock * 0.2 + i) * 7, x = roadWidth(s, anchor) + 3.6;
          if (z2 - cam > NEAR && z2 - cam < FAR && !s.props.some((p) => Math.abs(p.z - anchor - 12) < 3 && Math.abs(p.x - x) < 2.1)) list.push({ id: "cyclist:" + i, z: z2, x, name: "cyclist", h: 1.62, flip: Math.cos(s.clock * 0.2 + i) < 0 });
        }
      }
      return list;
    }
    function person(s, p) {
      let q = project(s, p.z, p.x);
      if (q.d < NEAR || q.d > FAR) return;
      ellipse(q.x, q.y, Math.max(1, q.k * 0.19), Math.max(0.5, q.k * 0.055), "#223b3646");
      lifePic(p.name, q, p.h * q.k, p.flip);
    }
    function coastLife(s) {
      if (s.free) return;
      let cam = s.pos - PD, first = Math.floor((cam + NEAR) / 70), last = Math.ceil((cam + FAR) / 70);
      for (let j = first; j <= last; j++) {
        let z = j * 70 + 23, kind = section(s.track, z, s.free).kind;
        if (!waterKinds.has(kind)) continue;
        let e = s.gate;
        if (e && Math.abs(z - e.z) < 38) continue;
        let x = -29 + Math.sin(s.clock * 0.23 + j * 1.7) * 7, p = project(s, z, x);
        if (p.d < NEAR + 4 || p.d > FAR) continue;
        let boat = mod(j, 2) ? "boat" : "barge", w = (mod(j, 2) ? 7 : 13) * p.k;
        line([[p.x - w * 0.9, p.y], [p.x - w * 0.3, p.y]], "#bfe3e6a0", Math.max(1, p.k * 0.04));
        pic(boat, p.x, p.y + Math.sin(s.clock * 1.6 + j) * 0.5, w, 2.4 * p.k, 0, 0.95);
      }
    }
    function living(s) {
      let k = section(s.track, s.pos, s.free).kind;
      if (k !== "tunnel") {
        for (let i = 0; i < 3; i++) {
          let xx = mod(s.clock * 17 + i * 45 + 470, W + 100) - 50, yy = 89 + Math.sin(s.clock * 0.6 + i) * 8 + i * 6;
          let name = Math.floor(s.clock * 5 + i) % 2 ? "bird_up" : "bird_down";
          pic(name, xx, yy, 7 + i * 2);
        }
      }
    }
    function aircraft(s) {
      let type = ["helicopter", "plane_med", "plane_fire"][s.role], x = mod(s.clock * 26 + 200, W + 180) - 90, y = 91 + Math.sin(s.clock * 0.8) * 7, w = s.track === 2 ? 66 : 76;
      pic(type, x, y, w);
      if (type === "helicopter") {
        g.globalAlpha = 0.5;
        ellipse(x - 2, y - w * 0.62, w * 0.42, Math.abs(Math.sin(s.clock * 21)) * 1.6 + 0.7, "#d5dde0");
        g.globalAlpha = 1;
      } else {
        for (let side of [-1, 1]) ellipse(x + side * 15, y - w * 0.25, 1.2, 2.5, "#cfefff95");
      }
    }
    function particles(s) {
      for (let p of s.particles) {
        let q = project(s, p.z, p.x);
        if (q.d < NEAR || q.d > FAR) continue;
        let y = q.y - p.height * q.k, r = clamp(q.k * p.size, 0.5, 20);
        ellipse(q.x, y, r, r * 0.65, p.color + Math.round(clamp(p.life, 0, 1) * 190).toString(16).padStart(2, "0"));
      }
      if (s.speed > 65) {
        g.save();
        g.globalAlpha = clamp((s.speed - 65) / 130, 0, 0.3) + (s.boost > 0 ? 0.15 : 0) + (s.nitroTime > 0 ? 0.25 : 0);
        for (let j = 0; j < 14; j++) {
          let phase = mod(s.pos / 22 + j * 0.137, 1), edge = j % 2 ? W * 0.04 : W * 0.96, x = lerp(W / 2, edge, phase), y = lerp(HY, H + 28, phase);
          if (phase < 0.55) continue;
          line([[x, y], [lerp(x, W / 2, 0.08), y - 25 * phase]], "#e5ecee", 1 + phase * 2);
        }
        g.restore();
      }
    }
    function destination(s, onlyMarker = false) {
      if (s.stage === "drive" || s.stage === "chase") return;
      let marker2 = s.destinationZ;
      if (marker2 - s.pos > FAR || marker2 - s.pos < -12) return;
      let p = project(s, marker2, 13.3), home = { 4: "adobe", 5: "chalet", 3: "coastalhouse", 2: "chalet", 7: "glass", 1: "building" }[s.track] || "cottage", kind = s.role === 1 ? s.stage === "patient" ? home : "hospital" : s.role === 2 ? s.track === 1 ? "building" : home : "police_station";
      if (!onlyMarker) {
        pic(kind, p.x, p.y, 7 * p.k, 5.7 * p.k);
        if (s.role === 1) {
          let human = project(s, marker2, 10);
          lifePic("paramedic", { ...human, x: human.x - 0.7 * human.k }, 2.12 * human.k);
          if (s.stage === "patient") lifePic("patient", { ...human, x: human.x + 0.85 * human.k }, 1.65 * human.k);
        }
        if (s.role === 2) {
          let fg = project(s, marker2, 9.7);
          lifePic("firefighter", fg, 2.1 * fg.k);
        }
        if (s.role === 2) {
          let intensity = clamp(1 - (s.water || 0), 0, 1);
          for (let i = 0; i < 7; i++) {
            let flicker = (Math.sin(s.clock * 9 + i * 2) + 1) * 0.5;
            let x = p.x + (i - 3) * p.k * 0.34, y = p.y - p.k * (2.4 + flicker * 0.5), h = Math.max(2, p.k * 0.8 * intensity);
            let flame = "flame" + (Math.floor(s.clock * 8 + i) % 4 + 1);
            if (asset(flame)) pic(flame, x, y + h * 0.35, p.k * 0.7 * intensity, p.k * 1.15 * intensity, 0, 0.92);
            else {
              ellipse(x, y, p.k * 0.18, h, "#fa7639a0");
              ellipse(x, y + h * 0.16, p.k * 0.1, h * 0.64, "#ffd57fbb");
            }
            let age = mod(s.clock * 0.6 + i * 0.13, 1);
            let smoke = "smoke" + (Math.floor(age * 4) % 4 + 1);
            if (asset(smoke)) pic(smoke, x + age * 7, y - age * p.k * 1.7, p.k * (0.45 + age * 0.75), p.k * (0.45 + age * 0.75), 0, (1 - age) * intensity * 0.78);
            else ellipse(x + age * 7, y - age * p.k * 1.7, p.k * (0.16 + age * 0.22), p.k * (0.15 + age * 0.2), "#38434e50");
          }
        }
      }
      if (!onlyMarker && s.actionOpen && s.role === 2) {
        let hp = project(s, marker2, 9.4), truck = project(s, s.pos, s.x);
        line([truck, { x: truck.x + truck.k * 0.65, y: truck.y + truck.k * 0.5 }, { x: hp.x - hp.k * 0.3, y: hp.y }, hp], "#d9b048", Math.max(1.5, hp.k * 0.08));
      }
      let pos = project(s, marker2, 8.7);
      if (onlyMarker && pos.d < 100 && pos.d > NEAR) {
        ellipse(pos.x, pos.y, pos.k * 0.65, pos.k * 0.12, "#ffdd5677");
        let y = pos.y - pos.k * 1.4 - 18;
        round(pos.x - 64, y - 20, 128, 29, s.actionOpen ? "#19714e" : "#234c55", 7);
        label(s.actionOpen ? "\u2713 \u041D\u0410 \u041C\u0415\u0421\u0422\u0415" : s.role === 1 ? s.stage === "patient" ? "\u041F\u0410\u0426\u0418\u0415\u041D\u0422" : "\u0411\u041E\u041B\u042C\u041D\u0418\u0426\u0410" : s.role === 2 ? "\u041F\u041E\u0416\u0410\u0420" : "\u0411\u0410\u0417\u0410", pos.x, y - 1, 14.5);
        if (s.actionOpen && s.role !== 0) {
          let a = project(s, marker2, 10.7), Y = a.y - a.k * 2.33, r = clamp(a.k * 0.32, 9, 15);
          ellipse(a.x, Y, r, r, s.role === 1 ? "#de484e" : "#eb9a3e");
          if (s.role === 1) {
            line([[a.x - r * 0.5, Y], [a.x + r * 0.5, Y]], "#fff", r * 0.28);
            line([[a.x, Y - r * 0.5], [a.x, Y + r * 0.5]], "#fff", r * 0.28);
          } else label("!", a.x, Y + r * 0.35, r * 1.35, "#fff");
        }
      }
      if (!onlyMarker && s.waterHeld && s.role === 2) {
        let pp = project(s, marker2, 9.7);
        pp.y -= pp.k * 0.9;
        g.save();
        let arc = [];
        for (let i = 0; i <= 12; i++) {
          let t = i / 12;
          arc.push({ x: lerp(pp.x, p.x, t), y: lerp(pp.y, p.y - p.k * 2.2, t) - Math.sin(t * Math.PI) * 22 });
        }
        line(arc, "#57cfff85", Math.max(3, pp.k * 0.13));
        for (let i = 0; i < 30; i++) {
          let t = mod(s.clock * 3 + i * 0.038, 1), xx = lerp(pp.x, p.x, t), yy = lerp(pp.y, p.y - p.k * 2.2, t) - Math.sin(t * Math.PI) * 22;
          ellipse(xx, yy, 2 + 2 * (1 - t), 1.8, "#cefbffe8");
        }
        g.restore();
      }
    }
    function interior(s) {
      g.fillStyle = "#414c54";
      g.fillRect(0, 0, W, H);
      const cam = s.pos - PD, t = routes[s.track].tunnel, end = t[1], far = Math.min(cam + FAR, end), near = cam + NEAR;
      let ex = project(s, end), exitW = ROAD * 2.15 * ex.k, exitH = 5.8 * ex.k;
      g.save();
      g.beginPath();
      g.ellipse(ex.x, ex.y - exitH * 0.48, Math.max(1, exitW / 2), Math.max(1, exitH * 0.5), 0, Math.PI, 0);
      g.lineTo(ex.x + exitW / 2, ex.y);
      g.lineTo(ex.x - exitW / 2, ex.y);
      g.closePath();
      g.clip();
      g.fillStyle = "#b9daef";
      g.fillRect(ex.x - exitW, ex.y - exitH * 1.3, exitW * 2, exitH * 1.4);
      let pano = asset(s.rally?"rally_"+s.rallyTrackId+"_pano":"pano" + s.track);
      if (pano) g.drawImage(pano, pano.naturalWidth * 0.27, 0, pano.naturalWidth * 0.45, pano.naturalHeight, ex.x - exitW * 0.55, ex.y - exitH * 1.02, exitW * 1.1, exitH * 0.5);
      g.fillStyle = s.track === 5 ? "#d9e8ea" : s.track === 4 ? "#b7976d" : "#94ad79";
      g.fillRect(ex.x - exitW * 0.6, ex.y - exitH * 0.52, exitW * 1.2, exitH * 0.55);
      g.restore();
      road(s);
      function arcPoint(z, angle) {
        let x = 5.45 * Math.cos(angle), y = 2.1 + 3.65 * Math.sin(angle), p = project(s, z, x);
        return { x: p.x, y: p.y - y * p.k, k: p.k };
      }
      for (let z = far; z > near; z -= 4) {
        let lo = Math.max(near, z - 4), hi = z, shade = Math.floor(z / 8) % 2 ? 1 : 0;
        for (let side of [-1, 1]) {
          let p = project(s, lo, side * 5.45), q = project(s, hi, side * 5.45), P = arcPoint(lo, side === 1 ? 0 : Math.PI), Q = arcPoint(hi, side === 1 ? 0 : Math.PI);
          poly([p, q, Q, P], shade ? "#59666a" : "#5f6b6d");
          let m = { x: p.x, y: p.y - p.k * 1.1 }, n = { x: q.x, y: q.y - q.k * 1.1 };
          line([m, n], "#c4b8a2", Math.max(1, p.k * 0.04));
        }
        for (let j = 0; j < 16; j++) {
          let a = j * Math.PI / 16, b = (j + 1) * Math.PI / 16, p = arcPoint(lo, a), q = arcPoint(lo, b), r = arcPoint(hi, b), u = arcPoint(hi, a), v = 38 + Math.round(Math.abs(j - 7.5) * 1.5) + shade * 4;
          poly([p, q, r, u], "rgb(" + v + "," + (v + 12) + "," + (v + 15) + ")");
        }
        if (Math.floor(z / 8) % 2 === 0) {
          for (let side of [-1, 1]) {
            let l = arcPoint(hi, side === 1 ? 0.37 : Math.PI - 0.37);
            let r = clamp(l.k * 0.32, 1, 16);
            let glow = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, r * 3.4);
            glow.addColorStop(0, "#ffecb999");
            glow.addColorStop(1, "#ffecb900");
            g.fillStyle = glow;
            g.fillRect(l.x - r * 3.4, l.y - r * 3.4, r * 6.8, r * 6.8);
            ellipse(l.x, l.y, r, r * 0.18, "#fff2c2");
          }
        }
      }
      let beam = g.createRadialGradient(W / 2, H * 0.72, 12, W / 2, H * 0.53, W * 0.52);
      beam.addColorStop(0, "#fff1c323");
      beam.addColorStop(1, "#172a3100");
      g.fillStyle = beam;
      g.fillRect(0, 0, W, H);
    }
    let lastPrefetch = "", blendCatch = 0, blendService = 0, blendSide = 0, lastDrawClock = null, lastDrawTrack = -1, lastDrawPos = 0, lastInside = null, crossCanvas = null, crossClock = -1;
    function draw(s) {
      var _a, _b, _c;
      rallyView=s.rally?s:null;
      resize();
      let preloadKey = s.track + "|" + (s.rallyTrackId||"") + "|" + s.vehicle + "|" + Math.floor(s.pos / 45) + "|" + s.role;
      if (preloadKey !== lastPrefetch) {
        lastPrefetch = preloadKey;
        prefetch(s);
      }
      let caught = s.role === 0 && s.actionOpen && s.suspect, service = !caught && (s.parking || s.actionOpen && s.role !== 0), dt = lastDrawClock == null ? 1 : clamp(s.clock - lastDrawClock, 0, 0.2), reset = lastDrawTrack !== s.track || s.pos < lastDrawPos - 15 || Math.abs(s.pos - lastDrawPos) > 65 || s.clock < lastDrawClock;
      lastDrawClock = s.clock;
      lastDrawTrack = s.track;
      lastDrawPos = s.pos;
      let cpTarget = caught ? 1 : 0, spTarget = service ? clamp(Math.abs(s.x || 0) / 6.4, 0, 0.68) : 0, sideTarget = service ? Math.max(0, (s.x || 0) * 0.83) : 0;
      if (reset) {
        blendCatch = cpTarget;
        blendService = spTarget;
        blendSide = sideTarget;
      } else {
        let d = clamp(dt / (caught || service ? 0.52 : 0.85), 0, 1);
        blendCatch += clamp(cpTarget - blendCatch, -d, d);
        blendService += clamp(spTarget - blendService, -d, d);
        blendSide = lerp(blendSide, sideTarget, clamp(dt * 4, 0, 1));
      }
      let cp = blendCatch * blendCatch * (3 - 2 * blendCatch), sp = blendService, bridgeWait = !caught && !service && ((_a = s.gate) == null ? void 0 : _a.type) === "bridge" && s.gate.wait > 0 && Math.abs(s.pos - s.gate.z) < 62, bridgePhase = bridgeWait ? bridgePose(s.gate).f : 0, bp = bridgeWait ? Math.min(1, bridgePhase * 5, (1 - bridgePhase) * 5) : 0;
      PD = 9.6 + cp * 9.5 + bp * 13.8 + sp * 8.7;
      CAMH = 4.6 + cp * 6.9 + bp * 12.2 + sp * 5.4;
      F = 570 - cp * 18 - bp * 32 - sp * 15;
      HY = 132 - cp * 25 - bp * 30 - sp * 17;
      cameraYaw = cp * 0.1 + bp * 0.21;
      cameraSide = blendSide + bp * 7.8 + cp * 2.7;
      g.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      g.save();
      if (s.speed > 65) {
        let q = clamp((s.speed - 65) / 100, 0, 1);
        g.translate(Math.sin(s.pos * 0.65) * q * 0.6, Math.cos(s.pos * 0.95) * q * 0.9);
      }
      let bump = clamp(0.3 - (s.clock - (s.hitUntil - 2)), 0, 0.3);
      if (bump > 0) g.translate(Math.sin(s.clock * 45) * bump * 5, Math.cos(s.clock * 32) * bump * 3);
      let tt = s.rally?null:routes[s.track].tunnel, inside = !!(!s.free && tt && s.pos >= tt[0] && s.pos < tt[1]);
      if (!reset && dt > 0 && lastInside !== null && lastInside !== inside && tt) {
        if (!crossCanvas) crossCanvas = document.createElement("canvas");
        if (crossCanvas.width !== canvas.width || crossCanvas.height !== canvas.height) {
          crossCanvas.width = canvas.width;
          crossCanvas.height = canvas.height;
        }
        let cg = crossCanvas.getContext("2d");
        cg.setTransform(1, 0, 0, 1, 0, 0);
        cg.drawImage(canvas, 0, 0);
        crossClock = s.clock;
      } else if (reset) crossClock = -1;
      lastInside = inside;
      if (inside) interior(s);
      else {
        background(s);
        terrain(s);
        if(!s.rally){riverTexture(s);coastLife(s);treeBelt(s);waitingBarge(s);footprints(s);}
        if(!s.rally)shoulderTexture(s);
        road(s);
        if(!s.rally)roadside(s);
      }
      let things = [];
      for (let p of s.props) {
        let z = p.z;
        if (inside || z - s.pos > FAR || z < s.pos - PD + NEAR) continue;
        things.push({ z, type: "prop", p });
      }
      for (let o of s.obstacles) if (!o.used && o.z - s.pos < FAR && o.z > s.pos - PD + NEAR) things.push({ z: o.z, type: "obstacle", p: o });
      for (let a of s.traffic) if (a.z - s.pos < FAR && a.z > s.pos - PD + NEAR) things.push({ z: a.z, type: "car", p: a });
      if (s.suspect) things.push({ z: s.suspect.z, type: "car", p: s.suspect });
      if (!inside) {
        if (s.gate && Math.abs(s.gate.z - s.pos) < FAR) things.push({ z: s.gate.z, type: s.gate.type });
        if(!s.rally)for (let p of people(s)) things.push({ z: p.z, type: "person", p });
        if (tt && !s.free && tt[0] > s.pos - PD + NEAR && tt[0] - s.pos < FAR) things.push({ z: tt[0], type: "portal" });
        if (s.stage !== "drive" && s.stage !== "chase" && Number.isFinite(s.destinationZ)) things.push({ z: s.destinationZ, type: "goal" });
      }
      things.push({ z: s.pos, type: "player", p: { z: s.pos, x: s.x, width: s.carWidth || ((_c = (_b = frameTable[s.vehicle]) == null ? void 0 : _b.rear0) == null ? void 0 : _c.width) || (s.role === 2 ? 2.45 : s.role === 1 ? 2.2 : 1.98), sprite: s.vehicle } });
      things.sort((a, b) => b.z - a.z);
      for (let t of things) {
        if (t.type === "prop") prop(s, t.p);
        if (t.type === "person") person(s, t.p);
        if (t.type === "obstacle") obstacle(s, t.p);
        if (t.type === "car") {
          if (inside && t.p.z > tt[1]) {
            let ex = project(s, tt[1]), ew = ROAD * 2.15 * ex.k, eh = 5.8 * ex.k;
            g.save();
            g.beginPath();
            g.ellipse(ex.x, ex.y - eh * 0.48, Math.max(1, ew / 2), Math.max(1, eh * 0.5), 0, Math.PI, 0);
            g.lineTo(ex.x + ew / 2, ex.y);
            g.lineTo(ex.x - ew / 2, ex.y);
            g.closePath();
            g.clip();
            vehicle(s, t.p);
            g.restore();
          } else vehicle(s, t.p);
        }
        if (t.type === "player") vehicle(s, t.p, true);
        if (t.type === "portal") portal(s, t.z);
        if (t.type === "bridge") movingWater(s);
        if (t.type === "rail") rail(s);
        if (t.type === "goal") destination(s, false);
      }
      if (!inside) {
        living(s);
        if(!s.rally){aircraft(s);destination(s, true);}
      }
      if (tt && !s.free) {
        let span = Math.max(12, (s.speed || 40) * 0.4), d = inside ? Math.min(s.pos - tt[0], tt[1] - s.pos) : Math.min(Math.abs(s.pos - tt[0]), Math.abs(s.pos - tt[1])), f = clamp(1 - d / span, 0, 1);
        if (f > 0) {
          g.fillStyle = "rgba(20,33,45," + f * 0.22 + ")";
          g.fillRect(0, 0, W, H);
        }
      }
      if (crossCanvas && crossClock >= 0 && s.clock - crossClock < 0.68) {
        let alpha = clamp(1 - (s.clock - crossClock) / 0.68, 0, 1);
        g.save();
        g.globalAlpha = alpha * alpha;
        g.drawImage(crossCanvas, 0, 0, W, H);
        g.restore();
      }
      particles(s);
      marker(s);
      if (caught && cp > 0.2) {
        let p = project(s, s.suspect.z, s.suspect.x);
        let r = clamp(p.k * 0.77, 21, 34);
        g.save();
        g.globalAlpha = Math.min(1, cp * 1.4);
        ellipse(p.x + r * 1.8, p.y - r * 2.55, r, r, "#14845a");
        line([[p.x + r * 1.28, p.y - r * 2.55], [p.x + r * 1.67, p.y - r * 2.15], [p.x + r * 2.32, p.y - r * 2.92]], "#f7ffef", Math.max(3, r * 0.16));
        g.restore();
      }
      g.restore();
      PD = 9.6;
      CAMH = 4.6;
      F = 570;
      HY = 132;
      cameraYaw = 0;
      cameraSide = 0;
      rallyView=null;
    }
    return { draw, project: (s) => project(s, s.pos, s.x), canvas, setQuality, frameChoice, people };
  }
  return { Renderer, routes, section, makeProps, LANE, ROAD, asset, clamp, lerp, mod, loaded, bridgePose, railPose };
})();
