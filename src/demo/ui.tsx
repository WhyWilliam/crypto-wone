import { useEffect, useId, useRef, type ReactNode } from "react";
import { art, type ArtName, cash, workplace } from "./data";
import { Icon, type IconName } from "./icons";
import { useDemo } from "./context";

export function Art({
  name,
  className = "",
}: {
  name: ArtName;
  className?: string;
}) {
  const cell = art[name];
  return (
    <span className={"art " + className} aria-hidden="true">
      <span
        className="art-square"
        style={{
          backgroundPosition:
            ((cell % 4) * 100) / 3 +
            "% " +
            (Math.floor(cell / 4) * 100) / 3 +
            "%",
        }}
      />
    </span>
  );
}

export function Coin() {
  return (
    <span className="coin" aria-hidden="true">
      <span />
    </span>
  );
}

export function Balance() {
  const { shift, openSheet } = useDemo();
  return (
    <div className="balance" aria-label="Игровой кошелёк">
      <button
        className="cash-balance"
        onClick={() => openSheet("wallet")}
        aria-label="Открыть баланс игровых долларов"
      >
        <Icon name="wallet" size={18} /> {cash(workplace.balance + shift.earned)}
      </button>
      <button
        className="premium-balance"
        onClick={() => openSheet("premium")}
        aria-label="Открыть баланс премиум-монет"
      >
        <Coin />
        <span>{workplace.coins}</span>
        <Icon name="plus" size={17} />
      </button>
    </div>
  );
}

export function Title({
  children,
  back = false,
  action,
}: {
  children: ReactNode;
  back?: boolean;
  wallet?: boolean;
  action?: ReactNode;
}) {
  const demo = useDemo();
  return (
    <div className="page-title">
      <div className="title-left">
        {back && (
          <button
            className="icon-button page-back"
            aria-label="Назад"
            onClick={demo.back}
          >
            <Icon name="back" />
          </button>
        )}
        <h1>{children}</h1>
      </div>
      {action}
    </div>
  );
}

export function Section({
  title,
  children,
  action,
  className = "",
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={"section " + className}>
      <div className="section-title">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Tabs({
  items,
  value,
  onChange,
  line = false,
  label = "Вкладки раздела",
}: {
  items: string[];
  value: number;
  onChange: (value: number) => void;
  line?: boolean;
  label?: string;
}) {
  return (
    <div
      className={line ? "tabs line-tabs" : "tabs"}
      role="tablist"
      aria-label={label}
    >
      {items.map((item, index) => (
        <button
          key={item}
          type="button"
          role="tab"
          aria-selected={value === index}
          onClick={() => onChange(index)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

export function Button({
  children,
  onClick,
  secondary = false,
  disabled = false,
  className = "",
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  secondary?: boolean;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      className={
        (secondary ? "button secondary" : "button primary") + " " + className
      }
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

export function Row({
  icon,
  image,
  title,
  detail,
  end,
  onClick,
  className = "",
}: {
  icon?: IconName;
  image?: ArtName;
  title: string;
  detail?: string;
  end?: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const inner = (
    <>
      {image ? (
        <Art name={image} className="row-image" />
      ) : icon ? (
        <Icon name={icon} className="row-icon" />
      ) : null}
      <span className="row-copy">
        <b>{title}</b>
        {detail && <small>{detail}</small>}
      </span>
      {end && <span className="row-end">{end}</span>}
      {onClick && <Icon name="chevron" size={16} className="row-chevron" />}
    </>
  );
  return onClick ? (
    <button className={"row " + className} onClick={onClick}>
      {inner}
    </button>
  ) : (
    <div className={"row " + className}>{inner}</div>
  );
}

export function Progress({
  value,
  label,
  green = false,
}: {
  value: number;
  label: string;
  green?: boolean;
}) {
  return (
    <div
      className={"progress " + (green ? "green" : "")}
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {Array.from({ length: workplace.steps }, (_, index) => <i key={index} data-filled={index < Math.round(value * workplace.steps / 100)} />)}
    </div>
  );
}

export function Note({
  children,
  warning = false,
}: {
  children: ReactNode;
  warning?: boolean;
}) {
  return (
    <div className={"note " + (warning ? "warning" : "")}>
      <Icon name="info" size={18} />
      <span>{children}</span>
    </div>
  );
}

export function Empty({
  title = "Здесь пока пусто",
  detail = "Новые предложения появятся позже.",
  action,
  onAction,
}: {
  title?: string;
  detail?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="empty">
      <Icon name="box" size={32} />
      <h3>{title}</h3>
      <p>{detail}</p>
      {action && (
        <button className="text-button" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}

export function Metrics({ items }: { items: [string, string][] }) {
  return (
    <dl className="metrics">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd className={value.startsWith("+") ? "positive" : ""}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Ledger({ items }: { items: [string, string][] }) {
  return (
    <dl className="ledger">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Search({
  value,
  onChange,
  placeholder = "Поиск товара",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="search">
      <Icon name="search" size={19} />
      <input
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function Sheet({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current!;
    const priorOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = priorOverflow;
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === ref.current) close();
      }}
    >
      <div className="sheet">
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-heading">
          <h2 id={titleId}>{title}</h2>
          <button
            className="icon-button"
            onClick={close}
            aria-label="Закрыть окно"
          >
            <Icon name="close" size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function PrototypeNote() {
  return <p className="prototype-note">Дизайн-прототип · тестовые данные</p>;
}
