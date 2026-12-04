import { useId } from "react";
import { useDemo } from "./context";
import { cash, workplace } from "./data";
import { Icon } from "./icons";
import { Button, Progress } from "./ui";

type Employer = (typeof workplace.employers)[number];

function CompanyMark({ symbol }: { symbol: Employer["symbol"] }) {
  return (
    <svg className="company-mark" viewBox="0 0 56 56" aria-hidden="true">
      <rect x=".75" y=".75" width="54.5" height="54.5" rx="14" fill="var(--surface-2)" stroke="var(--tile-line)" strokeWidth="1.5" />
      {symbol === "orbit" ? <g fill="currentColor">
        <circle cx="26" cy="29" r="13" fill="none" stroke="currentColor" strokeWidth="5" />
        <circle cx="39" cy="16" r="6" stroke="var(--surface-2)" strokeWidth="2" />
      </g> : symbol === "stripes" ? <g fill="currentColor" transform="skewX(-19)">
        <rect x="22" y="23" width="6.5" height="16" rx="3.25" />
        <rect x="31.5" y="17" width="6.5" height="22" rx="3.25" />
        <rect x="41" y="12" width="6.5" height="27" rx="3.25" />
      </g> : <path fill="currentColor" d="M32 9 14 31q-.8 1.2 1 1.2h10l-2 14L43 22q.8-1.3-1-1.3H31l3-11q.4-2-2-.7Z" />}
    </svg>
  );
}

// Isolate the assembly station from the project's original illustrated object atlas.
function StationIllustration() {
  const clip = useId();
  return <figure className="station-figure" aria-label="Иллюстрация сборочной станции">
    <svg className="station-object" viewBox="0 0 500 500" aria-hidden="true">
      <defs><clipPath id={clip}>
        <path clipRule="evenodd" d="M29 346Q29 319 51 310L94 295V287Q78 278 89 255L104 245 128 177Q120 139 147 136L193 125Q205 122 217 130L229 130 241 133V106L259 85 335 66 351 67 363 64 423 75 423 79 440 83 462 114 462 213 473 218 476 350 406 381 377 376 377 358 213 425 213 443 199 450 182 446 181 404 83 381 82 411 67 418 51 414 51 373Q29 371 29 346Z M181 187 228 166 241 170 241 208 229 214 229 254 178 274Q180 258 174 253Q183 228 178 203Z M172 220 171 245 166 252Z" />
      </clipPath></defs>
      <g clipPath={`url(#${clip})`}>
        <image href="demo/objects.webp" x="-500" y="0" width="2000" height="2000" className="station-image" />
      </g>
    </svg>
    <figcaption>Сборочная станция</figcaption>
  </figure>;
}

function EmployerRows() {
  const { shift, selectEmployer } = useDemo();
  return <div className="employer-list" role="group" aria-label="Выбор компании">
    {workplace.employers.slice(0, 3).map((company, index) => (
      <button key={company.name} className="employer" aria-pressed={shift.employer === index}
        onClick={() => selectEmployer(index)}>
        <CompanyMark symbol={company.symbol} />
        <span className="employer-copy">
          <span className="company-title"><b>{company.name}</b>
            {index === 0 && <span className="fast-start">БЫСТРЫЙ СТАРТ</span>}
          </span>
          <span className="slogan">{company.slogan}</span>
          <span className="job-tags"><span>{cash(company.reward)} за заказ</span><span><Icon name="clock" size={13} />{company.minutes} мин</span></span>
        </span>
        <span className="choice-ring" aria-hidden="true">{shift.employer === index && <i />}</span>
      </button>
    ))}
  </div>;
}

function Contract({ company }: { company: Employer }) {
  const { setScenario } = useDemo();
  return <aside className="contract-panel">
    <div className="contract-label"><Icon name="contract" size={19} /><span>Условия работы</span></div>
    <h2>{company.name}</h2>
    <dl className="work-terms">
      <div><dt>За один заказ</dt><dd>{cash(company.reward)}</dd></div>
      <div><dt>Время сборки</dt><dd>{company.minutes} мин</dd></div>
      <div><dt>Должность</dt><dd>{workplace.rank}</dd></div>
    </dl>
    <Button onClick={() => setScenario("owner")}>Устроиться в {company.name}</Button>
  </aside>;
}

function Today({ company }: { company: Employer }) {
  const { shift, assemble } = useDemo();
  const task = workplace.tasks[shift.task];
  return <div className="work-columns task-columns">
    <section className="task-panel">
      <span className="pixel-label">ЗАКАЗ ДНЯ</span>
      <h2>{task?.title || "Все заказы выполнены"}</h2>
      {task && <>
        <div className="task-stats"><span>Собрано деталей</span><b>{shift.progress} / {workplace.steps}</b></div>
        <Progress label="Собрано деталей" value={shift.progress * 100 / workplace.steps} />
        <div className="task-pay"><span>Награда за заказ</span><strong>{cash(company.reward + task.extra)}</strong></div>
        <Button onClick={assemble}>{shift.assembling ? "Установить деталь" : "Начать сборку"}</Button>
      </>}
    </section>
    <section className="queue-panel"><h2>Очередь задач</h2>
      {workplace.tasks.slice(shift.task + 1).map(next => <div className="queue-row" key={next.title}><Icon name="box" size={18}/><span>{next.title}</span><b>{cash(company.reward + next.extra)}</b></div>)}
      {shift.task >= workplace.tasks.length - 1 && <p>Очередь пуста</p>}
      <div className="shift-total" aria-live="polite"><span>Заработано сегодня</span><strong>{cash(shift.dailyEarned)}</strong></div>
    </section>
  </div>;
}

export function Workstation() {
  const { scenario, setScenario, shift } = useDemo();
  const working = scenario === "owner";
  const company = workplace.employers[shift.employer];
  return <>
    <div className="work-toolbar">
      <div className="work-location"><Icon name="home" size={16}/><span>Главная</span><i>/</i><b>Работа</b></div>
      <div className="demo-controls" role="group" aria-label="Демонстрационное состояние">
        <span>Демо</span>
        <div><button aria-pressed={!working} onClick={() => setScenario("new")}>Без работы</button>
        <button aria-pressed={working} onClick={() => setScenario("owner")}>Устроен</button></div>
      </div>
    </div>
    <section className="work-hero">
      <div className="hero-copy">
        {working ? <div className="worker-id"><CompanyMark symbol={company.symbol} />{company.name}<i>/</i>{workplace.rank}</div>
          : <span className="pixel-label">СЕЙЧАС</span>}
        <h1>{working ? <>Задачи<br/>на сегодня</> : <>Выбери, <span className="keep-words">на кого</span><br/>работать</>}</h1>
        {!working && <p><Icon name="clock" size={18}/>Первая выплата через {workplace.employers[0].minutes} минут</p>}
      </div>
      <StationIllustration />
    </section>
    {working ? <Today company={company} /> : <div className="work-columns">
      <section className="companies-panel"><div className="companies-heading"><h2>Доступные компании</h2><span>{Math.min(3, workplace.employers.length)}</span></div><EmployerRows /></section>
      <Contract company={company}/>
    </div>}
  </>;
}

