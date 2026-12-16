// ===================== НИТКИ ДОЛІ — рушій гри =====================
(() => {
const $ = id => document.getElementById(id);
// інша історія на тому самому рушії: window.GAME = { saveKey, hero, ... } перед engine.js
const CFG = window.GAME || {};
const SAVE_KEY = CFG.saveKey || "nytky_save_v1";
const AUDIO = CFG.audio || "assets/audio/";
const HERO = CFG.hero || "Аврора", HERO_GEN = CFG.heroGen || "Аврори";

// ---------- довідники ----------
const CHAR_STATS = ["Рішучість", "Співчуття", "Проникливість", "Незалежність", "Репутація", "Темна сторона"];
const POWER_STATS = ["Магія", "Контроль", "Сила", "Темна магія"];
// шлях характеру: найбільший із чотирьох статів визначає, як Аврора реагує сама (@path)
const PATHS = { "Рішучість": ["path_rish", "Рішучості"], "Співчуття": ["path_spiv", "Співчуття"], "Проникливість": ["path_pron", "Проникливості"], "Незалежність": ["path_nez", "Незалежності"] };
const LOVE_STATS = CFG.loveStats || ["Вілл", "Клаус"];
// «Хитрість» прибрано (те саме, що Проникливість): старі теги сценарію рахуються в Проникливість
const STAT_ALIAS = { "Хитрість": "Проникливість" };
const statName = k => STAT_ALIAS[k] || k;
// Магія, Контроль і Сила з'являються лише у світі ельфів (з цієї серії)
const ELF_FROM = CFG.powerFrom || 6;
// що означає кожен стат — показується перед першим вибором
const STAT_INFO = {
  "Рішучість": "Аврора діє швидко й сміливо, не боїться брати ситуацію у свої руки.",
  "Співчуття": "Аврора керується серцем і емоціями — люди відчувають її тепло.",
  "Проникливість": "Аврора бачить прихований зміст, краще читає людей і помічає брехню.",
  "Незалежність": "Аврора сама вирішує, як жити, і не дає собою керувати.",
  "Репутація": "💎 Преміальний стат: авторитет Аврори — наскільки до неї прислухаються інші.",
  "Темна сторона": "Аврора буває холодною, зверхньою й жорстокою до інших.",
};
// темрява Аврори = Темна сторона + Темна магія (від неї залежать темні фінали; в @if — Темрява>=N)
const darkTotal = () => (S.stats["Темна сторона"] || 0) + (S.stats["Темна магія"] || 0);
// діаманти: стартовий запас і подарунки за проходження
const GEMS_START = 100, GEMS_EP1 = 50, GEMS_EP = 5, GEMS_STORY = 100;

const SPEAKERS = { "АВРОРА": "aurora", "ДЕНІЕЛ": "daniel", "МАРГАРЕТ": "margaret", "ВІЛЛ": "will", "КЛАУС": "klaus", "МЕЙН": "mein", "ІНГРІД": "ingrid", "АРІАН": "arian", "ЕЛЬФ": "arian", "ТАВЕРС": "tavers", "ЗАРІНА": "zarina", "ЕЛІС": "elis", "НАЙМАНЕЦЬ": "mercenary" };
const NAME_CASE = { aurora: "Аврора", daniel: "Деніел", margaret: "Маргарет", will: "Вілл", klaus: "Клаус", mein: "Місіс Мейн", ingrid: "Інгрід", arian: "Аріан", tavers: "Таверс", zarina: "Заріна", elis: "Еліс", mercenary: "Найманець" };
// підпис, коли персонаж ще не назвався (той самий спрайт, інше ім'я)
const SPEAKER_LABEL = { "ЕЛЬФ": "Темноволосий ельф", "ПРИВИД": "Тінь Аврори" };
if (CFG.speakers) { for (const k in SPEAKERS) delete SPEAKERS[k]; Object.assign(SPEAKERS, CFG.speakers); }
if (CFG.names) { for (const k in NAME_CASE) delete NAME_CASE[k]; Object.assign(NAME_CASE, CFG.names); }
if (CFG.labels) Object.assign(SPEAKER_LABEL, CFG.labels);
if (CFG.statInfo) Object.assign(STAT_INFO, CFG.statInfo);

const RACES = [
  { id: "light", name: "Попелясто-біле волосся", note: "Як у романі: одне око зелене, друге блакитне" },
  { id: "brunette", name: "Чорне хвилясте волосся", note: "" },
  { id: "dark", name: "Темна шкіра й косички", note: "" },
];
// які образи вже намальовані для кожної зовнішності
const ART = { light: ["base", "cream", "brown", "sport"], brunette: ["base"], dark: ["base"] };
const OUTFITS = {
  farm: [
    { id: "cream", name: "Кремовий костюм" },
    { id: "brown", name: "Коричневе худі й шорти" },
    { id: "sport", name: "Чорний топ і шорти", cost: 20 },
  ],
  // серія 3: легкий сучасний одяг (скромні безкоштовні, гарніші — за діаманти)
  casual: [
    { id: "casual_tee", name: "Футболка й шорти", note: "Проста біла футболка, джинсові шорти" },
    { id: "casual_overall", name: "Джинсовий сарафан", note: "Скромний, до колін" },
    { id: "casual_sundress", name: "Лимонний сарафан", note: "Легкий, у дрібні квіточки", cost: 15 },
    { id: "casual_linen", name: "Льон і спідниця міді", note: "Кроп-топ із рукавами-ліхтариками", cost: 20 },
    { id: "casual_romper", name: "Квітковий комбінезон", note: "Ніжно-рожевий, з пояском", cost: 25 },
  ],
  // серія 16: людське місто — речі зі старої шафи
  street: [
    { id: "street_pink", name: "Рожева спідниця від Вілла", note: "Чорна майка й коротка рожева спідниця" },
    { id: "street_old", name: "Бабусин кардиган", note: "Гірчичний кардиган і довга вельветова спідниця" },
    { id: "street_denim", name: "Джинсова сукня-сорочка", note: "З пояском і білими кедами", cost: 15 },
    { id: "street_leather", name: "Косуха й чорні джинси", note: "Шкіряна куртка, рвані джинси, черевики", cost: 20 },
    { id: "street_floral", name: "Сукня в троянди", note: "Темно-синя міді з кардиганом", cost: 25 },
  ],
  // серія 5: перед порятунком Вілла — одяг для лісу
  hike: [
    { id: "brown", name: "Старе худі й шорти", note: "Те, що було під рукою" },
    { id: "hike_flannel", name: "Фланель і джинси", note: "Картата сорочка, джинси, туристичні черевики", cost: 15 },
    { id: "hike_parka", name: "Оливкова парка", note: "Парка, светр із горлом, легінси", cost: 20 },
    { id: "hike_suede", name: "Замша й високі чоботи", note: "Замшева куртка, джинси, чоботи", cost: 25 },
  ],
  // серія 6: ельфійське вбрання (скромні безкоштовні, гарніші — за діаманти)
  elf: [
    { id: "elfgreen", name: "Лісова сукня", note: "Темно-зелена, з корсетом і розрізом" },
    { id: "elf_sky", name: "Небесна сукня", note: "Блакитна, коротка, зі срібним пояском" },
    { id: "elf_wine", name: "Винна сукня", note: "Бордова, з корсетом і мереживом", cost: 20 },
    { id: "elfgreen_mini", name: "Сукня мандрівниці", note: "Коротка, з корсетом і черевиками", cost: 25 },
    { id: "elfgreen_short", name: "Коротка лісова сукня", note: "Відкриті плечі, високі чоботи", hidden: true },
  ],
  // серія 8: на Раду Містеріуму — офіційний ельфійський стиль
  council: [
    { id: "council_grey", name: "Сіра сукня з накидкою", note: "Скромна, з брошкою-листком" },
    { id: "council_sand", name: "Пісочна сукня", note: "Скромна, з корсетом-жилетом" },
    { id: "council_ivory", name: "Слонова кістка й золото", note: "Висока горловина, коса-корона", cost: 25 },
    { id: "council_violet", name: "Фіалковий шовк", note: "Срібна вишивка, обруч, коса набік", cost: 35 },
  ],
  // серія 8: перше тренування — зручний ельфійський одяг
  train: [
    { id: "train_leaf", name: "Лляний тренувальний", note: "Оливковий топ і вільні штани" },
    { id: "train_linen", name: "Туніка й легінси", note: "Проста кремова туніка" },
    { id: "train_leather", name: "Шкіряний корсет", note: "Корсет, штани з накладками, наручі", cost: 15 },
    { id: "train_dress", name: "Легке м'ятне плаття", note: "Коротке, з шортами під спідницею", cost: 25 },
    { id: "train_silk", name: "Опівнічний шовк", note: "Срібна вишивка, наручі, легка спідниця", cost: 30 },
  ],
  // серія 11: сукня для коронації (після коронації Аврора перевдягається назад: @outfit back)
  gala: [
    { id: "gala_rose", name: "Рожева мрія", note: "Ніжна, з вишитими квітами" },
    { id: "elfgown", name: "Сукня зоряної ночі", note: "Темно-синя, зі срібними візерунками" },
    { id: "gala_crimson", name: "Багряний оксамит", note: "Червоний оксамит із золотою вишивкою", cost: 20 },
    { id: "gala_silver", name: "Місячне срібло", note: "Срібляста, з перлами й діадемою", cost: 30 },
    { id: "gala_emerald", name: "Смарагдова королева", note: "Смарагд і золото, довгий шлейф", cost: 40 },
  ],
};
// гардероб: одяг людського світу і світу ельфів (переодягатися можна лише в межах свого світу)
const ELF_SETS = ["elf", "council", "train", "gala"];
const outfitSet = id => Object.keys(OUTFITS).find(s => OUTFITS[s].some(o => o.id === id));
const outfitInfo = id => { for (const s in OUTFITS) { const o = OUTFITS[s].find(o => o.id === id); if (o) return o; } return { id, name: id }; };
const MAKEUPS = [
  // денний набір (серія 1)
  { id: "nude", name: "Природна краса", note: "Без макіяжу", set: "day" },
  { id: "gloss", name: "Блиск і легкі тіні", note: "Персикові тіні, блиск для губ", set: "day" },
  { id: "rosy", name: "Свіжий рум'янець", note: "Рожеві щічки й ніжні губи", set: "day" },
  { id: "coral", name: "Коралові губи", note: "Теплі тіні, коралова помада, тонкі стрілки", cost: 15, set: "day" },
  { id: "pink", name: "Стрілки й рожева помада", note: "Стрілки, рожеві губи, рум'янець", cost: 15, set: "day" },
  { id: "red", name: "Червоні губи", note: "Класика: червона помада й тонкі стрілки", cost: 25, set: "day" },
  // святковий набір (коронація, серія 11)
  { id: "gold", name: "Золоте мерехтіння", note: "Золоті тіні з блиском, ніжні губи", set: "gala" },
  { id: "silver", name: "Срібний іній", note: "Срібні тіні, рожево-лілові губи", set: "gala" },
  { id: "smoky", name: "Димчасті очі", note: "Смокі, виразні стрілки, нюдові губи", cost: 15, set: "gala" },
  { id: "berry", name: "Ягідні губи", note: "Темно-ягідна помада й стрілки", cost: 20, set: "gala" },
  { id: "plum", name: "Сливовий вечір", note: "Сливові тіні й губи, довгі стрілки", cost: 25, set: "gala" },
];

const HAIRS = [
  { id: "loose", name: "Розпущене волосся" },
  { id: "ponytail", name: "Високий хвіст" },
  { id: "braid", name: "Коса набік", cost: 15 },
  { id: "bun", name: "Високий пучок", note: "Недбалий пучок на маківці", cost: 20 },
  { id: "waves", name: "Голлівудські хвилі", note: "Великі хвилі на одне плече", cost: 25 },
];

if (CFG.races) RACES.splice(0, RACES.length, ...CFG.races);
if (CFG.outfits) { for (const k in OUTFITS) delete OUTFITS[k]; Object.assign(OUTFITS, CFG.outfits); }
if (CFG.hairs) HAIRS.splice(0, HAIRS.length, ...CFG.hairs);
// кімнати Аврори на фермі: фон aurora_room / aurora_room_night береться з обраної кімнати
const ROOMS = [
  { id: "poor", name: "Мансарда під дахом" },
  { id: "mid", name: "Затишна кімната", cost: 15 },
  { id: "lux", name: "Фермерська спальня", cost: 30 },
];
const BG = {
  orphanage: ["Сиротинець «Долина Надії»", "#5b6470", "#2b3038"],
  bus_stop: ["Автобусна зупинка", "#8aa0a8", "#3f4f57"],
  bus: ["Автобус", "#6d6a5e", "#2f2d27"],
  farm_road: ["Дорога до ферми", "#9cc07a", "#3f6a3a"],
  farm_hill: ["Пагорб над фермою", "#a9d08a", "#45703d"],
  manor_door: ["Головна садиба", "#c7a47a", "#5d4630"],
  farm_tour: ["Ферма Деніела", "#b5cf8f", "#4d6e3a"],
  aurora_room: ["Кімната Аврори", "#c9b39a", "#5e4c3e"],
  aurora_room_night: ["Кімната Аврори. Ніч", "#3b3f63", "#14152a"],
  dining_room: ["Їдальня", "#d0a878", "#5e4126"],
  porch: ["Ґанок", "#e0c69a", "#6e5634"],
  farm_yard: ["Подвір'я ферми", "#b8c98e", "#55663a"],
  meat_shop: ["Цех обробки м'яса", "#9aa3a3", "#3d4444"],
  chicken_coop: ["Курник", "#c2a26c", "#5a4423"],
  living_room: ["Вітальня", "#c49d76", "#583e28"],
  stairs_night: ["Сходи. Ніч", "#343556", "#101022"],
  will_room_farm: ["Кімната Вілла", "#8fb0cf", "#34506b"],
  // серія 2
  farm_parking: ["Стоянка на фермі", "#a8b98a", "#4c5a38"],
  car_drive: ["Лісова дорога", "#8fb070", "#34502c"],
  town_square: ["Площа містечка", "#d8b48a", "#6a4a2e"],
  bookshop: ["Книгарня", "#8a6a4a", "#2e2014"],
  herb_shop: ["Лавка місіс Мейн", "#6a5a3a", "#221a10"],
  perfume_shop: ["Крамниця парфумів", "#e8c8d0", "#7a5260"],
  town_evening: ["Вечірнє місто", "#c48a5a", "#2a1a22"],
  night_road: ["Нічна траса", "#2a3044", "#0a0c14"],
  crash_ditch: ["Кювет", "#2a2f3a", "#08090c"],
  forest_path: ["Лісова стежка", "#4a5a4a", "#141a14"],
  forest_fog: ["Туманний ліс", "#4a5058", "#101216"],
  ritual_clearing: ["Галявина", "#2a1a2a", "#08040a"],
  ambulance: ["Швидка допомога", "#3a3a5a", "#0c0c18"],
  car_night: ["Машина вночі", "#22263a", "#08080e"],
  porch_night: ["Ґанок уночі", "#2a2a40", "#0a0a14"],
  // серія 3
  orchard: ["Яблуневий сад", "#b8d08a", "#4a6a30"],
  daniel_office: ["Кабінет Деніела", "#8a6a4a", "#2e2014"],
  master_bedroom: ["Спальня господарів", "#d8c0a0", "#5a4028"],
  bookshop_upstairs: ["Другий поверх книгарні", "#b8d0a0", "#3a5a30"],
  bookshop_upstairs_night: ["Другий поверх книгарні. Ніч", "#2a3a4a", "#0a1018"],
  klaus_guestroom: ["Кімната для гостей", "#e8d8c0", "#7a6048"],
  klaus_car: ["Машина Клауса", "#8aa080", "#2a3a28"],
  crash_road_day: ["Місце аварії", "#9aaa88", "#3a4a30"],
  clearing_day: ["Галявина вдень", "#b0d090", "#3a5a28"],
  attic: ["Горище", "#8a7a6a", "#2a2018"],
  basement: ["Підвал", "#4a4a4a", "#101010"],
  // серія 4
  vision_clearing: ["Галявина. Минуле", "#4a3a3a", "#120808"],
  bookshop_night: ["Книгарня вночі", "#2a2a40", "#0a0a14"],
  klaus_living_night: ["У Клауса", "#5a4a3a", "#18120c"],
  klaus_alchemy: ["Підвал книгарні", "#4a5a3a", "#121808"],
  klaus_kitchen: ["Кухня Клауса", "#e0c8a0", "#6a5030"],
  cult_room: ["За залізними дверима", "#3a2a2a", "#0a0606"],
  dark_cell: ["Темрява", "#2a1010", "#080202"],
  bedroom_door_night: ["Коридор. Ніч", "#2a2a3a", "#0a0a12"],
  master_bedroom_night: ["Спальня господарів. Ніч", "#3a3040", "#100c14"],
  house_wall_night: ["Карниз", "#22283a", "#08080e"],
  farm_night: ["Подвір'я вночі", "#1a2230", "#05070a"],
  black: ["", "#000", "#000"],
  white: ["", "#fff", "#e8f0ff"],
  forest_hideout: ["Ліс під дощем", "#2a3530", "#0c1210"],
  will_dungeon: ["Підземна схованка", "#2a2420", "#0a0806"],
  bramble_road: ["Кам'яниста дорога", "#2c3028", "#0d0f0b"],
  klaus_plan: ["Книгарня вночі", "#3a2c20", "#120d08"],
  rune_circle: ["Кам'яне коло", "#26303a", "#080a10"],
  portal_road: ["Просіка", "#3a4660", "#0a0d18"],
  // серія 6
  elf_meadow: ["Чужий ліс", "#a8d098", "#3a6a40"],
  elf_town: ["Місто ельфів", "#e0d8b8", "#6a7a58"],
  elf_healing: ["Цілительня", "#d8e0d0", "#5a6a58"],
  elf_cell: ["Кімната допитів", "#4a4a52", "#121218"],
  vision_memories: ["Спогади", "#4a3a5a", "#100a18"],
  mysterium_vision: ["Містеріум. Минуле", "#e8e8f0", "#5a6078"],
  elf_house: ["Будиночок ельфів", "#d8c098", "#5a4630"],
  elf_bath: ["Ванна", "#b8c8c8", "#3a4848"],
  // серія 7
  elf_ward: ["Палата Вілла", "#d0e0d8", "#4a5a58"],
  elf_ward_dark: ["Палата Вілла", "#3a4048", "#0e1014"],
  elf_market: ["Крамниці ельфів", "#e8c898", "#6a5030"],
  elf_lake: ["Барвисте озеро", "#e0a080", "#3a3058"],
  elf_training: ["Тренувальний табір", "#c8c098", "#5a5a38"],
  arian_house: ["Дім Аріана", "#c8b090", "#4a3a28"],
  mysterium_gates: ["Містеріум", "#f0f0f8", "#8a8060"],
  // серія 8
  mysterium_hall: ["Зали Містеріуму", "#f0e0b0", "#7a6030"],
  mysterium_council: ["Зала Ради", "#e8d8a8", "#5a4828"],
  mysterium_library: ["Бібліотека Містеріуму", "#8a6a48", "#1e140c"],
  elf_house_night: ["Будиночок ельфів. Ніч", "#3a3a50", "#0c0c18"],
  elf_forest_path: ["Ранковий ліс", "#b8d0a0", "#3a5a38"],
  stone_circle: ["Кам'яне коло", "#c8d8a0", "#4a6a40"],
  stone_circle_night: ["Кам'яне коло. Ніч", "#2a3450", "#080c18"],
  elf_lake_night: ["Озеро вночі", "#2a3a58", "#060a18"],
  // серія 9
  elf_canteen: ["Навіс у таборі", "#d8c898", "#5a4a30"],
  mysterium_corridor: ["Коридор Містеріуму", "#c8b890", "#2a2018"],
  dark_lake: ["Темне озеро", "#7a8a90", "#1a2228"],
  abandoned_forest: ["Закинутий ліс", "#4a5048", "#0e100c"],
  abandoned_forest_fog: ["Закинутий ліс. Туман", "#3a3a40", "#08080c"],
  vision_fog: ["Видіння", "#2a1a1e", "#060204"],
  vision_corridor: ["Видіння. Коридор", "#2a2a34", "#060608"],
  elf_town_night: ["Місто ельфів. Вечір", "#4a4a6a", "#10101e"],
  alchemy_room: ["Алхімічна кімната", "#6a5a40", "#18120a"],
  elf_house_fire: ["Будиночок. Камін", "#c08050", "#2a140a"],
  // серія 10
  elf_house_morning: ["Будиночок. Ранок", "#d8c098", "#5a4630"],
  mysterium_arena: ["Арена Містеріуму", "#b8b0a0", "#3a3430"],
  will_room: ["Кімната Вілла", "#c8b090", "#3a2c20"],
  will_room_night: ["Кімната Вілла. Ніч", "#3a2a2a", "#0a0606"],
  mysterium_kitchen: ["Кухня Містеріуму", "#e0c090", "#5a3a20"],
  // серія 11
  zarina_office: ["Кабінет Заріни", "#8a8078", "#1e1a18"],
  coronation_streets: ["Свято коронації", "#f0e0c0", "#6a5a40"],
  coronation_hall: ["Зала коронації", "#f0e8d8", "#6a6050"],
  throne_room: ["Тронна зала", "#5a5a68", "#0e0e14"],
  // серія 12
  tavers_house: ["Дім Таверса", "#b89870", "#3a2818"],
  aurora_room_candles: ["Кімната Аврори. Свічки", "#5a4030", "#120a06"],
  will_study_snow: ["Кабінет короля", "#4a5068", "#0c0e18"],
  mind_void: ["Свідомість Вілла", "#1a1a24", "#020204"],
  // серія 13
  glow_fruit_path: ["Стежка світляних дерев", "#3a4a5a", "#0e1620"],
  royal_garden_night: ["Королівський сад", "#2a3a3a", "#08100e"],
  // серія 14
  dream_lake: ["Озеро у сні", "#3a4a58", "#0a1016"],
  academy_hall: ["Академія Вищої Магії", "#6a6a80", "#1e1e2a"],
  elf_house_map: ["Карта біля каміна", "#6a4a30", "#1a0e06"],
  // серія 15
  night_forest_lanterns: ["Нічний ліс", "#2a3440", "#06080c"],
  rift_clearing: ["Розлом", "#3a5470", "#0a1420"],
  human_street_night: ["Людське місто. Ніч", "#3a3a40", "#0c0c10"],
  abandoned_house: ["Покинутий будинок", "#5a4636", "#120c08"],
  // серія 16
  memory_spheres: ["Спогади Клауса", "#2a2a40", "#06060e"],
  grandma_hall: ["Дім бабусі Анжели", "#5a4a3a", "#140e08"],
  old_oak_fields: ["Старий дуб", "#6a6a60", "#1e1e1a"],
  field_road: ["Дорога між полями", "#7a7a6a", "#2a2a22"],
  lilia_house: ["Дім Лілії", "#8a9a8a", "#2a3028"],
  lilia_living: ["Вітальня Лілії", "#8a6a4a", "#2a1a10"],
  // серія 17
  lilia_wrecked: ["Розгромлена вітальня", "#6a5040", "#1a100a"],
  cemetery_fog: ["Старий цвинтар", "#6a6e70", "#1a1c1e"],
  hostel_reception: ["Хостел", "#8a6a40", "#201608"],
  hostel_room: ["Кімната в хостелі", "#7a6a50", "#1a140c"],
  hostel_bath: ["Ванна в хостелі", "#8a8a88", "#2a2a28"],
  // серія 18
  cemetery_day: ["Цвинтар Святого Михайла", "#7a7e78", "#2a2c28"],
  garage: ["Старий гараж", "#4a4440", "#100e0c"],
  // серія 19
  margaret_ritual_room: ["Будинок Маргарет", "#3a2a2a", "#0c0606"],
  cemetery_night: ["Цвинтар уночі", "#3a4048", "#080a0e"],
  cemetery_crypt_night: ["Склеп", "#3a4450", "#080a10"],
  city_rain_night: ["Нічне місто під дощем", "#2a3444", "#06080e"],
  mysterium_square_night: ["Площа Містеріуму", "#3a4a6a", "#0a0e1a"],
  will_mind: ["Темрява", "#1a1420", "#000000"],
  mysterium_dark: ["Містеріум у темряві", "#2a2030", "#050308"],
  fate_void: ["Простір між епохами", "#6a3030", "#100406"],
  ancient_hill: ["Пагорб давнини", "#9ac080", "#3a5a30"],
  ancient_forge: ["Стародавня кузня", "#a0502a", "#1a0804"],
  throne_room_red: ["Тронна зала Ефаміра", "#6a2020", "#100404"],
  mountain_temple: ["Храм Світла", "#7a7a88", "#1a1a24"],
  forest_river_camp: ["Табір біля річки", "#5a4030", "#0a0806"],
  gas_station_night: ["Заправка вночі", "#c8a060", "#1a1a24"],
  exclusion_zone: ["Зона відчуження", "#6a6a60", "#1a1a16"],
  mysterium_view: ["Пагорби Містеріуму", "#9ac0e0", "#4a7040"],
  elf_outpost: ["Укриття", "#8a6a4a", "#1e140c"],
  camp_tent_night: ["Намет", "#5a4a3a", "#0a0806"],
  dark_forest_night: ["Нічний ліс", "#2a3a30", "#040806"],
  ephamir_mind: ["Свідомість Ефаміра", "#3a2a40", "#050308"],
  forest_morning_mist: ["Ранковий ліс", "#b8c8a8", "#4a5a3a"],
  dark_ridge_rain: ["Темний хребет", "#4a4a50", "#0e0e12"],
  poison_fog: ["Отруйний туман", "#8a8a7a", "#2a2a22"],
  elerion_ruins: ["Руїни Елеріона", "#a0786a", "#2a1a14"],
  elerion_grave: ["Під червоним деревом", "#8a3a2a", "#1a0a06"],
  forest_stumps: ["Лісова галявина", "#4a5a3a", "#0e140a"],
  elerion_storm: ["Битва в Елеріоні", "#4a3a40", "#0a0608"],
  memorial_hill: ["Пагорб пам'яті", "#a8b0a0", "#3a4a3a"],
  palace_garden_day: ["Палацовий сад", "#d8e8c8", "#6a8a5a"],
  sunset_hill: ["Пагорб на заході сонця", "#f0b070", "#6a3a2a"],
};

// ---------- парсер сценарію ----------
function parse(src) {
  const lines = src.split(/\r?\n/);
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const t = lines[i].trim();
    if (!t) { i++; continue; }
    if (t.startsWith("? ")) {
      const node = { t: "choice", q: t.slice(2).trim(), opts: [] };
      i++;
      while (i < lines.length) {
        const raw = lines[i], tt = raw.trim();
        if (!tt) { i++; continue; }
        if (tt === "?.") { i++; break; }
        if (tt.startsWith("- ")) { node.opts.push(parseOpt(tt.slice(2))); i++; continue; }
        if (/^\s{2,}/.test(raw) && node.opts.length) { node.opts[node.opts.length - 1].body.push(parseLine(tt)); i++; continue; }
        throw new Error("Сценарій: незрозумілий рядок у виборі: " + raw);
      }
      out.push(node);
      continue;
    }
    out.push(parseLine(t));
    i++;
  }
  return out;
}
function parseOpt(s) {
  const m = s.match(/^(.*?)\s*\[([^\]]*)\]\s*$/);
  const opt = { text: (m ? m[1] : s).trim(), stats: {}, flags: [], cost: 0, hidden: false, retry: false, req: {}, body: [] };
  if (m) for (let tag of m[2].split(",")) {
    tag = tag.trim();
    if (!tag) continue;
    let mm;
    if ((mm = tag.match(/^💎\s*(\d+)$/))) opt.cost = +mm[1];
    else if (tag.startsWith("#")) opt.flags.push(tag.slice(1));
    else if (tag === "приховано") opt.hidden = true;
    else if (tag === "повтор") opt.retry = true;
    else if (tag === "заново") { opt.retry = true; opt.keep = true; } // неправильний шлях: назад до вибору, варіанти не зникають
    else if (tag === "вільно") opt.free = true; // любовний стат і без 💎
    else if ((mm = tag.match(/^потрібно\s+(\S+)\s+(\d+)$/))) opt.req[statName(mm[1])] = +mm[2];
    // назва стату може бути з пробілом: [+Темна магія 2], [+Темна сторона]
    else if ((mm = tag.match(/^([+\-−])\s*(.+?)(?:\s+(\d+))?$/))) {
      // [+Вілл 2] — плюс; [-Клаус 3] — мінус (мінуси до стосунків діють і для безкоштовних виборів)
      const k = statName(mm[2]), v = (mm[3] ? +mm[3] : 1) * (mm[1] === "+" ? 1 : -1);
      opt.stats[k] = (opt.stats[k] || 0) + v;
    }
  }
  if (opt.text.startsWith("💎")) opt.text = opt.text.replace(/^💎\s*/, "");
  return opt;
}
function parseLine(t) {
  let m;
  if (t.startsWith("## ")) return { t: "scene", title: t.slice(3).trim() };
  if ((m = t.match(/^@(\w+)\s*(.*)$/))) return { t: "@" + m[1], arg: m[2].trim() };
  // ІМ'Я (думки, усмішка): текст — у дужках: думки / усмішка / сум
  if ((m = t.match(/^([А-ЯІЇЄҐA-Z'’]{2,})\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/))) {
    const tags = (m[2] || "").toLowerCase();
    const expr = /усміх|посміх|смі/.test(tags) ? "smile" : /сум|сльоз|сумн/.test(tags) ? "sad" : "neutral";
    return { t: "say", who: m[1], think: /думк/.test(tags), expr, text: m[3] };
  }
  return { t: "narr", text: t };
}

// ---------- стан ----------
// серії йдуть по черзі; стати, прапори, зовнішність переходять у наступну серію
const EPS = Object.keys(window.STORY).sort((a, b) => parseInt(a.slice(2)) - parseInt(b.slice(2)));
const SCRIPTS = {};
for (const e of EPS) SCRIPTS[e] = parse(window.STORY[e].text);
let SCRIPT = SCRIPTS[EPS[0]];
let S = null;
function useEp(ep) { S.ep = SCRIPTS[ep] ? ep : EPS[0]; SCRIPT = SCRIPTS[S.ep]; }
const epNum = ep => EPS.indexOf(ep) + 1;
// діаманти, зароблені в міні-іграх ще до початку історії
function takeBonus() { const b = +localStorage.getItem("nytky_gems_bonus") || 0; localStorage.removeItem("nytky_gems_bonus"); return b; }
function fresh() {
  const stats = {};
  [...CHAR_STATS, ...POWER_STATS, ...LOVE_STATS].forEach(k => stats[k] = 0);
  return { ep: EPS[0], race: "light", outfit: "base", hair: "loose", makeup: "nude", stats, flags: {}, gain: {},
           pos: { i: 0 }, bg: null, pinned: null, done: false, gems: GEMS_START + takeBonus(), owned: [], rewarded: {} };
}
const save = () => localStorage.setItem(SAVE_KEY, JSON.stringify(S));
// старі збереження: Хитрість -> Проникливість, гаманець діамантів, гардероб
function migrate(s) {
  if (!s) return s;
  if (!s.ep) s.ep = EPS[0];
  if (s.stats && s.stats["Хитрість"]) { s.stats["Проникливість"] = (s.stats["Проникливість"] || 0) + s.stats["Хитрість"]; }
  if (s.stats) { delete s.stats["Хитрість"]; if (s.stats["Репутація"] == null) s.stats["Репутація"] = 0; if (s.stats["Темна сторона"] == null) s.stats["Темна сторона"] = 0; if (s.stats["Темна магія"] == null) s.stats["Темна магія"] = 0; }
  if (s.gems == null) s.gems = GEMS_START;
  if (!s.owned) s.owned = s.outfit && s.outfit !== "base" ? [s.outfit] : [];
  if (!s.rewarded) s.rewarded = {};
  return s;
}
function load() { try { return migrate(JSON.parse(localStorage.getItem(SAVE_KEY))); } catch { return null; } }
// ---------- діаманти ----------
const GEMS_UNLIMITED = true; // безлімітні діаманти для всіх гравців (false — повернути рахунок)
const gemsInf = () => GEMS_UNLIMITED || (S && (S.dev || S.test));
function drawGems() { const s = S || load(); document.querySelectorAll(".pill.gem b").forEach(b => b.textContent = GEMS_UNLIMITED || (s && (s.dev || s.test)) ? "∞" : !s ? GEMS_START : s.gems); }
// списати діаманти; false — якщо не вистачає
function spend(cost) {
  if (!cost || gemsInf()) return true;
  if ((S.gems || 0) < cost) { toast(`Не вистачає діамантів: потрібно 💎 ${cost}`); return false; }
  S.gems -= cost; drawGems(); return true;
}
// діаманти з міні-ігор: додаються в збереження (або чекають, поки гравчиня почне історію)
window.NytkyGems = {
  add(n) {
    if (S && !S.dev && !S.test) { S.gems = (S.gems || 0) + n; save(); }
    else {
      const s = load();
      if (s) { s.gems = (s.gems || 0) + n; localStorage.setItem(SAVE_KEY, JSON.stringify(s)); }
      else localStorage.setItem("nytky_gems_bonus", String((+localStorage.getItem("nytky_gems_bonus") || 0) + n));
    }
    drawGems();
  }
};
const powerOn = () => epNum(S.ep) >= ELF_FROM;

// ---------- навігація по сценарію ----------
function instrAt(p) {
  if (p.ci == null) return SCRIPT[p.i];
  return SCRIPT[p.ci].opts[p.oi].body[p.j];
}
function nextPos(p) {
  if (p.ci != null) {
    const body = SCRIPT[p.ci].opts[p.oi].body;
    if (p.j + 1 < body.length) return { ci: p.ci, oi: p.oi, j: p.j + 1 };
    // неправильний варіант [повтор]: після наслідків — назад до того самого вибору
    if (SCRIPT[p.ci].opts[p.oi].retry) return { i: p.ci };
    return { i: p.ci + 1 };
  }
  return { i: p.i + 1 };
}

// ---------- екрани ----------
function show(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("on", s.id === id));
  drawGems();
}

// ---------- малювання ----------
const bgCache = {};
const CGV = 109; // версія крупних планів (кеш браузера)
function setBg(key) {
  S.bg = key;
  if (key !== "ritual_clearing") Cut.stopThreads();
  const el = $("bg"), lab = $("bg-label");
  const info = BG[key] || [key, "#555", "#222"];
  // поки новий фон вантажиться — лишається попередній; без напису з назвою локації
  const fallback = () => {
    lab.textContent = "";
    if (!/url\(/.test(el.style.backgroundImage)) el.style.backgroundImage = `linear-gradient(180deg, ${info[1]} 0%, ${info[2]} 100%)`;
  };
  // кімната Аврори залежить від її вибору; якщо такої картинки нема — звичайна
  const files = [key];
  if (S.room && /^aurora_room/.test(key)) files.unshift(key.replace("aurora_room", "aurora_room_" + S.room));
  const put = f => { el.style.backgroundImage = `url("assets/bg/${f}.jpg?v=${CGV}")`; lab.textContent = ""; };
  // кольоровий фон (чорний, білий, а також якщо картинки нема) — замість попередньої картинки
  const plain = () => { if (S.bg === key) { el.style.backgroundImage = `linear-gradient(180deg, ${info[1]} 0%, ${info[2]} 100%)`; lab.textContent = ""; } };
  if (key === "black" || key === "white") return plain();
  const ok = files.find(f => bgCache[f] === true);
  if (ok && files.slice(0, files.indexOf(ok)).every(f => bgCache[f] === false)) return put(ok);
  fallback();
  const tryAt = k => {
    if (k >= files.length) return plain();
    const f = files[k];
    if (bgCache[f] === false) return tryAt(k + 1);
    const img = new Image();
    img.onload = () => { bgCache[f] = true; if (S.bg === key) put(f); };
    img.onerror = () => { bgCache[f] = false; tryAt(k + 1); };
    img.src = `assets/bg/${f}.jpg?v=${CGV}`;
  };
  tryAt(0);
}
function auroraSrc(race = S.race, outfit = S.outfit, hair = S.hair) {
  const h = outfit !== "base" && hair && hair !== "loose" ? "_" + hair : "";
  return `assets/chars/aurora_${race}_${outfit}${h}.png?v=${CGV}`;
}
// якщо якогось образу ще нема — показати найближчий наявний
function withFallback(img, src) {
  const q = (src.match(/\?.*$/) || [""])[0], s0 = src.replace(/\?.*$/, "");
  const chain = [s0, s0.replace(/_(ponytail|braid|bun|waves)\.png$/, ".png"), s0.replace(/^(.*\/aurora_[a-z]+)_.*\.png$/, "$1_base.png")].map(s => s + q);
  let k = 0;
  img.onerror = () => { k++; if (k < chain.length) img.src = chain[k]; };
  img.src = chain[0];
}
// ---------- персонаж = тіло (одяг, зачіска) + шар обличчя (міміка, макіяж) ----------
// обличчя завжди з базової картинки, тому риси не міняються від одягу чи зачіски
const FACES = window.FACES || { boxes: {}, chars: {} };
function faceSrc(key, expr, makeup, race = S.race) {
  const fk = key === "aurora" ? "aurora_" + race : key;
  const info = FACES.chars[fk];
  if (!info) return null;
  const e = info.expr.includes(expr) ? expr : "neutral";
  return (info.makeup ? `assets/faces/${fk}_${e}_${makeup || S.makeup || "nude"}.png` : `assets/faces/${key}_${e}.png`) + `?v=${CGV}`;
}
// кеш облич: щоб зміна міміки не блимала, картинку спершу вантажимо, потім показуємо
const faceCache = {};
function loadFace(src, cb) {
  const c = faceCache[src];
  if (c === true || c === false) return cb();
  if (c) return c.push(cb);
  faceCache[src] = [cb];
  const im = new Image();
  const done = ok => { const l = faceCache[src]; faceCache[src] = ok; (l || []).forEach(f => f()); };
  im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => done(true));
  im.onerror = () => done(false);
  im.src = src;
}
// усі вирази персонажа (і моргання) вантажимо наперед, щойно він з'явився
const facesPreloaded = new Set();
function preloadFaces(key, race, makeup) {
  const fk = key === "aurora" ? "aurora_" + race : key;
  const info = FACES.chars[fk];
  const id = fk + "|" + (makeup || S.makeup || "");
  if (!info || facesPreloaded.has(id)) return;
  facesPreloaded.add(id);
  info.expr.forEach(e => { const s = faceSrc(key, e, makeup, race); if (s) loadFace(s, () => {}); });
}
// малює персонажа у контейнері: <div><img.body><img.face></div>
function drawChar(wrap, bodySrc, key, expr, makeup, onReady, race) {
  const body = wrap.querySelector(".body"), face = wrap.querySelector(".face");
  const fsrc = () => faceSrc(key, expr, makeup, race || S.race);
  const place = () => {
    const name = decodeURIComponent(body.src.split("/").pop().replace(/\.png.*$/, ""));
    const b = FACES.boxes[name], src = fsrc();
    if (!b || !src) { face.hidden = true; face.removeAttribute("src"); }
    else {
      face.style.left = b[0] + "%"; face.style.top = b[1] + "%"; face.style.width = b[2] + "%";
      // поворот під нахил голови спрайта і яскравість під його освітлення (tools/faces.py)
      face.style.transformOrigin = "0 0";
      face.style.transform = b[3] ? `rotate(${b[3]}deg)` : "";
      face.style.filter = b[4] && b[4] !== 1 ? `brightness(${b[4]})` : "";
      face.hidden = false;
      wrap.dataset.key = key; wrap.dataset.expr = expr || "neutral";
      // нове обличчя ставиться лише коли вже завантажене: інакше на мить видно порожнє місце (мигання)
      face.dataset.want = src;
      if (face.src.endsWith(src)) { onReady && onReady(); return; }
      loadFace(src, () => {
        if (face.dataset.want !== src) return;
        face.src = src;
        onReady && onReady();
      });
      preloadFaces(key, race || S.race, makeup);
      return;
    }
    wrap.dataset.key = key; wrap.dataset.expr = expr || "neutral";
    onReady && onReady();
  };
  if (body.dataset.src === bodySrc && body.complete && body.naturalWidth) return place();
  body.dataset.src = bodySrc;
  body.onload = () => { if (body.dataset.src === bodySrc) place(); };
  if (key === "aurora") withFallback(body, bodySrc);
  else { body.onerror = () => { body.onerror = null; body.src = `assets/chars/${key}.png?v=${CGV}`; }; body.src = bodySrc; }
}
let curExpr = "neutral";
// крупний план: @cg назва [x% y% зум] — картинка assets/cg/<назва>.jpg на весь екран,
// повільно наближається до точки (x%, y%) — напр. до облич під час поцілунку. @cg off — прибрати.
function setCg(arg, instant) {
  const box = $("cg"), im = $("cg-img");
  const [name0, x = 50, y = 40, z = 1.25] = (arg || "off").split(/\s+/);
  const name = name0.replace("{outfit}", S.outfit || "base");
  if (!name || name === "off") {
    S.cg = null; box.classList.remove("on"); $("scr-game").classList.remove("cgon");
    clearTimeout(box._h); box._h = setTimeout(() => { if (!S.cg) box.hidden = true; }, 900);
    $("sprite").style.visibility = "";
    return;
  }
  S.cg = arg; clearTimeout(box._h);
  // крупний план показується лише коли картинка вже завантажилась — до того видно фон, а не чорний екран
  const reveal = url => {
    if (S.cg !== arg) return;
    $("scr-game").classList.add("cgon");
    im.style.backgroundImage = `url("${url}")`;
    im.style.transformOrigin = `${x}% ${y}%`;
    box.style.setProperty("--z", z);
    box.classList.remove("on", "zoom"); box.hidden = false;
    $("sprite").style.visibility = "hidden";
    if (instant) { box.style.setProperty("--zdur", "0s"); box.classList.add("on", "zoom"); return; }
    box.style.setProperty("--zdur", "14s");
    void box.offsetWidth;
    box.classList.add("on");
    setTimeout(() => S.cg === arg && box.classList.add("zoom"), 60);
  };
  // якщо на картинці є Аврора — береться варіант під її зовнішність (назва_light.jpg тощо);
  // якщо під обране вбрання ще нема — загальна (aurora_elf_light.jpg); якщо зовсім нема — сцена без крупного плану
  // (попередній крупний план лишається, поки вантажиться новий)
  const noCg = () => { if (S.cg === arg) { box.classList.remove("on", "zoom"); box.hidden = true; $("scr-game").classList.remove("cgon"); $("sprite").style.visibility = ""; } };
  const urls = cgUrls(name0);
  const tryAt = k => {
    if (S.cg !== arg) return;
    if (k >= urls.length) return noCg();
    if (cgCache[urls[k]] === false) return tryAt(k + 1);
    const p = new Image();
    p.onload = () => { cgCache[urls[k]] = true; reveal(urls[k]); };
    p.onerror = () => { cgCache[urls[k]] = false; tryAt(k + 1); };
    p.src = urls[k];
  };
  tryAt(0);
}
const cgCache = {};
function cgUrls(name0) {
  const name = name0.replace("{outfit}", S.outfit || "base");
  const u = [`assets/cg/${name}_${S.race}.jpg?v=${CGV}`];
  if (name !== name0) u.push(`assets/cg/${name0.replace(/_?\{outfit\}/, "")}_${S.race}.jpg?v=${CGV}`);
  u.push(`assets/cg/${name}.jpg?v=${CGV}`);
  return u;
}
// попереднє завантаження фонів і крупних планів на кілька десятків рядків уперед (повільний інтернет)
const preloaded = new Set();
function preloadAhead() {
  if (!SCRIPT || !S.pos) return;
  const start = S.pos.ci != null ? S.pos.ci : S.pos.i;
  const want = [];
  const look = ins => {
    if (!ins) return;
    if (ins.t === "@bg" && ins.arg !== "black" && ins.arg !== "white") {
      if (S.room && /^aurora_room/.test(ins.arg)) want.push(`assets/bg/${ins.arg.replace("aurora_room", "aurora_room_" + S.room)}.jpg?v=${CGV}`);
      want.push(`assets/bg/${ins.arg}.jpg?v=${CGV}`);
    }
    if (ins.t === "@cg") { const n = (ins.arg || "").split(/\s+/)[0]; if (n && n !== "off") want.push(cgUrls(n)[0]); }
    if (ins.opts) ins.opts.forEach(o => o.body.forEach(look));
  };
  for (let i = start; i < Math.min(SCRIPT.length, start + 40); i++) look(SCRIPT[i]);
  want.forEach(u => {
    if (preloaded.has(u)) return;
    preloaded.add(u);
    const img = new Image();
    const bgf = u.includes("/bg/") ? u.replace(/^.*\/bg\/|\.jpg.*$/g, "") : null;
    img.onerror = () => { if (bgf) bgCache[bgf] = false; else cgCache[u] = false; };
    img.onload = () => { if (bgf) bgCache[bgf] = true; else cgCache[u] = true; };
    img.src = u;
  });
}

// змінний одяг персонажів: @look klaus elf -> assets/chars/klaus_elf.png; @look klaus off -> звичайний
function charSrc(key) {
  const look = S.looks && S.looks[key];
  return `assets/chars/${key}${look ? "_" + look : ""}.png?v=${CGV}`;
}
function recomputeLooks() {
  // образи персонажів з усіх попередніх серій і поточної до місця гри (верхній рівень сценарію)
  S.looks = {};
  const apply = ins => { if (ins && ins.t === "@look") { const [k, v] = ins.arg.split(/\s+/); if (!v || v === "off") delete S.looks[k]; else S.looks[k] = v; } };
  for (const e of EPS) {
    if (e === S.ep) break;
    SCRIPTS[e].forEach(apply);
  }
  const upto = S.pos.ci != null ? S.pos.ci : S.pos.i;
  for (let i = 0; i < upto; i++) apply(SCRIPT[i]);
}
function setSprite(key, expr = "neutral") {
  const sp = $("sprite");
  if (!key) { sp.classList.add("hide"); sp.dataset.on = ""; return; }
  curExpr = expr;
  const src = key === "aurora" ? auroraSrc() : charSrc(key);
  const same = sp.dataset.on === src + "|" + (key === "aurora" ? S.makeup : "");
  sp.dataset.on = src + "|" + (key === "aurora" ? S.makeup : "");
  if (same && !sp.classList.contains("hide")) return drawChar(sp, src, key, expr);
  sp.classList.add("hide");
  sp.classList.remove("enter");
  drawChar(sp, src, key, expr, null, () => {
    if (sp.dataset.on !== src + "|" + (key === "aurora" ? S.makeup : "")) return;
    sp.classList.remove("hide"); void sp.offsetWidth; sp.classList.add("enter");
  });
}
// моргання: зрідка, у випадковий момент
(function blinkLoop() {
  setTimeout(() => {
    const sp = $("sprite"), face = sp.querySelector(".face");
    const key = sp.dataset.key;
    if (key && !sp.classList.contains("hide") && !face.hidden && curExpr !== "blink") {
      const b = faceSrc(key, "blink");
      if (b && /_blink/.test(b) && faceCache[b] === true) {
        const back = face.src;
        face.src = b;
        setTimeout(() => { if (face.src.endsWith(b.split("/").pop())) face.src = back; }, 150);
      }
    }
    blinkLoop();
  }, 3500 + Math.random() * 4500);
})();

let typing = null;
function typeText(el, text) {
  // текст з'являється одразу весь, без ефекту друку
  clearInterval(typing); typing = null;
  el.textContent = text;
  el.dataset.full = text;
}
function finishTyping() {
  if (!typing) return false;
  clearInterval(typing); typing = null;
  $("text").textContent = $("text").dataset.full;
  return true;
}

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("on"), 2600);
}
// ---------- звук: одна фонова мелодія + короткі звукові вставки ----------
const Sound = (() => {
  let on = localStorage.getItem("nytky_sound") !== "0";
  let cur = null, curKey = null, duck = 1;
  const VOL = 0.4;
  const fade = (a, to, ms, end) => {
    const from = a.volume, t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / ms);
      a.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k < 1) requestAnimationFrame(step); else end && end();
    };
    requestAnimationFrame(step);
  };
  function music(key) {
    if (key === curKey && cur) return;
    if (cur) { const old = cur; fade(old, 0, 900, () => old.pause()); }
    cur = null; curKey = key;
    if (!key || !on) return;
    const a = new Audio(`${AUDIO}music_${key}.mp3`);
    a.loop = true; a.volume = 0;
    a.play().then(() => fade(a, VOL * duck, 1500)).catch(() => {});
    cur = a;
  }
  function sfx(key) {
    if (!on || !key) return;
    const a = new Audio(`${AUDIO}sfx_${key}.mp3?v=${CGV}`);
    a.volume = 0.85;
    a.play().catch(() => {});
  }
  // голос, який треба дослухати: done() — коли скінчився (або не зміг грати)
  // телефони (iPhone, Telegram) дозволяють звук лише після дотику: один «розблокований» плеєр для голосу
  const vEl = new Audio(); vEl.preload = "auto"; vEl.setAttribute("playsinline", ""); vEl.setAttribute("webkit-playsinline", "");
  let vUnlocked = false, vTrying = false, vPending = null, vBusy = false;
  // розблоковуємо на кожному дотику, доки не вийде (а не лише на першому)
  const unlock = () => {
    if (vUnlocked || vTrying || vBusy) return; vTrying = true;
    vEl.src = AUDIO + "silence.mp3";
    const p = vEl.play();
    if (p && p.then) p.then(() => { vUnlocked = true; vTrying = false; }).catch(() => { vTrying = false; });
    else { vUnlocked = true; vTrying = false; }
  };
  ["pointerdown", "touchstart", "touchend", "click", "keydown"].forEach(ev => addEventListener(ev, unlock, { capture: true, passive: true }));
  // голос грає завжди, навіть коли музику (♪) вимкнено
  function voice(key, done) {
    if (!key) return done();
    let fin = false, tm = 0;
    const f = () => { if (!fin) { fin = true; vBusy = false; clearTimeout(tm); vPending = null; vEl.onended = vEl.onerror = null; done(); } };
    // браузер не дав грати — чекаємо дотик і граємо тоді (голос не пропускається)
    const start = () => vEl.play().then(() => { vPending = null; }).catch(() => { vPending = start; });
    vBusy = true; vEl.onended = f; vEl.onerror = f; vEl.volume = 0.95;
    vEl.src = `${AUDIO}sfx_${key}.mp3?v=${CGV}`;
    tm = setTimeout(f, 45000);
    start();
  }
  // дотик під час голосу, який не стартував, — запускає його
  function voiceTap() { if (vPending) { vPending(); return true; } return false; }
  function setDuck(d) { duck = d; if (cur) fade(cur, VOL * duck, 400); }
  function toggle() {
    on = !on; localStorage.setItem("nytky_sound", on ? "1" : "0");
    const k = curKey; curKey = null;
    if (on) music(k); else { if (cur) cur.pause(); cur = null; curKey = k; }
    return on;
  }
  return { music, sfx, voice, voiceTap, toggle, setDuck, get on() { return on; } };
})();

