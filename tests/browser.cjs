// Run against the built app with Playwright installed in the test environment.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROME_BIN
      ? { executablePath: process.env.CHROME_BIN }
      : {}),
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: "ru-RU",
      reducedMotion: "reduce",
    });
    const page = await context.newPage(),
      errors = [];
    page.setDefaultTimeout(10000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.url().startsWith(base) && r.status() >= 400)
        errors.push(r.status() + " " + r.url());
    });
    const base = process.argv[2] || "http://127.0.0.1:4287/",
      key = "crypto-wone-demo-v1";
    const state = () =>
      page.evaluate((k) => JSON.parse(localStorage.getItem(k)).state.g, key);
    const go = async (route) => {
      await page.evaluate((r) => {
        location.hash = "/" + r;
      }, route);
      await page.waitForTimeout(160);
      await page.locator(".skeleton").waitFor({ state: "hidden" });
    };
    const btn = (name, parent = page) =>
      parent.getByRole("button", { name, exact: true });
    const press = async (name) => btn(name).click();
    const until = async (fn) =>
      page.waitForFunction(fn, key, { timeout: 8000 });
    const dialog = () => page.getByRole("dialog");
    await page.goto(base, { waitUntil: "domcontentloaded" });
    await page.getByRole("heading", { name: "Добро пожаловать" }).waitFor();
    // Cached sessions must navigate even if an optional script is unavailable.
    const recovery = await context.newPage();
    await recovery.route("**/assets/chart-*.js", (route) => route.abort());
    await recovery.goto(base + "#/analytics", { waitUntil: "domcontentloaded" });
    await recovery.getByText(/График недоступен/).waitFor();
    await recovery
      .getByRole("navigation")
      .getByRole("button", { name: "Профиль" })
      .click();
    await recovery
      .getByRole("heading", { name: "Профиль", exact: true })
      .waitFor();
    await recovery.getByRole("navigation").getByRole("button", {name:"Каталог"}).click();
    await recovery.getByRole("button", {name:/Рейтинг игроков/}).click();
    await recovery
      .getByRole("heading", { name: "Сообщество", exact: true })
      .waitFor();
    await recovery
      .getByRole("navigation")
      .getByRole("button", { name: "Профиль" })
      .click();
    await recovery
      .getByRole("heading", { name: "Профиль", exact: true })
      .waitFor();
    await recovery.close();
    // Seed the migration fixture away from the running game clock.
    await page.goto(new URL("mark.svg", base).href);
    await page.evaluate((k) => {
      localStorage.setItem(
        k,
        JSON.stringify({
          version: 1,
          state: {
            g: {
              cash: 84567,
              min: 60,
              speed: 1,
              haptic: true,
              holdings: [2, 0, 0, 0, 0, 0, 0, 0],
              stars: [0],
              rigs: [],
              rooms: [{ id: 1, kind: 0, level: 1, tenant: false }],
              firms: [],
              resources: 11,
              budgets: [9400, 12500, 8700, 11000],
              friends: [],
              corp: "",
              groups: [],
              partnership: false,
              contractUntil: 0,
              xp: 20,
              count: 2,
              serial: 2,
              income: [0, 0, 0],
              history: [{ t: 0, label: "Контроль v1", value: 84567 }],
              equity: [{ t: 0, v: 100000 }],
              trades: 0,
              badges: ["land"],
            },
          },
        }),
      );
    }, key);
    await page.goto(base, { waitUntil: "domcontentloaded" });
    await page.getByRole("heading", { name: "Добро пожаловать" }).waitFor();
    assert((await state()).history.some((h) => h.label === "Контроль v1"));
    assert.equal((await state()).rooms[0].id, 1);
    await press("Открыть кошелёк");
    await press("Скрыть баланс");
    assert((await state()).cashHidden);
    await press("Показать баланс");
    assert.equal(await btn("Нажать").count(), 0);
    await go("earn");
    const presses = (await state()).tap.presses;
    await page.getByRole("button", { name: /Нажать/ }).click();
    await page.getByRole("button", { name: /Нажать/ }).click();
    assert.equal((await state()).tap.presses, presses + 2);
    await press("Улучшения");
    await page.getByRole("button", { name: /Сила нажатия за/ }).click();
    assert.equal((await state()).tap.power, 1);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("heading", { name: "Заработок" }).waitFor();
    assert.equal((await state()).tap.power, 1);
    await go("world/realty/1");
    await press("Предложить аренду");
    await dialog().getByRole("spinbutton").fill("38");
    await press("Заключить договор");
    assert((await state()).rooms[0].tenant);
    await press("Продлить");
    await press("Продлить договор");
    await press("Завершить аренду");
    await go("world/mining");
    await page.getByRole("button", { name: /Arc G4/ }).click();
    await dialog()
      .getByRole("button", { name: /Купить/ })
      .click();
    await page.getByRole("button", { name: /Arc G4/ }).click();
    await press("Установить");
    assert.equal((await state()).rigs[0].room, 1);
    await btn("Закрыть", dialog()).click();
    await page
      .getByRole("combobox", { name: /монета для добычи/ })
      .selectOption("1");
    await until(
      (k) => JSON.parse(localStorage.getItem(k)).state.g.holdings[1] > 0,
    );
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal((await state()).farmCoins[1], 1);

    await go("home");
    await page.getByRole("button", { name: /Мой бизнес/ }).click();
    await page.getByRole("heading", { name: "Бизнес", exact: true }).waitFor();

    await page.getByRole("button", { name: /Сервисная мастерская/ }).click();
    await dialog().getByRole("textbox").fill("Тестовая линия");
    await dialog()
      .getByRole("button", { name: /Создать предприятие/ })
      .click();
    await page.getByRole("button", { name: /Тестовая линия/ }).click();
    await press("Нанять · 120 W");
    assert.equal((await state()).firms[0].staff.length, 1);

    await until(
      (k) => JSON.parse(localStorage.getItem(k)).state.g.firms[0].stock > 0.01,
    );
    await go("world/firms/" + (await state()).firms[0].id);
    await press("На общий склад");
    assert((await state()).goods[8] > 0);
    await go("world/market");
    await page.getByRole("searchbox").fill("Сырьё");
    await press("Сделка");
    await dialog().getByRole("spinbutton").fill("20");
    await dialog()
      .getByRole("button", { name: /Купить ·/ })
      .click();
    await go("world/orders");
    await page.getByRole("button", { name: /Доставка сырья/ }).click();
    await press("Согласовать условия");
    await page.waitForTimeout(2600);
    await press("Передать и получить оплату");
    const toast = page.locator(".toast").filter({ hasText: /Выполнен заказ/ });
    await toast.waitFor();
    assert((await toast.boundingBox()).y < 80);
    assert.notEqual(
      await toast.evaluate((el) => getComputedStyle(el).backdropFilter),
      "none",
    );
    assert.equal(await toast.locator(".toast-timer").count(), 1);
    assert.equal(
      await toast.locator(".toast-timer").evaluate((el) => getComputedStyle(el).transformOrigin.split(" ")[0]),
      "0px",
    );
    assert.equal((await state()).orders.at(-1).status, "done");
    await go("exchange/0");
    await press("Купить VTX");
    await press("Продать");
    await press("Продать VTX");
    await press("Линия");
    await page.getByText("Параметры графика и позиция").click();
    await page.getByLabel("Сравнение", { exact: true }).selectOption("1");
    await page.getByRole("checkbox").check();
    await page.locator("canvas").first().waitFor();
    await press("Акции компаний");
    await press("Купить акции");
    assert.equal((await state()).shares[0], 1);
    await press("Продать весь портфель акций");
    assert.equal((await state()).shares[0], 0);
    await press("Свои монеты");
    await press("Создать монету");
    await page.getByLabel("Название монеты").fill("Моя монета");
    await page.getByLabel("Тикер", { exact: true }).fill("SNOW");
    await press("Выпустить за 350 W");
    await page.getByRole("img", { name: /Курс монеты/ }).waitFor();
    await press("Купить макс");
    await press("Продать всё");
    assert.equal((await state()).customCoins[0].holding, 0);
    await go("community");
    await press("Мира Волкова");
    await press("Добавить в друзья");
    await press("Отработать смену · 85 W");
    await btn("Закрыть", dialog()).click();
    await press("Друзья");
    await btn("Мира Волкова").waitFor();
    await go("world/regions");
    await press("Торговая бухта");
    assert.equal((await state()).region, 1);
    await go("world/science");
    await page
      .getByRole("button", { name: /Исследовать/ })
      .first()
      .click();
    assert((await state()).tech.includes(0));
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("heading", { name: "Наука и технологии" }).waitFor();
    assert((await state()).tech.includes(0));
    for (const width of [320, 390, 480, 1280]) {
      await page.setViewportSize({ width, height: 850 });
      for (const path of [
        "home", "business", "catalog", "profile/appearance", "profile/edit", "calendar", "wallet",
        "earn",
        "exchange/3",
        "world",
        "world/regions",
        "world/realty",
        "world/realty/1",
        "world/firms",
        "world/mining",
        "world/market",
        "world/orders",
        "world/science",
        "community",
        "profile/settings",
      ]) {
        await go(path);
        const overflow = await page.evaluate(() =>
          document.documentElement.scrollWidth <= innerWidth
            ? []
            : [...document.querySelectorAll("main *")]
                .filter((n) => n.getBoundingClientRect().right > innerWidth + 1)
                .slice(0, 5)
                .map((n) => n.tagName + "." + n.className),
        );
        assert.equal(
          overflow.length,
          0,
          "Overflow " + path + " " + width + " " + overflow.join(","),
        );
      }
    }
    await go("profile/settings");
    assert.equal(await btn("×30").count(), 0);
    await press("Инструкция по игре");
    await dialog()
      .getByText(/Первая компания/)
      .waitFor();
    await btn("Закрыть", dialog()).click();
    await press("Сбросить прогресс");
    await press("Отмена");
    assert((await state()).count > 0);
    await press("Сбросить прогресс");
    await press("Да, начать заново");
    assert.equal((await state()).cash, 5000);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await go("analytics");
    await press("Настроить");
    await page.waitForTimeout(420);
    const handle = await page.locator(".dragstrip").boundingBox();
    assert(handle);
    const startX = handle.x + handle.width / 2,
      startY = handle.y + handle.height / 2;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX, startY + 130, { steps: 10 });
    await page.mouse.up();
    await dialog().waitFor({ state: "hidden" });
    await page.evaluate((key) => {
      const save = JSON.parse(localStorage.getItem(key));
      save.version = 2;
      save.state.g.cash = 98765;
      delete save.state.g.tap;
      localStorage.setItem(key, JSON.stringify(save));
    }, key);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("heading", { name: "Обзор рынка", exact: true }).first().waitFor();
    assert.equal((await state()).cash, 98765);
    assert.equal((await state()).tap.energy, 100);
    await page.evaluate((key) => {
      const save = JSON.parse(localStorage.getItem(key));
      Object.assign(save.state.g.tap, {
        energy: 0,
        automation: 1,
        settledAt: Date.now() - 3_600_000,
      });
      localStorage.setItem(key, JSON.stringify(save));
    }, key);
    await page.reload({ waitUntil: "domcontentloaded" });
    await until(
      (key) =>
        JSON.parse(localStorage.getItem(key)).state.g.tap.automated >= 12,
    );
    assert.equal((await state()).tap.energy, 100);
    assert.equal((await state()).cash, 98777);
    await go("home");
    await page.getByRole("button", {name:/Работа Смены/}).click();
    await page.getByRole("heading", { name: "Работа" }).waitFor();
    await go("home");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const canvas = page.locator("canvas.winter-snow");
    await page.setViewportSize({ width: 1280, height: 800 });
    await canvas.waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.getByRole("navigation").getByRole("button").count(), 5);
    await go("profile/settings");
    const snow = page.getByRole("switch", { name: "Падающий снег" });
    await snow.click();
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal(await snow.getAttribute("aria-checked"), "false");
    assert.equal(await page.locator(".winter-snow").count(), 0);
    await snow.click();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await canvas.waitFor({state:"detached"});
    await go("profile/settings");
    const frost = page.getByRole("switch", { name: "Иней на кнопках" });
    await frost.click();
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal(await frost.getAttribute("aria-checked"), "false");
    await frost.click();
    const notifications = page.getByRole("switch", { name: "Уведомления" });
    await notifications.click();
    assert.equal(await notifications.getAttribute("aria-checked"), "false");
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal(await notifications.getAttribute("aria-checked"), "false");
    await go("home");
    assert(
      !((await page.getByText("Недвижимость", { exact: true }).count()) > 1),
    );
    await press("Открыть кошелёк");
    await page
      .getByLabel("Карточка капитала")
      .getByText("Свободный баланс", { exact: true })
      .waitFor();
    await press("Оформление карты");
    await press("Титан");
    await press("Применить дизайн");
    assert.equal(
      await page.getByLabel("Карточка капитала").getAttribute("data-design"),
      "silver",
    );
    await press("Оформление карты");
    await press("Моё фото");
    const png = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 100;
      canvas.height = 80;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#a75644";
      ctx.fillRect(0, 0, 100, 80);
      return canvas.toDataURL().split(",")[1];
    });
    await page.getByLabel("Фото для карты").setInputFiles({
      name: "card.png",
      mimeType: "image/png",
      buffer: Buffer.from(png, "base64"),
    });
    await page
      .getByLabel("Предпросмотр карты")
      .locator("img.card-photo")
      .waitFor();
    await press("Применить дизайн");
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal(
      await page.getByLabel("Карточка капитала").getAttribute("data-design"),
      "custom",
    );
    await page
      .getByLabel("Карточка капитала")
      .locator("img.card-photo")
      .waitFor();
    await page.route("https://example.test/avatar.svg", (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><rect width="24" height="24" fill="teal"/></svg>',
      }),
    );
    await page.route("https://telegram.org/js/telegram-web-app.js", (route) =>
      route.fulfill({
        contentType: "application/javascript",
        body: 'window.Telegram = { WebApp: { ready(){}, platform:"unknown", initDataUnsafe:{user:{first_name:"Мира",last_name:"Север",username:"mira_snow",photo_url:"https://example.test/avatar.svg"}} } };',
      }),
    );
    await go("profile");
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("heading", { name: "Мира Север" }).waitFor();
    await page.getByText("@mira_snow", { exact: true }).waitFor();
    assert.equal(await page.locator(".player-avatar img").count(), 1);
    await page.waitForFunction(() =>
      [...document.querySelectorAll(".player-avatar img")].every(
        (img) => img.complete && img.naturalWidth > 0,
      ),
    );
    await page.unroute("https://telegram.org/js/telegram-web-app.js");
    await page.unroute("https://example.test/avatar.svg");
    await page.evaluate((key) => {
      const save = JSON.parse(localStorage.getItem(key));
      save.state.g.tap.presses = 40;
      save.state.g.tap.boostReadyAt = Date.now() - 500;
      save.state.g.tap.energy = 100;
      localStorage.setItem(key, JSON.stringify(save));
    }, key);
    await go("earn");
    await page.reload({ waitUntil: "domcontentloaded" });
    const earnedBeforeBoost = (await state()).tap.earned;
    await press("Нажать");
    await page.getByText("Импульс ×5", { exact: true }).waitFor();
    assert.equal((await state()).tap.earned - earnedBeforeBoost, 5);
    await go("catalog");
    await page.getByRole("searchbox").fill("биржа");
    await page.getByRole("button", { name: /Игровая биржа/ }).click();
    await press("Назад");
    assert.equal(await page.getByRole("searchbox").inputValue(), "биржа");
    await go("profile/appearance");
    for (const [label, theme] of [["AMOLED","amoled"], ["Снег","snow"], ["Океан","ocean"], ["Изумруд","emerald"], ["Фиолет","violet"], ["Графит","graphite"]]) {
      await press(label);
      assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
    }
    await press("Фиолет");
    await page.reload({waitUntil:"domcontentloaded"});
    assert.equal(await page.locator("html").getAttribute("data-theme"), "violet");
    await go("profile");
    await press("Редактировать");
    await press("Текст");
    await page.getByLabel("Имя", { exact:true }).fill("Алекс");
    await press("Сохранить");
    await page.getByRole("heading", { name:"Алекс", exact:true }).waitFor();
    await page.reload({waitUntil:"domcontentloaded"});
    await page.getByRole("heading", { name:"Алекс", exact:true }).waitFor();
    assert.deepEqual(errors, []);
    if (process.env.SCREEN_DIR) {
      fs.mkdirSync(process.env.SCREEN_DIR, { recursive: true });
      for (const [route, width] of [
        ["home", 1280],
        ["home", 390],
        ["profile", 390],
        ["earn", 390],
        ["world/regions", 390],
        ["world/realty", 390],
      ]) {
        await page.setViewportSize({ width, height: 820 });
        await go(route);
        await page.screenshot({
          path:
            process.env.SCREEN_DIR +
            "/" +
            route.replace("/", "-") +
            "-" +
            width +
            ".png",
        });
      }
    }
    console.log(
      "Passed · v1 migration, leases, production, mining, NPC orders, exchange, shares, science, all major routes at 320/390/480/1280px, reload and confirmed reset.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
