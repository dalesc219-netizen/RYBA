export const MAP_CENTER: [number, number] = [58.2715, 38.3810]; // Главный плес

export const MAP_BOUNDS: [[number, number], [number, number]] = [[58.0, 37.4], [58.6, 38.9]];

export interface GCP {
  name: string;
  rawCoords: [number, number];
  trueCoords: [number, number];
}

export const GCPs: GCP[] = [
  { name: "Остров Юршинский (остаток)", rawCoords: [58.0800, 38.8000], trueCoords: [58.121110, 38.751290] },
  { name: "Дамба ГЭС Переборы", rawCoords: [58.0830, 38.8300], trueCoords: [58.124610, 38.781290] },
  { name: "Устье реки Сить", rawCoords: [58.3100, 37.9500], trueCoords: [58.350610, 37.893290] },
  { name: "База Борок", rawCoords: [58.0600, 38.2520], trueCoords: [58.099610, 38.200290] },
  { name: "Коприно", rawCoords: [58.0650, 38.3510], trueCoords: [58.105610, 38.301290] }
];

export const riverBeds = [
  {
    name: "Русло Волги (историческое)",
    color: "#3b82f6", // синий
    coords: [
      [58.0483, 38.8583],
      [58.0772, 38.4891],
      [58.0683, 38.3425],
      [58.1993, 38.4418]
    ] as [number, number][]
  },
  {
    name: "Русло Мологи",
    color: "#06b6d4", // голубой
    coords: [
      [58.1993, 38.4418],
      [58.3450, 37.8420],
      [58.5530, 37.4210]
    ] as [number, number][]
  }
];

export type Category = "church" | "pit" | "island" | "riverbed" | "rivermouth" | "base";

export interface Point {
  id?: number;
  name: string;
  coords: [number, number];
  category: Category;
}