// ---------- кат-сцени (рухомі) і відеовставки ----------
const Cut = (() => {
  const box = $("cut"), img = $("cut-img"), flash = $("cut-flash"), vid = $("cut-video");
  const fx = $("fx"), ctx = fx.getContext("2d");
  let doneCb = null, timers = [], threads = null, snap = null, raf = 0;
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  function finish() {
    timers.forEach(clearTimeout); timers = [];
    box.hidden = true; box.className = "cut"; img.style.backgroundImage = ""; img.className = "cut-img";
    flash.className = "cut-flash"; vid.pause(); vid.removeAttribute("src"); vid.hidden = true;
    Sound.setDuck(1);
    const cb = doneCb; doneCb = null; cb && cb();
  }
  // кат-сцени не пропускаються (рішення авторки): клік лише відновлює відео, якщо воно стало на паузу
  box.onclick = e => { e.stopPropagation(); if (!vid.hidden && vid.paused && !vid.ended) vid.play().catch(() => {}); };
  // ---- чарівні нитки: м'яко світяться й переплітаються ----
  const COLORS = ["#e8eeff", "#6fd0ff", "#ff86cc", "#ff5468", "#c7b8ff", "#6fd0ff", "#ff86cc", "#e8eeff"];
  function startThreads() {
    const W = fx.width = fx.clientWidth * devicePixelRatio, H = fx.height = fx.clientHeight * devicePixelRatio;
    threads = Array.from({ length: 16 }, (_, i) => ({
      c: COLORS[i % COLORS.length], ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 0.5,
      y0: H * (0.3 + Math.random() * 0.35), y1: H * (0.3 + Math.random() * 0.35), amp: H * (0.03 + Math.random() * 0.06),
      cut: 0, blue: i === 1,
    }));
    fx.hidden = false; fx.style.opacity = 1;
    cancelAnimationFrame(raf);
    const t0 = performance.now();
    const draw = now => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (const th of threads) {
        const a = 0.55 + 0.35 * Math.sin(t * 1.3 + th.ph);
        const pts = [];
        for (let k = 0; k <= 24; k++) {
          const u = k / 24, x = W * (-0.05 + 1.1 * u);
          const y = th.y0 + (th.y1 - th.y0) * u + Math.sin(u * 5 + t * th.sp + th.ph) * th.amp + Math.sin(u * 13 - t * 0.7) * th.amp * 0.25;
          pts.push([x, y]);
        }
        const hl = snap && th === snap.th;
        ctx.strokeStyle = th.c; ctx.shadowColor = th.c;
        ctx.shadowBlur = (hl ? 26 : 12) * devicePixelRatio; ctx.lineWidth = (hl ? 3 : 1.4) * devicePixelRatio;
        if (th.cut) {
          // перерізана нитка: дві половини повільно падають і гаснуть
          const k = Math.min(1, (now - th.cut) / 1600);
          ctx.globalAlpha = (1 - k) * a;
          for (const [from, to, dir] of [[0, 12, -1], [12, 24, 1]]) {
            ctx.beginPath();
            for (let q = from; q <= to; q++) {
              const d = Math.abs(q - 12) / 12, drop = (1 - d) * k * H * 0.25;
              const [x, y] = pts[q];
              q === from ? ctx.moveTo(x + dir * k * 10, y + drop) : ctx.lineTo(x + dir * k * 10, y + drop);
            }
            ctx.stroke();
          }
          continue;
        }
        ctx.globalAlpha = hl ? 1 : a;
        ctx.beginPath(); pts.forEach(([x, y], q) => q ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
  }
  function stopThreads() {
    if (!threads) return;
    fx.style.opacity = 0;
    setTimeout(() => { cancelAnimationFrame(raf); fx.hidden = true; threads = null; snap = null; }, 800);
  }
  function play(key, cb) {
    doneCb = cb;
    box.hidden = false;
    box.className = "cut " + key;
    if (key === "crash") {
      // фари, удар, темрява
      img.style.backgroundImage = getComputedStyle($("bg")).backgroundImage;
      img.className = "cut-img zoomfast";
      later(900, () => flash.className = "cut-flash white");
      later(1300, () => flash.className = "cut-flash black");
      later(2600, finish);
    } else if (key === "ritual") {
      // кінематографічний наїзд камери, з'являються нитки
      img.style.backgroundImage = getComputedStyle($("bg")).backgroundImage;
      img.className = "cut-img slowzoom";
      box.classList.add("bars");
      later(600, startThreads);
      later(6500, finish);
    } else if (key === "scissors") {
      if (!threads) startThreads();
      snap = { th: threads.find(t => t.blue) };
      Sound.sfx("snip");
      later(1400, () => { flash.className = "cut-flash gold"; snap.th.cut = performance.now(); });
      later(3600, () => { snap = null; finish(); });
    } else if (key === "hood") {
      stopThreads();
      img.style.backgroundImage = `url("assets/cut/hood.jpg")`;
      img.className = "cut-img approach";
      later(3200, () => flash.className = "cut-flash white");
      later(3700, finish);
    } else if (key === "medallion") {
      // Аврора дістає медальйон: повільний наїзд і м'яке сяйво місячного каменя
      img.style.backgroundImage = `url("assets/cut/medallion.jpg")`;
      img.className = "cut-img slowzoom";
      box.classList.add("bars");
      later(1800, () => flash.className = "cut-flash moon");
      later(5600, finish);
    } else finish();
  }
  function video(key, cb) {
    if (key === "hood") stopThreads();
    // після відео ритуалу нитки лишаються світитися над галявиною (для сцени з ножицями)
    doneCb = key === "ritual" ? () => { startThreads(); cb && cb(); } : cb;
    box.hidden = false; box.className = "cut video";
    vid.hidden = false;
    vid.onended = finish;
    // спершу варіант під обрану зовнішність (suitcase_light.mp4), інакше загальний (suitcase.mp4)
    let tries = [`assets/video/${key}_${S.race}.mp4?v=76`, `assets/video/${key}.mp4?v=76`];
    const noVideo = () => {
      // відео немає — для кат-сцен є запасна анімація без відео
      if (["crash", "ritual", "hood"].includes(key)) {
        vid.hidden = true; vid.removeAttribute("src"); Sound.setDuck(1);
        doneCb = null; return play(key, cb);
      }
      finish();
    };
    vid.onerror = () => { tries.shift(); if (tries.length) { vid.src = tries[0]; vid.play().catch(() => {}); } else noVideo(); };
    vid.src = tries[0];
    Sound.setDuck(0.35);
    // помилку файлу обробляє onerror (там запасний варіант); тут — лише заборона автозапуску
    vid.play().catch(e => { if (e && e.name === "NotAllowedError") finish(); });
  }
  return { play, video, stopThreads };
})();

// назви сцен (## СЦЕНА …) — лише для автора; у грі плашок з назвами не показуємо
function sceneCard() {}
// ---------- виконання ----------
let waiting = "none"; // none | click | choice | pick
// умова @if: прапор, !прапор або стат: Темна_магія>=8, Репутація<5
function condOk(c) {
  const m = c.match(/^(.+?)(>=|<=|>|<)(\d+)$/);
  if (m) {
    const v = m[1] === "Темрява" ? darkTotal() : S.stats[statName(m[1].replace(/_/g, " "))] || 0, n = +m[3];
    return m[2] === ">=" ? v >= n : m[2] === "<=" ? v <= n : m[2] === ">" ? v > n : v < n;
  }
  const o = c.match(/^(!?)outfit=(.+)$/);
  if (o) return (S.outfit === o[2]) !== (o[1] === "!");
  return c.startsWith("!") ? !S.flags[c.slice(1)] : !!S.flags[c];
}
// пороги фіналів (перевірені скриптом raw/_chk/endcalc.py)
const ENDING = { dark: 50, darkWin: 80, power: 25, rep: 8 };
function run() {
  try { preloadAhead(); } catch (e) {}
  // виконує службові команди, поки не дійде до репліки/вибору
  for (let guard = 0; guard < 500; guard++) {
    const ins = instrAt(S.pos);
    if (!ins) return endEpisode();
    switch (ins.t) {
      case "scene": sceneCard(ins.title); break;
      case "@bg": if (S.cg) setCg("off"); setBg(ins.arg); break;
      case "@cg": setCg(ins.arg); break;
      case "@show": S.pinned = ins.arg; setSprite(ins.arg); break;
      case "@look": { const [k, v] = ins.arg.split(/\s+/); S.looks = S.looks || {}; if (!v || v === "off") delete S.looks[k]; else S.looks[k] = v; break; }
      case "@music": S.music = ins.arg === "off" ? null : ins.arg; Sound.music(S.music); break;
      case "@sfx": Sound.sfx(ins.arg); break;
      case "@voice": voiceBusy = true; $("scr-game").classList.add("voiceon"); Sound.voice(ins.arg, () => { voiceBusy = false; $("scr-game").classList.remove("voiceon"); }); break;
      case "@cutscene": save(); waiting = "cut"; return Cut.play(ins.arg, advance);
      case "@video": save(); waiting = "cut"; return Cut.video(ins.arg, advance);
      case "@if":
        // @if прапор — якщо є; @if !прапор — якщо немає
        // кілька умов через пробіл — мають виконуватися всі: @if teplo !vtekla
        if (!ins.arg.split(/\s+/).every(condOk)) {
          let p = nextPos(S.pos);
          // вкладені @if … @endif усередині пропускаються цілком
          for (let depth = 0; instrAt(p); p = nextPos(p)) {
            const t = instrAt(p).t;
            if (t === "@if") depth++;
            else if (t === "@endif") { if (!depth) break; depth--; }
          }
          S.pos = p;
        }
        break;
      case "@endif": break;
      // @path — Аврора діє за своїм характером (найбільший стат), напис угорі
      case "@path": {
        Object.values(PATHS).forEach(([f]) => delete S.flags[f]);
        const best = Object.keys(PATHS).reduce((a, b) => (S.stats[b] || 0) > (S.stats[a] || 0) ? b : a);
        S.flags[PATHS[best][0]] = true; S.path = best;
        toast(`✦ ${HERO} йде шляхом ${PATHS[best][1]}`); break;
      }
      // @ending — фінал за статами (темна магія, сила, репутація)
      case "@ending": {
        ["end_dark_win", "end_dark_lose", "end_slave", "end_good"].forEach(f => delete S.flags[f]);
        const st = k => S.stats[k] || 0, power = st("Магія") + st("Сила") + st("Контроль");
        let e;
        const dark = darkTotal();
        if (dark >= ENDING.dark) e = (dark >= ENDING.darkWin && power >= ENDING.power && st("Репутація") >= ENDING.rep) ? "end_dark_win" : "end_dark_lose";
        else e = (power >= ENDING.power && st("Репутація") >= ENDING.rep) ? "end_good" : "end_slave";
        S.flags[e] = true; break;
      }
      // @timer 15 — наступний вибір на час (пісочний годинник); не встигла — заново
      case "@timer": if (S.pos.ci == null) S.timer = { i: S.pos.i + 1, n: +ins.arg || 15 }; break;
      case "@end": return endEpisode();
      case "@outfit":
        if (ins.arg === "back") { if (S.prevOutfit) S.outfit = S.prevOutfit; break; }
        // святковий/офіційний/тренувальний одяг: запам'ятати повсякденний, щоб потім повернутися (@outfit back)
        if (["council", "train", "gala"].includes(ins.arg) && !["council", "train", "gala"].includes(outfitSet(S.outfit))) S.prevOutfit = S.outfit;
        save(); return openPick("outfit", ins.arg || "farm");
      case "@hair": save(); return openPick("hair");
      case "@makeup": save(); return openPick("makeup", ins.arg || "day");
      case "@room": save(); return openRoom();
      case "@statsinfo": save(); return openStatsInfo();
      // невдача: червоний екран з написом, далі (для [повтор]) — назад до вибору
      // кінцівка гри: золотий напис з назвою фіналу
      case "@finale": save(); return display({ t: "narr", text: "✦ " + ins.arg + " ✦", finale: true });
      case "@fail": save(); return display({ t: "narr", text: ins.arg || "Ви зазнали невдачі. Спробуйте ще раз", fail: true });
      case "say": case "narr": save(); preloadAhead(); return display(ins);
      case "choice": save(); preloadAhead(); return displayChoice(ins);
      default: console.warn("невідома команда", ins);
    }
    S.pos = nextPos(S.pos);
  }
}
let voiceBusy = false; // поки грає @voice, далі не клацнеш
function advance() {
  S.pos = nextPos(S.pos);
  run();
}

function display(ins) {
  waiting = "click";
  $("scr-game").classList.toggle("failon", !!ins.fail);
  $("scr-game").classList.toggle("finaleon", !!ins.finale);
  if (ins.finale) Sound.sfx("magic");
  if (ins.fail) Sound.sfx("fail");
  $("choices").innerHTML = "";
  const box = $("box");
  box.hidden = false;
  box.className = "box";
  if (ins.t === "narr") {
    box.classList.add("narr");
    $("name").textContent = "";
    setSprite(S.pinned);
  } else {
    const key = SPEAKERS[ins.who];
    S.pinned = null;
    if (ins.think) box.classList.add("think");
    $("name").textContent = SPEAKER_LABEL[ins.who] || NAME_CASE[key] || cap(ins.who);
    if (ins.think) $("name").insertAdjacentHTML("beforeend", THINK_ICON);
    setSprite(key || null, ins.expr);
  }
  typeText($("text"), ins.text);
}
const cap = s => s.charAt(0) + s.slice(1).toLowerCase();
// значок думок: хмаринка з трьома кульками, як у мультиках
const THINK_ICON = `<svg class="think-ico" viewBox="0 0 64 40" aria-label="думки"><circle cx="5" cy="35" r="3"/><circle cx="12" cy="28" r="4"/><circle cx="20" cy="20" r="5"/><path d="M30 26c-5 0-7-6-3-9-1-6 6-9 10-6 2-5 10-5 12 0 6-2 11 4 8 9 4 3 2 9-3 9-2 4-9 4-11 1-3 3-10 3-12-1-1 0-1 0-1-3z"/></svg>`;

// ---------- вибір на час: пісочний годинник і цокання ----------
const Timer = (() => {
  let h = 0, left = 0;
  const el = () => {
    let e = $("hourglass");
    if (!e) {
      e = document.createElement("div"); e.id = "hourglass"; e.className = "hourglass";
      e.innerHTML = `<svg viewBox="0 0 40 60" aria-hidden="true"><path class="hg-frame" d="M6 3h28M6 57h28M9 3c0 14 9 19 9 27S9 43 9 57M31 3c0 14-9 19-9 27s9 13 9 27"/>
        <clipPath id="hgTop"><path d="M10 6h20c0 10-7 16-10 22C17 22 10 16 10 6z"/></clipPath>
        <clipPath id="hgBot"><path d="M20 32c3 6 10 12 10 22H10c0-10 7-16 10-22z"/></clipPath>
        <rect class="hg-top" clip-path="url(#hgTop)" x="8" y="6" width="24" height="24"/>
        <rect class="hg-bot" clip-path="url(#hgBot)" x="8" y="54" width="24" height="0"/>
        <line class="hg-stream" x1="20" y1="28" x2="20" y2="54"/></svg><b></b>`;
      $("scr-game").appendChild(e);
    }
    return e;
  };
  function draw(n, total) {
    const e = el(), k = n / total;
    e.querySelector(".hg-top").setAttribute("y", String(6 + 24 * (1 - k)));
    e.querySelector(".hg-bot").setAttribute("y", String(54 - 22 * (1 - k)));
    e.querySelector(".hg-bot").setAttribute("height", String(22 * (1 - k)));
    e.querySelector("b").textContent = n;
    e.classList.toggle("hurry", n <= 5);
  }
  function start(total) {
    stop(); left = total;
    const e = el(); e.hidden = false; draw(left, total); Sound.sfx("tick");
    h = setInterval(() => {
      left--;
      if (left <= 0) { stop(); return timeout(); }
      draw(left, total); Sound.sfx("tick");
    }, 1000);
  }
  function stop() { clearInterval(h); h = 0; const e = $("hourglass"); if (e) e.hidden = true; }
  function timeout() {
    if (!S.timer || !$("scr-game").classList.contains("on")) return;
    $("choices").innerHTML = "";
    S.pos = { i: S.timer.i - 1 }; // після напису — знову до того ж вибору (і знову на час)
    save();
    display({ t: "narr", text: "Час вийшов! Ви не встигли. Спробуйте ще раз", fail: true });
  }
  return { start, stop };
})();

function displayChoice(ins) {
  waiting = "choice";
  $("box").hidden = true;
  setSprite("aurora");
  const wrap = $("choices");
  wrap.innerHTML = "";
  // питання зі сценарію (ins.q) — лише для автора, у грі не показується
  const tried = (S.tried && S.tried[S.ep + ":" + S.pos.i]) || [];
  if (S.timer && S.pos.ci == null && S.timer.i === S.pos.i) Timer.start(S.timer.n);
  ins.opts.forEach((o, oi) => {
    if (tried.includes(oi)) return; // уже обраний неправильний варіант — більше не пропонуємо
    const b = document.createElement("button");
    // вибір зі стат-умовою: «Сила 15» — якщо набрано менше, кнопка закрита
    const req = Object.entries(o.req);
    const locked = req.some(([k, v]) => (S.stats[k] || 0) < v);
    b.className = "opt" + (o.cost ? " paid" : "") + (req.length ? " req" : "") + (locked ? " locked" : "");
    b.innerHTML = `<span class="t"></span>` +
      (req.length ? `<span class="need">${locked ? "🔒 " : "✓ "}${req.map(([k, v]) => `${k} ${v}`).join(", ")}</span>` : "") +
      (o.cost ? `<span class="cost">💎 ${o.cost}</span>` : "");
    b.querySelector(".t").textContent = o.text;
    b.onclick = e => {
      e.stopPropagation();
      if (locked) return toast(`Потрібно: ${req.map(([k, v]) => `${k} ${v}`).join(", ")}`);
      choose(ins, oi);
    };
    wrap.appendChild(b);
  });
}
const fmtStats = st => Object.entries(st).map(([k, v]) => v < 0 ? `${LOVE_STATS.includes(k) ? "💔 " : ""}−${-v} ${k}`
  : (LOVE_STATS.includes(k) ? "♥ " : "+") + (v > 1 ? v + " " : "") + k).join("   ");

function choose(ins, oi) {
  const o = ins.opts[oi];
  if (!spend(o.cost)) return;
  Timer.stop();
  if (!o.retry) S.timer = null;
  // любовна сцена (є преміальний вибір зі стосунками): безкоштовні варіанти не дають нічого, крім мінусів
  const loveScene = ins.opts.some(x => x.cost && LOVE_STATS.some(k => x.stats[k] > 0));
  const got = {};
  for (const [k, v] of Object.entries(o.stats)) {
    // стосунки з фаворитами (Вілл, Клаус) ростуть лише від преміальних виборів 💎; мінуси — завжди
    if (v > 0 && !o.cost && !o.free && (LOVE_STATS.includes(k) || loveScene)) continue;
    // Магія, Контроль, Сила — лише у світі ельфів
    if (POWER_STATS.includes(k) && !powerOn()) continue;
    got[k] = v;
    S.stats[k] = Math.max(0, (S.stats[k] || 0) + v);
    S.gain[k] = (S.gain[k] || 0) + v;
  }
  o.flags.forEach(f => S.flags[f] = true);
  if (!o.hidden && Object.keys(got).length) toast(fmtStats(got));
  $("choices").innerHTML = "";
  const ci = S.pos.i, key = S.ep + ":" + ci;
  S.tried = S.tried || {};
  if (o.retry && !o.keep) S.tried[key] = [...(S.tried[key] || []), oi];
  else if (o.retry) {}
  else delete S.tried[key];
  S.pos = o.body.length ? { ci, oi, j: 0 } : { i: o.retry ? ci : ci + 1 };
  run();
}

// ---------- вибір зовнішності / одягу / зачіски ----------
let pick = null;
const WARDROBE_BG = `url("assets/ui/wardrobe.jpg?v=${CGV}")`;
// ціна речі: куплене раніше вдруге не оплачується
const itemCost = it => pick && pick.kind === "outfit" && S.owned && S.owned.includes(it.id) ? 0 : it.cost || 0;
function openPick(kind, set, wardrobe) {
  if (!wardrobe) waiting = "pick";
  let items = kind === "race" ? RACES : kind === "outfit" ? OUTFITS[set] : kind === "makeup" ? MAKEUPS.filter(m => m.set === (set || "day")) : HAIRS;
  if (kind === "outfit" && !wardrobe) items = items.filter(o => !o.hidden);
  if (wardrobe) items = wardrobe;
  pick = { kind, items, idx: 0, wardrobe: !!wardrobe, back: waiting };
  if (wardrobe) pick.idx = Math.max(0, items.findIndex(o => o.id === S.outfit));
  $("pick-title").textContent = wardrobe ? "Гардероб" : kind === "race" ? "Обери, як виглядає твоя героїня"
    : kind === "outfit" ? "Обери вбрання" : kind === "makeup" ? "Обери макіяж" : "Обери зачіску";
  $("pick-sprite").classList.toggle("zoom", kind === "makeup");
  $("pick-bg").style.backgroundImage = kind === "race" || wardrobe ? WARDROBE_BG
    : getComputedStyle($("bg")).backgroundImage;
  $("pick-close").hidden = !wardrobe;
  show("scr-pick");
  drawPick();
}
function drawPick() {
  const it = pick.items[pick.idx];
  $("pick-name").textContent = it.name;
  const c = pick.wardrobe ? 0 : itemCost(it);
  $("pick-cost").textContent = c ? `💎 ${c}` : "";
  const note = it.note || "";
  let src, race = S.race, mk = S.makeup || "nude";
  if (pick.kind === "race") { race = it.id; src = auroraSrc(it.id, "base", "loose"); mk = "nude"; }
  else if (pick.kind === "outfit") src = auroraSrc(S.race, it.id, "loose");
  else if (pick.kind === "makeup") { src = auroraSrc(); mk = it.id; }
  else src = auroraSrc(S.race, S.outfit, it.id);
  $("pick-note").textContent = note;
  const wrap = $("pick-sprite");
  wrap.style.opacity = 0;
  drawChar(wrap, src, "aurora", "neutral", mk, () => wrap.style.opacity = 1, race);
}
$("pick-prev").onclick = () => { pick.idx = (pick.idx + pick.items.length - 1) % pick.items.length; drawPick(); };
$("pick-next").onclick = () => { pick.idx = (pick.idx + 1) % pick.items.length; drawPick(); };
$("pick-ok").onclick = () => {
  const it = pick.items[pick.idx];
  if (pick.wardrobe) {
    // гардероб: переодягнутися й повернутися туди ж, де була гра
    S.outfit = it.id; save(); show("scr-game"); waiting = pick.back;
    const sp = $("sprite"); if (sp.dataset.key === "aurora") { sp.dataset.on = ""; setSprite("aurora", curExpr); }
    pick = null; return;
  }
  if (!spend(itemCost(it))) return;
  if (pick.kind === "race") { S.race = it.id; S.outfit = "base"; save(); show("scr-game"); return run(); }
  if (pick.kind === "outfit") {
    S.outfit = it.id;
    // у гардероб потрапляють безкоштовні речі цього набору й куплена
    S.owned = S.owned || [];
    for (const o of pick.items) if ((!o.cost || o.id === it.id) && !S.owned.includes(o.id)) S.owned.push(o.id);
  }
  if (pick.kind === "hair") S.hair = it.id;
  if (pick.kind === "makeup") S.makeup = it.id;
  show("scr-game");
  advance();
};

$("pick-close").onclick = () => { if (!pick || !pick.wardrobe) return; show("scr-game"); waiting = pick.back; pick = null; };
// ---------- гардероб: кнопка зверху; речі додаються по ходу історії ----------
$("btn-wardrobe").onclick = e => {
  e.stopPropagation();
  if (waiting !== "click" && waiting !== "choice") return toast("Гардероб відкриється трохи згодом");
  const elf = ELF_SETS.includes(outfitSet(S.outfit));
  const list = (S.owned || []).filter(id => ELF_SETS.includes(outfitSet(id)) === elf).map(outfitInfo);
  if (!list.some(o => o.id === S.outfit) && S.outfit !== "base") list.unshift(outfitInfo(S.outfit));
  if (list.length < 2) return toast(elf ? "Ельфійський одяг з'явиться по ходу історії" : "Нові речі з'являться по ходу історії");
  openPick("outfit", null, list);
};
// ---------- пояснення статів (перед першим вибором) ----------
function openStatsInfo() {
  waiting = "info";
  $("stats-title").textContent = "Характер " + HERO_GEN;
  $("stats-list").innerHTML = `<p class="info-lead">Твої вибори формують героїню. Кожен стат відкриває нові можливості в історії:</p>` +
    Object.entries(STAT_INFO).map(([k, v]) => `<div class="info-row"><b>${k}</b><span>${v}</span></div>`).join("") +
    `<p class="info-lead">♥ Стосунки з Віллом і Клаусом ростуть лише від особливих виборів 💎.</p>`;
  $("stats-close").textContent = "Зрозуміло";
  $("stats-modal").hidden = false;
}

// ---------- вибір кімнати: огляд кожної кімнати, потім іконки ----------
let room = null;
const roomUrl = id => `assets/bg/aurora_room_${id}.jpg`;
function roomShow(id, mode, dur) {
  const v = $("room-view");
  v.className = "room-view";
  v.style.backgroundImage = `url("${roomUrl(id)}")`;
  void v.offsetWidth; // перезапуск анімації
  if (dur) v.style.setProperty("--dur", dur + "ms");
  v.classList.add(mode);
}
function openRoom() {
  waiting = "pick";
  ROOMS.forEach(r => { new Image().src = roomUrl(r.id); });
  room = { idx: 0, tour: 0, timer: null };
  $("room-panel").hidden = true;
  show("scr-room");
  roomTour();
}
const TOUR_MS = 5200;
function roomTour() {
  clearTimeout(room.timer);
  if (room.tour >= ROOMS.length) return roomChoose();
  const r = ROOMS[room.tour];
  $("room-cap").innerHTML = "";
  $("room-cap").textContent = r.name;
  if (r.cost) $("room-cap").insertAdjacentHTML("beforeend", `<b>💎 ${r.cost}</b>`);
  roomShow(r.id, "pan", TOUR_MS - 300);
  room.timer = setTimeout(() => { room.tour++; roomTour(); }, TOUR_MS);
}
// клік під час огляду — одразу до наступної кімнати
$("room-view").onclick = () => { if (room && room.tour < ROOMS.length) { room.tour++; roomTour(); } };
function roomChoose() {
  $("room-cap").textContent = "";
  const box = $("room-icons");
  box.innerHTML = "";
  ROOMS.forEach((r, i) => {
    const b = document.createElement("button");
    b.className = "ricon";
    b.innerHTML = `<div class="th"></div><span></span>` + (r.cost ? `<span class="c">💎 ${r.cost}</span>` : `<span class="c">безкоштовно</span>`);
    b.querySelector(".th").style.backgroundImage = `url("${roomUrl(r.id)}")`;
    b.querySelector("span").textContent = r.name;
    b.onclick = () => roomSelect(i);
    box.appendChild(b);
  });
  $("room-panel").hidden = false;
  roomSelect(room.idx);
}
function roomSelect(i) {
  room.idx = i;
  $("room-icons").querySelectorAll(".ricon").forEach((b, k) => b.classList.toggle("on", k === i));
  const r = ROOMS[i];
  $("room-cost").textContent = r.cost ? `💎 ${r.cost}` : "";
  roomShow(r.id, "sway");
}
$("room-ok").onclick = () => {
  const r = ROOMS[room.idx];
  if (!spend(r.cost)) return;
  S.room = r.id;
  ROOMS.forEach(x => delete S.flags["room_" + x.id]);
  S.flags["room_" + r.id] = true;
  room = null;
  show("scr-game");
  if (S.bg) setBg(S.bg); setCg(S.cg || "off", true);
  advance();
};

// ---------- кінець серії ----------
function endEpisode() {
  waiting = "none"; if (S.cg) setCg("off");
  S.done = true;
  save();
  $("end-sub").textContent = window.STORY[S.ep].title;
  $("btn-end").textContent = nextEp(S.ep) ? `Серія ${epNum(nextEp(S.ep))}` : "До меню";
  $("scr-end").style.backgroundImage = `url("assets/ui/end.jpg")`;
  const list = $("end-list");
  list.innerHTML = "";
  const rows = [
    ...CHAR_STATS.map(k => [k, ""]), ...(powerOn() ? POWER_STATS : []).map(k => [k, "power"]), ...LOVE_STATS.map(k => [k, "love"]),
  ].filter(([k]) => S.gain[k] || S.stats[k]);
  for (const [k, cls] of rows) {
    const r = document.createElement("div");
    r.className = "stat-row " + cls;
    const label = LOVE_STATS.includes(k) ? `♥ ${k}` : k;
    const g = S.gain[k] || 0;
    r.innerHTML = `<span></span><span class="plus">${S.stats[k]}${g ? ` (${g > 0 ? "+" : "−"}${Math.abs(g)})` : ""}</span>`;
    r.firstChild.textContent = label;
    list.appendChild(r);
  }
  // подарунок за проходження: 1 серія +50, кожна наступна +5, уся історія +100 (лише раз)
  S.rewarded = S.rewarded || {};
  let gift = S.rewarded[S.ep];
  if (gift == null) {
    gift = S.ep === EPS[0] ? GEMS_EP1 : GEMS_EP;
    if (!nextEp(S.ep) && EPS.length >= STORIES[0].total) gift += GEMS_STORY;
    S.rewarded[S.ep] = gift; S.gems = (S.gems || 0) + gift; save();
  }
  $("end-gift").hidden = GEMS_UNLIMITED;
  $("end-gift").textContent = `🎁 Подарунок за серію: +${gift} 💎`;
  drawGems();
  show("scr-end");
}


// ---------- панель характеру ----------
$("btn-sound").onclick = e => { e.stopPropagation(); $("btn-sound").classList.toggle("off", !Sound.toggle()); };
$("btn-sound").classList.toggle("off", !Sound.on);
$("btn-stats").onclick = e => {
  e.stopPropagation();
  const max = Math.max(5, ...Object.values(S.stats));
  const group = (title, keys, cls) => `<div class="group-title">${title}</div>` + keys.map(k =>
    `<div class="bar ${cls}"><span>${LOVE_STATS.includes(k) ? "♥ " + k : k}</span><div class="track"><div class="fill" style="width:${100 * S.stats[k] / max}%"></div></div><b>${S.stats[k]}</b></div>`).join("");
  $("stats-title").textContent = HERO; $("stats-close").textContent = "Закрити";
  $("stats-list").innerHTML = group("Характер", CHAR_STATS, "") + (powerOn() ? group("Сила", POWER_STATS, "power") : "") + group("Стосунки", LOVE_STATS, "love");
  $("stats-modal").hidden = false;
};
$("stats-close").onclick = e => {
  e.stopPropagation();
  $("stats-modal").hidden = true;
  if (waiting === "info") { waiting = "none"; advance(); }
};

// ---------- керування ----------
$("scr-game").addEventListener("click", () => {
  if (voiceBusy) { Sound.voiceTap(); return; }
  if (waiting !== "click") return;
  if (finishTyping()) return;
  advance();
});
document.addEventListener("keydown", e => {
  if (!$("scr-game").classList.contains("on")) return;
  if (waiting === "click" && !voiceBusy && (e.key === " " || e.key === "Enter")) { e.preventDefault(); if (!finishTyping()) advance(); }
  if (waiting === "choice" && /^[1-9]$/.test(e.key)) {
    const b = $("choices").querySelectorAll(".opt")[+e.key - 1];
    if (b) b.click();
  }
});
$("btn-home").onclick = e => { e.stopPropagation(); save(); openMenu(); };

// ---------- головне меню застосунку: усі історії ----------
// нові історії додаються сюди
const STORIES = CFG.stories || [
  { id: "nytky", title: "Нитки долі", cover: "assets/ui/cover.jpg", badge: "Нова", chip: "Таємниця · Кохання · Магія",
    blurb: "Після сиротинця Аврора їде працювати на ферму, сподіваючись нарешті на краще життя. Та привітні господарі приховують щось моторошне — і кожна ніч наближає її до страшної правди.",
    total: 31, // скільки серій буде за романом (поки історія пишеться)
    short: "Ферма, нічні вогні й хлопець, якому наказали мовчати", save: SAVE_KEY },
  { id: "kroviu", title: "Кров'ю підписано", cover: "kroviu/assets/ui/cover.jpg", href: "kroviu/", badge: "Нова", chip: "Вампіри · Кохання · Таємниця",
    blurb: "Після загибелі батьків Мія повертається до тихого містечка над рікою. Нові однокласники — двоє братів, які надто багато про неї знають. І обидва старші, ніж здаються.",
    total: 3, short: "Двоє братів, одна таємниця і місто, де ніхто не вмирає просто так", save: "kroviu_save_v1" },
];
let hubTab = "all";
// «Серій: 13 з 31» — поки історія пишеться; коли всі вийшли — «13 серій»
// правильне закінчення: 1 серія, 3 серії, 5 серій, 21 серія, 31 серія
const serii = n => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? "серія" : d >= 2 && d <= 4 && (h < 12 || h > 14) ? "серії" : "серій"; };
const epsLine = s => s.href ? `${s.total} ${serii(s.total)}` : s.total && s.total > EPS.length ? `Серій: ${EPS.length} з ${s.total}` : `${EPS.length} ${serii(EPS.length)}`;
function openHub() {
  const f = STORIES[0];
  const feat = $("hub-feat");
  feat.style.backgroundImage = `url("${f.cover}")`;
  feat.innerHTML = `<div class="badge"></div><div class="info"><div class="chip"></div><h2></h2><p></p><div class="eps"></div><button class="open">Відкрити</button></div>`;
  feat.querySelector(".eps").textContent = epsLine(f);
  feat.querySelector(".badge").textContent = f.badge;
  feat.querySelector(".chip").textContent = f.chip;
  feat.querySelector("h2").textContent = f.title;
  feat.querySelector("p").textContent = f.blurb;
  feat.onclick = () => openStory(f.id);
  $("hub-dots").innerHTML = STORIES.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("");
  const list = hubTab === "mine" ? STORIES.filter(s => localStorage.getItem(s.save)) : STORIES;
  const grid = $("hub-grid");
  grid.innerHTML = "";
  for (const s of list) {
    const c = document.createElement("div");
    c.className = "card";
    c.innerHTML = `<div class="pic"><div class="ct"></div></div><h4></h4><small></small>`;
    c.querySelector(".pic").style.backgroundImage = `url("${s.cover}")`;
    c.querySelector(".ct").textContent = s.title;
    c.querySelector("h4").textContent = s.title;
    c.querySelector("small").textContent = s.short + " · " + epsLine(s);
    c.onclick = () => openStory(s.id);
    grid.appendChild(c);
  }
  if (hubTab === "all") grid.insertAdjacentHTML("beforeend", `<div class="card soon"><div class="pic"><b>✦</b>Нові історії<br>незабаром</div></div>`);
  else if (!list.length) grid.innerHTML = `<div class="hub-empty">Ти ще не почала жодної історії</div>`;
  show("scr-hub");
}
function openStory(id) { const s = STORIES.find(s => s.id === id); if (s && s.href) location.href = s.href; else openMenu(); }
document.querySelectorAll(".hub-tabs .tab").forEach(t => t.onclick = () => {
  hubTab = t.dataset.tab;
  document.querySelectorAll(".hub-tabs .tab").forEach(x => x.classList.toggle("on", x === t));
  openHub();
});
$("btn-hub").onclick = openHub;

// ---------- меню історії ----------
const nextEp = ep => EPS[EPS.indexOf(ep) + 1];
function openMenu() {
  const sv = load();
  const nx = sv && sv.done && nextEp(sv.ep);
  $("btn-play").textContent = !sv ? "Грати" : nx ? `Серія ${epNum(nx)}` : sv.done ? "Переграти історію" : `Продовжити · Серія ${epNum(sv.ep)}`;
  $("btn-restart").hidden = !sv;
  const shown = !sv ? EPS[0] : nx || sv.ep;
  $("ep-line").textContent = window.STORY[shown].title.replace(/^Серія (\d+)\. /, "Серія $1 · ") + "  ·  " + epsLine(STORIES[0]);
  $("cover").style.backgroundImage = `url("assets/ui/cover.jpg")`;
  $("scr-menu").style.backgroundImage = `url("assets/ui/menu.jpg")`;
  Sound.music(null);
  show("scr-menu");
}
function startNew() {
  S = fresh(); setCg("off");
  useEp(EPS[0]);
  save();
  setSprite(null);
  openPick("race");
}
function startEp(ep) {
  useEp(ep);
  Object.assign(S, { pos: { i: 0 }, gain: {}, done: false, bg: null, pinned: null, cg: null, tried: {} }); setCg("off");
  recomputeLooks();
  save();
  setSprite(null);
  show("scr-game");
  run();
}
$("btn-play").onclick = () => {
  const sv = load();
  if (!sv) return startNew();
  S = sv;
  useEp(S.ep);
  if (S.done) return nextEp(S.ep) ? startEp(nextEp(S.ep)) : startNew();
  recomputeLooks();
  Sound.music(S.music);
  show("scr-game");
  if (S.bg) setBg(S.bg); setCg(S.cg || "off", true);
  run();
};
$("btn-end").onclick = () => nextEp(S.ep) ? startEp(nextEp(S.ep)) : openMenu();
$("btn-restart").onclick = startNew;
$("btn-settings").onclick = () => {
  const _b = $("ep-line"); if (_b.dataset.sure !== "1") { _b.dataset.sure = "1"; _b._t = _b.textContent; _b.textContent = "Натисни ⚙ ще раз, щоб скинути весь прогрес"; setTimeout(() => { if (_b.dataset.sure === "1") { _b.dataset.sure = ""; _b.textContent = _b._t; } }, 3000); return; } _b.dataset.sure = ""; _b.textContent = _b._t; if (true) { localStorage.removeItem(SAVE_KEY); openMenu(); }
};

// ---------- шестерня: перевірка окремих серій (пароль 1212) ----------
const DEV_KEY = "nytky_dev_unlocked", DEV_BACKUP = SAVE_KEY + "_backup";
function devView(which) {
  $("dev-lock").hidden = which !== "lock";
  $("dev-stories").hidden = which !== "stories";
  $("dev-eps").hidden = which !== "eps";
  $("dev-title").textContent = which === "eps" ? STORIES[0].title : "Перевірка серій";
  $("dev-back").onclick = which === "eps" ? () => devView("stories") : openHub;
  $("dev-restore").hidden = !localStorage.getItem(DEV_BACKUP);
}
function openDev() {
  Sound.music(null);
  if (localStorage.getItem(DEV_KEY)) devStories(); else { devView("lock"); $("dev-pass").value = ""; $("dev-err").textContent = ""; }
  show("scr-dev");
}
function devStories() {
  const box = $("dev-stories");
  box.innerHTML = "";
  for (const s of STORIES) {
    const c = document.createElement("div");
    c.className = "card";
    c.innerHTML = `<div class="pic"><div class="ct"></div></div><h4></h4><small></small>`;
    c.querySelector(".pic").style.backgroundImage = `url("${s.cover}")`;
    c.querySelector(".ct").textContent = s.title;
    c.querySelector("h4").textContent = s.title;
    c.querySelector("small").textContent = epsLine(s);
    c.onclick = devEps;
    box.appendChild(c);
  }
  devView("stories");
}
function devEps() {
  const sv = load();
  if (sv && sv.race) $("dev-race").value = sv.race;
  const grid = $("dev-grid");
  grid.innerHTML = "";
  for (let n = 1; n <= STORIES[0].total; n++) {
    const ep = EPS[n - 1], b = document.createElement("button");
    b.className = "dev-ep" + (ep ? "" : " off");
    b.innerHTML = `<b>${n}</b><small></small>`;
    b.querySelector("small").textContent = ep ? window.STORY[ep].title.replace(/^Серія \d+\.\s*/, "") : "незабаром";
    if (ep) b.onclick = () => devStart(ep); else b.disabled = true;
    grid.appendChild(b);
  }
  devView("eps");
}
function devStart(ep) {
  // справжній прогрес відкладаємо один раз, щоб можна було повернути
  const real = localStorage.getItem(SAVE_KEY);
  if (real && !localStorage.getItem(DEV_BACKUP) && !(load() || {}).dev) localStorage.setItem(DEV_BACKUP, real);
  S = fresh(); S.dev = true;
  S.race = $("dev-race").value;
  const n = epNum(ep);
  S.outfit = n >= 7 ? "elfgreen" : n === 1 ? "base" : "cream";
  S.room = "mid";
  if ($("dev-stats").checked) for (const k of [...CHAR_STATS, ...POWER_STATS, ...LOVE_STATS]) S.stats[k] = 20;
  if (ep === EPS[0]) { setCg("off"); useEp(ep); save(); setSprite(null); return openPick("race"); }
  startEp(ep);
}
$("btn-dev").onclick = openDev;
$("dev-ok").onclick = () => {
  // пароль 1212 (пробіли й інші знаки з телефонної клавіатури ігноруються)
  const digits = $("dev-pass").value.replace(/[^0-9]/g, "");
  if (digits === "1212") { localStorage.setItem(DEV_KEY, "1"); devStories(); }
  else { $("dev-err").textContent = "Неправильний пароль"; $("dev-pass").select(); }
};
$("dev-pass").onkeydown = e => { if (e.key === "Enter") $("dev-ok").click(); };
$("dev-restore").onclick = () => {
  const b = localStorage.getItem(DEV_BACKUP);
  if (b) { localStorage.setItem(SAVE_KEY, b); localStorage.removeItem(DEV_BACKUP); }
  openMenu();
};

// для тестів: index.html#test=<рядок>,<зовнішність>,<одяг>[,end|pick][,ep2]
const tm = location.hash.match(/^#test=(\d+),(\w+),(\w+)(?:,(\w*))?(?:,(ep\d+))?/);
if (tm) {
  localStorage.removeItem(SAVE_KEY);
  S = fresh(); setCg("off");
  useEp(tm[5] || EPS[0]);
  S.race = tm[2]; S.outfit = tm[3]; S.pos = { i: +tm[1] }; S.test = true;
  S.stats["Співчуття"] = 3; S.gain["Співчуття"] = 3; S.stats["Рішучість"] = 2; S.gain["Рішучість"] = 2;
  S.stats["Вілл"] = 2; S.gain["Вілл"] = 2; S.stats["Контроль"] = 1; S.gain["Контроль"] = 1;
  if (tm[4] === "end") endEpisode();
  else if (tm[4] === "pick") openPick("race");
  else {
    // відновити останній фон перед потрібним рядком
    for (let i = 0; i < +tm[1]; i++) if (SCRIPT[i].t === "@bg") S.bg = SCRIPT[i].arg;
    recomputeLooks();
    show("scr-game"); if (S.bg) setBg(S.bg); run();
  }
} else if (location.hash === "#story") openMenu();
else openHub();
window.__nytky = { get SCRIPT() { return SCRIPT; }, SCRIPTS, get S() { return S; }, Cut, setCg };
})();