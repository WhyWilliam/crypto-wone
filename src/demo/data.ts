export const cash = (value: number) =>
  "$" + new Intl.NumberFormat("ru-RU").format(value);

export const workplace = {
  balance: 0,
  coins: 120,
  rank: "Стажёр",
  steps: 10,
  employers: [
    { name: "Orbit Works", symbol: "orbit", slogan: "Точная сборка электроники", minutes: "5–8", reward: 65 },
    { name: "Forma Lab", symbol: "stripes", slogan: "Производство модульных систем", minutes: "5–8", reward: 65 },
    { name: "Volt Industries", symbol: "bolt", slogan: "Энергия для промышленных сетей", minutes: "5–8", reward: 65 },
  ],
  tasks: [
    { title: "Собери 10 компонентов", extra: 0 },
    { title: "Собери блоки питания", extra: 10 },
    { title: "Собери модуль управления", extra: 20 },
  ],
} as const;
export const art = {
  workshop: 0,
  assembly: 1,
  cafe: 2,
  logistics: 3,
  gpu: 4,
  steel: 5,
  chip: 6,
  server: 7,
  ore: 8,
  bench: 9,
  packages: 10,
  power: 11,
  warehouse: 12,
  memory: 13,
  supply: 14,
  board: 15,
} as const;
export type ArtName = keyof typeof art;
export const businesses: {
  id: string;
  name: string;
  category: string;
  art: ArtName;
  income: number;
  level: number;
  staff: number;
  price: number;
}[] = [
  {
    id: "workshop",
    name: "Мастерская",
    category: "Услуги",
    art: "workshop",
    income: 84,
    level: 3,
    staff: 2,
    price: 4200,
  },
  {
    id: "assembly",
    name: "Сборка техники",
    category: "Производство",
    art: "assembly",
    income: 596,
    level: 2,
    staff: 3,
    price: 12500,
  },
  {
    id: "logistics",
    name: "Логистика",
    category: "Услуги",
    art: "logistics",
    income: 210,
    level: 2,
    staff: 2,
    price: 8600,
  },
  {
    id: "cafe",
    name: "Кафе",
    category: "Торговля",
    art: "cafe",
    income: 120,
    level: 1,
    staff: 2,
    price: 6800,
  },
];
export const products: {
  id: ArtName;
  name: string;
  detail: string;
  price: number;
  quantity: string;
  category: string;
}[] = [
  {
    id: "gpu",
    name: "Видеокарта",
    detail: "VTX 8 · 12 шт.",
    price: 8500,
    quantity: "3 шт.",
    category: "Техника",
  },
  {
    id: "steel",
    name: "Сталь",
    detail: "Партия 100 кг",
    price: 65,
    quantity: "24 кг",
    category: "Сырьё",
  },
  {
    id: "chip",
    name: "Компоненты",
    detail: "Партия 20 шт.",
    price: 180,
    quantity: "12 шт.",
    category: "Продукция",
  },
  {
    id: "server",
    name: "Сервер",
    detail: "Вычисления · ур. 2",
    price: 12400,
    quantity: "1 шт.",
    category: "Техника",
  },
  {
    id: "packages",
    name: "Упаковка",
    detail: "25 комплектов",
    price: 25,
    quantity: "25 шт.",
    category: "Сырьё",
  },
  {
    id: "memory",
    name: "Модуль памяти",
    detail: "16 ГБ · 8 шт.",
    price: 240,
    quantity: "8 шт.",
    category: "Продукция",
  },
];
export const jobs: {
  id: ArtName;
  title: string;
  detail: string;
  pay: number;
  locked?: boolean;
}[] = [
  { id: "ore", title: "Добыча сырья", detail: "5 минут · без опыта", pay: 40 },
  {
    id: "bench",
    title: "Сборка деталей",
    detail: "8 минут · точность",
    pay: 65,
  },
  { id: "packages", title: "Доставка", detail: "10 минут · маршрут", pay: 80 },
  {
    id: "gpu",
    title: "Ремонт техники",
    detail: "12 минут · навык 2",
    pay: 120,
    locked: true,
  },
];
export const contracts: {
  id: string;
  art: ArtName;
  title: string;
  seller: string;
  detail: string;
  payment: number;
  cost: number;
}[] = [
  {
    id: "components",
    art: "chip",
    title: "Компоненты для Atlas",
    seller: "Atlas Mining",
    detail: "20 шт. · срок 6 часов",
    payment: 1200,
    cost: 900,
  },
  {
    id: "delivery",
    art: "packages",
    title: "Доставка для North Trade",
    seller: "North Trade",
    detail: "1 груз · срок 30 минут",
    payment: 80,
    cost: 12,
  },
  {
    id: "steel",
    art: "steel",
    title: "Партия стали",
    seller: "МеталлТрейд",
    detail: "100 кг · срок 12 часов",
    payment: 6500,
    cost: 4600,
  },
];

export const guideSteps = [
  { title: "Твой первый заказ уже открыт", rows: [
    ["Работай", "Выбери компанию и собери компоненты. За первый заказ ты получишь $65."],
    ["Торгуй", "Открой рынок, сравни цены и посмотри, что нужно другим игрокам."],
    ["Строй", "Изучи мастерские и выбери, какое дело хочешь открыть."],
  ] },
  { title: "От детали до выплаты", rows: [
    ["Найди работу", "На главной нажми «К заказу» и выбери работодателя."],
    ["Начни сборку", "Установи все детали. Заполненные квадраты показывают твой прогресс."],
    ["Получи оплату", "Когда заказ готов, награда появится в кошельке автоматически."],
  ] },
  { title: "Освойся в городе", rows: [
    ["Рынок", "Смотри предложения и стоимость материалов на главной."],
    ["Мир", "Открой карту, чтобы найти мастерскую, склад и рынок."],
    ["Профиль", "В настройках можно сменить тему и снова открыть инструкцию."],
  ] },
] as const;

export const homeActions = [
  ["briefcase", "Работа", "work"], ["market", "Рынок", "market"],
  ["contract", "Заказы", "contracts"], ["box", "Склад", "warehouse"],
  ["wrench", "Дело", "business"],
] as const;

export const worldRanking = [
            ["Atlas Mining", "$482 630", "Вычисления"],
            ["МеталлТрейд", "$421 000", "Материалы"],
            ["North Trade", "$318 400", "Торговля"],
            ["Northline", "$38 420", "Электроника"],
          ] as const;


export const companyFeed = [
  { id: "orbit-hiring", company: "Orbit Works", icon: "world", type: "ВАКАНСИЯ",
    title: "Нужны сборщики", description: "Сборка электроники · без опыта",
    detail: "$65 за заказ", author: "Анна · руководитель", action: "Подробнее", route: "work" },
  { id: "forma-news", company: "Forma Lab", icon: "business", type: "НОВОСТЬ",
    title: "Расширяем производство", description: "Открываем новую линию модульных систем",
    detail: "Новости компании", author: "Марк · владелец", action: "О компании", route: "company/assembly" },
  { id: "volt-hiring", company: "Volt Industries", icon: "energy", type: "ВАКАНСИЯ",
    title: "Собираем команду", description: "Производство блоков питания · обучение",
    detail: "$65 за заказ", author: "Елена · директор", action: "Подробнее", route: "work" },
] as const;
