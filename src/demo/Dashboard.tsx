import { useState } from "react";
import { useDemo } from "./context";
import { cash, contracts, homeActions, products, workplace, worldRanking } from "./data";
import { Icon } from "./icons";
import { Button } from "./ui";

const periods = [{ label: "1Д", days: 1 }, { label: "1Н", days: 7 }, { label: "1М", days: 30 }];
function Assets() {
  const { shift, openSheet } = useDemo();
  const [period, setPeriod] = useState(1);
  const end = Date.now();
  const range = periods[period].days * 86400000;
  const start = end - range;
  const columns = 24;
  const rows = 8;
  const heights = Array.from({ length: columns }, (_, i) => {
    const until = start + range * (i + 1) / columns;
    const latest = shift.payouts.filter(point => point.time <= until).at(-1);
    return latest ? Math.ceil(rows * latest.balance / Math.max(1, workplace.balance + shift.earned)) : 0;
  });
  return <section className="asset-overview">
    <h1 className="pixel-label">АКТИВЫ</h1>
    <button className="net-worth" onClick={() => openSheet("assets")} aria-label={`Посмотреть активы, ${cash(workplace.balance + shift.earned)}`}>{cash(workplace.balance + shift.earned)}</button>
    <p>{workplace.rank} · выполнено {shift.task} из {workplace.tasks.length} дел</p>
    <div className="asset-plot" role="img" aria-label={`Динамика активов за ${periods[period].days} дн. Текущий баланс ${cash(workplace.balance + shift.earned)}`}>
      {heights.map((height, col) => <span key={col} aria-hidden="true">{Array.from({ length: rows }, (_, row) =>
        <i key={row} data-lit={rows - row <= height} />)}</span>)}
      {!heights.some(Boolean) && <small>Здесь появятся твои выплаты</small>}
    </div>
    <div className="plot-foot"><span>Динамика активов</span>
      <div role="group" aria-label="Период графика">{periods.map((option, i) =>
        <button key={option.label} aria-label={`За ${option.days} дн.`} aria-pressed={i === period} onClick={() => setPeriod(i)}>{option.label}</button>)}</div>
    </div>
  </section>;
}

export function Dashboard() {
  const { shift, go } = useDemo();
  const [tab, setTab] = useState(0);
  const job = workplace.tasks[shift.task];
  const company = workplace.employers[shift.employer];
  return <div className="dashboard">
    <div className="dashboard-left">
      <Assets />
      <div className="daily-order">
        <div><small>Заказ дня · {company.minutes} минут</small><h2>{job?.title || "Все заказы выполнены"}</h2></div>
        <Button onClick={() => go("work")}>{job ? "К заказу " + cash(company.reward + job.extra) : "Итоги дня"}</Button>
      </div>
      <nav className="quick-links" aria-label="Быстрые действия">{homeActions.map(([icon, label, route]) =>
        <button key={route} onClick={() => go(route)}><i><Icon name={icon} size={22} /></i>{label}</button>)}</nav>
    </div>
    <section className="dashboard-feed">
      <div className="feed-tabs" role="group" aria-label="Обзор города">
        {["Рынок", "Мир", "Рейтинг"].map((text, i) => <button key={text} aria-pressed={tab === i} onClick={() => setTab(i)}>{text}</button>)}
      </div>
      <div className="feed-label"><span className="pixel-label">{["ЦЕНЫ СЕЙЧАС", "ЗАКАЗЫ", "КОМПАНИИ"][tab]}</span> · Пример данных</div>
      {tab === 0 && ["chip", "memory", "steel", "packages"].map(id => {
        const product = products.find(p => p.id === id)!;
        return <button className="ticker-row" key={id} onClick={() => go("market/buy/" + id)}>
          <i>{product.name[0]}</i><span><b>{product.name}</b><small>Игроки продают</small></span><strong>{cash(product.price)}</strong>
        </button>;
      })}
      {tab === 1 && contracts.map(contract => <button className="ticker-row" key={contract.id} onClick={() => go("order/" + contract.id)}>
        <i><Icon name="contract" /></i><span><b>{contract.title}</b><small>{contract.seller}</small></span><strong>{cash(contract.payment)}</strong>
      </button>)}
      {tab === 2 && <>{worldRanking.map(([name, value], i) => <button className="ticker-row" key={name} onClick={() => go("rankings")}>
        <i>{i + 1}</i><span><b>{name}</b><small>Капитал компании</small></span><strong>{value}</strong>
      </button>)}</>}
    </section>
  </div>;
}

