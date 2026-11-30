import { Search, SlidersHorizontal } from "lucide-react";
import { cloneElement, useId, isValidElement, type ReactNode } from "react";
export function ItemImage({
  name,
  large = false,
}: {
  name: string;
  large?: boolean;
}) {
  return (
    <img
      className={large ? "item-art big" : "item-art"}
      src={"./items/" + name + ".svg"}
      width={240}
      height={144}
      loading="lazy"
      alt=""
    />
  );
}
export function Metrics({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="metric-grid">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
export function Filter({
  query,
  setQuery,
  sort,
  setSort,
  options = ["По каталогу", "Дешевле", "Дороже"],
  placeholder = "Поиск по названию",
}: {
  query: string;
  setQuery: (v: string) => void;
  sort: number;
  setSort: (i: number) => void;
  options?: string[];
  placeholder?: string;
}) {
  return (
    <div className="filters">
      <label>
        <Search size={16} />
        <input
          type="search"
          value={query}
          aria-label={placeholder}
          placeholder={placeholder}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <label>
        <SlidersHorizontal size={15} />
        <select
          aria-label="Сортировка"
          value={sort}
          onChange={(e) => setSort(+e.target.value)}
        >
          {options.map((v, i) => (
            <option value={i} key={v}>
              {v}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
export function Field({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{title}</label>
      {isValidElement<{ id?: string }>(children)
        ? cloneElement(children, { id })
        : children}
    </div>
  );
}
export function Empty({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="panel empty">
      <h3>{title}</h3>
      {children && <p>{children}</p>}
    </div>
  );
}