export const historicalPoints: Point[] = [
  { id: 1, name: 'Город Молога (ист. центр)', coords: [58.236910, 38.381790], category: 'church' },
  { id: 2, name: 'Югская Дорофеева пустынь (фунд.)', coords: [58.115810, 38.204390], category: 'church' },
  { id: 3, name: 'Мологский Aфанасьевский монастырь', coords: [58.242210, 38.357690], category: 'church' },
  { id: 4, name: 'Село Лукьяново (затопл. церковь)', coords: [58.195210, 38.321790], category: 'church' },
  { id: 5, name: 'Село Ниловицы (церковь Богоявления)', coords: [58.151610, 38.277490], category: 'church' },
  { id: 6, name: 'Село Горелово (фарватер)', coords: [58.207110, 38.071790], category: 'church' },
  { id: 7, name: 'Село Козлово (Никольская церковь)', coords: [58.134910, 38.150690], category: 'church' },
  { id: 8, name: 'Село Янская Слобода', coords: [58.310710, 38.102990], category: 'church' },
  { id: 9, name: 'Усадьба Иловна (Мусиных-Пушкинских)', coords: [58.300510, 38.109590], category: 'church' },
  { id: 10, name: 'Усадьба Борисоглебск', coords: [58.314410, 38.097390], category: 'church' },
  { id: 11, name: 'Деревня Рора (затопленный берег)', coords: [58.249610, 38.145790], category: 'church' },
  { id: 12, name: 'Деревня Башарово (ист. локация)', coords: [58.173110, 38.261290], category: 'church' },
  { id: 13, name: 'Деревня Озерское', coords: [58.226610, 38.336290], category: 'church' },
  { id: 14, name: 'Деревня Сандырево', coords: [58.269810, 38.327390], category: 'church' },
  { id: 15, name: 'Деревня Песново', coords: [58.283610, 38.346790], category: 'church' },
  { id: 16, name: 'Деревенька (Брейтовский уезд)', coords: [58.324110, 37.896290], category: 'church' },
  { id: 17, name: 'Остров Юршинский (сохран.)', coords: [58.164210, 38.573090], category: 'island' },
  { id: 18, name: 'Остров Святовский Мох', coords: [58.238610, 38.296290], category: 'island' },
  { id: 19, name: 'Остров Каменник', coords: [58.213810, 38.509290], category: 'island' },
  { id: 20, name: 'Остров Шумаровский', coords: [58.148410, 38.357390], category: 'island' },
  { id: 21, name: 'Остров Трясье', coords: [58.199010, 38.426290], category: 'island' },
  { id: 22, name: 'Острова Бабинские', coords: [58.250110, 38.246790], category: 'island' },
  { id: 23, name: 'Остров Змеиный', coords: [58.160910, 38.401390], category: 'island' },
  { id: 24, name: 'Мыс Заповедная (Юг Дарв. зап-ка)', coords: [58.506810, 37.886790], category: 'island' },
  { id: 25, name: 'Мологская гряда', coords: [58.258710, 38.301890], category: 'island' },
  { id: 26, name: 'Копринская отмель', coords: [58.108610, 38.311290], category: 'island' },
  { id: 27, name: 'Слияние старых русел Волги и Мологи', coords: [58.222710, 38.398490], category: 'riverbed' },
  { id: 28, name: 'Русло Мологи у Горелово (свалы)', coords: [58.209810, 38.075090], category: 'riverbed' },
  { id: 29, name: 'Старое русло Шексны (Шекснинский плес)', coords: [58.294110, 38.526390], category: 'riverbed' },
  { id: 30, name: 'Яма у Югской пустыни', coords: [58.119110, 38.201290], category: 'pit' },
  { id: 31, name: 'Козловский перекат', coords: [58.137410, 38.147390], category: 'riverbed' },
  { id: 32, name: 'Затопленное озеро Щучье', coords: [58.227110, 38.347490], category: 'riverbed' },
  { id: 33, name: 'Старое русло реки Сутка (каньон)', coords: [58.094210, 38.235190], category: 'riverbed' },
  { id: 34, name: 'Затопленный тальвег реки Ильд', coords: [58.077410, 38.207490], category: 'riverbed' },
  { id: 35, name: 'Фарватер Волги (Глебово-Коприно)', coords: [58.074110, 38.247490], category: 'riverbed' },
  { id: 36, name: 'Устье реки Сутка', coords: [58.084082, 38.253734], category: 'rivermouth' },
  { id: 37, name: 'Устье реки Ильд', coords: [58.070110, 38.205090], category: 'rivermouth' },
  { id: 38, name: 'Устье реки Сить', coords: [58.340710, 37.842990], category: 'rivermouth' },
  { id: 39, name: 'Устье реки Яна', coords: [58.320110, 38.086490], category: 'rivermouth' },
  { id: 40, name: 'Устье реки Себла', coords: [58.462510, 37.616090], category: 'rivermouth' },
  { id: 41, name: 'Мшичинский залив (заповедник)', coords: [58.449710, 37.951790], category: 'rivermouth' },
  { id: 42, name: 'Чесменский залив', coords: [58.179410, 38.135190], category: 'rivermouth' },
  { id: 43, name: 'Залив реки Согожа', coords: [58.369110, 38.777490], category: 'rivermouth' },
  { id: 44, name: 'Бухта Коприно (марина)', coords: [58.102710, 38.288790], category: 'base' },
  { id: 45, name: 'Деревня Легково (дашборд)', coords: [58.157510, 38.237390], category: 'base' },
  { id: 46, name: 'Село Глебово (переправа)', coords: [58.045310, 38.218390], category: 'base' },
  { id: 47, name: 'Поселок Переборы (шлюзы)', coords: [58.132060, 38.631490], category: 'base' },
  { id: 48, name: 'Село Брейтово (порт)', coords: [58.344610, 37.809590], category: 'base' },
  { id: 49, name: 'Поселок Борок (ИБВВ РАН)', coords: [58.098710, 38.183490], category: 'base' },
  { id: 50, name: 'Село Погорелка', coords: [58.195010, 38.254190], category: 'base' }
];
