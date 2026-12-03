export const cash = (value: number) =>
  "$" + new Intl.NumberFormat("ru-RU").format(value);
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
