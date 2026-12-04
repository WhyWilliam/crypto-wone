import { useEffect, useRef, useState } from "react";
import { guideSteps } from "./data";
import { Button } from "./ui";

const guideKey = "wone-guide-v1";
type Cloud = {
  getItem(key: string, callback: (error: unknown, value: string) => void): void;
  setItem(key: string, value: string): void;
};
function telegramGuide() {
  const app = window.Telegram?.WebApp as {
    initDataUnsafe?: { user?: { id?: number } };
    isVersionAtLeast?: (version: string) => boolean;
    CloudStorage?: Cloud;
  } | undefined;
  const launch = new URLSearchParams(location.hash.slice(1));
  let id = app?.initDataUnsafe?.user?.id;
  if (!id) {
    try {
      const user = new URLSearchParams(launch.get("tgWebAppData") || "").get("user");
      if (user) id = JSON.parse(user).id;
    } catch {}
  }
  return {
    key: guideKey + (id ? "-" + id : "-browser"),
    cloud: id && app?.isVersionAtLeast?.("6.9") ? app.CloudStorage : undefined,
  };
}
function seenLocally() {
  try { return localStorage.getItem(telegramGuide().key) === "seen"; } catch { return false; }
}
const explicitGuide = () => new URLSearchParams(location.search).get("guide") === "1";
const returningBrowser = (() => {
  try {
    const { key } = telegramGuide();
    if (localStorage.getItem(key)) return false;
    const returning = key.endsWith("-browser") && !!localStorage.getItem("wone-workplace-demo-v1");
    localStorage.setItem(key, returning ? "seen" : "pending");
    return returning;
  }
  catch { return false; }
})();

export function useWelcomeGuide() {
  const [state, setState] = useState<"checking" | "open" | "closed">(() =>
    explicitGuide() ? "open" : seenLocally() || returningBrowser ? "closed" : "checking");
  useEffect(() => {
    if (state !== "checking") return;
    let active = true;
    const finish = (seen: boolean) => { if (active) setState(seen ? "closed" : "open"); };
    function check() {
      if (seenLocally()) return finish(true);
      const { cloud } = telegramGuide();
      if (!cloud) return finish(false);
      try { cloud.getItem(guideKey, (error, value) => finish(!error && value === "seen")); }
      catch { finish(false); }
    }
    const sdk = document.querySelector('script[src*="telegram.org/js"]');
    const pending = !window.Telegram?.WebApp && location.hash.includes("tgWebAppData=");
    const timer = setTimeout(() => finish(seenLocally()), 1800);
    if (pending && sdk) {
      sdk.addEventListener("load", check);
      sdk.addEventListener("error", check);
    } else check();
    return () => {
      active = false;
      clearTimeout(timer);
      sdk?.removeEventListener("load", check);
      sdk?.removeEventListener("error", check);
    };
  }, [state]);
  function close() {
    const { key, cloud } = telegramGuide();
    try { localStorage.setItem(key, "seen"); } catch {}
    try { cloud?.setItem(guideKey, "seen"); } catch {}
    if (explicitGuide()) {
      const url = new URL(location.href);
      url.searchParams.delete("guide");
      history.replaceState(history.state, "", url);
    }
    setState("closed");
  }
  return { state, close, open: () => setState("open") };
}

export function BrandMark() {
  return <span aria-hidden="true" className="brand-mark" />;
}

export function Guide({ close }: { close: () => void }) {
  const [index, setIndex] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const page = guideSteps[index];
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [index]);
  return <main className="guide-page">
    <div className="guide-top">
      <div className="guide-dots" aria-label={`Шаг ${index + 1} из ${guideSteps.length}`}>
        {guideSteps.map((step, i) => <i key={step.title} data-done={i <= index} />)}
      </div>
      <button onClick={close}>Пропустить</button>
    </div>
    <div className="guide-body">
      <BrandMark />
      <section>
        <div className="guide-index">Шаг {index + 1} из {guideSteps.length}</div>
        <h1 ref={title} tabIndex={-1}>{page.title}</h1>
        <ol className="guide-list">{page.rows.map(([heading, detail], i) =>
          <li key={heading}><span aria-hidden="true">{i + 1}</span><div><h2>{heading}</h2><p>{detail}</p></div></li>)}</ol>
      </section>
    </div>
    <Button onClick={() => index === guideSteps.length - 1 ? close() : setIndex(index + 1)}>
      {index === guideSteps.length - 1 ? "На главную" : "Дальше"}
    </Button>
  </main>;
}
