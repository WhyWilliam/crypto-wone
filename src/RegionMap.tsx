import { useId, useMemo, type KeyboardEvent } from "react";
import { Building2, ChevronRight } from "lucide-react";
import "./map.css";

type MapBuilding = { id: number; region: number; name: string };
type MapProps = {
  selected: number;
  deltaOpen?: boolean;
  onSelect: (id: number) => void;
  buildings: MapBuilding[];
  onBuilding: (id: number) => void;
};
type Point = readonly [number, number];

const atlas = [
  {
    name: "Северная гряда",
    label: [276, 102],
    markerSites: [
      [249, 129],
      [295, 143],
      [184, 109],
    ],
    border:
      "M52 98 76 88 83 72 104 68 109 56 139 60 167 41 193 45 216 27 247 36 269 28 294 38 321 32 338 46 364 48 378 66 402 66 410 77 435 85 440 102 456 112 448 127 425 128 406 146 379 140 365 150 339 146 317 170 294 168 276 184 242 178 225 192 202 187 186 203 164 194 158 176 134 177 123 159 100 157 99 139 79 137 72 121 56 117Z",
  },
  {
    name: "Торговая бухта",
    label: [540, 205],
    markerSites: [
      [531, 232],
      [479, 187],
      [585, 221],
    ],
    border:
      "M349 173 366 158 381 160 401 144 421 149 438 134 454 134 468 117 486 120 498 103 521 108 533 92 554 104 569 98 579 116 601 120 606 137 626 137 641 154 625 171 605 171 593 184 570 181 556 192 550 204 570 211 595 199 615 204 625 193 650 195 657 209 640 219 635 234 612 241 603 260 591 256 581 274 563 263 556 275 537 261 521 272 502 260 481 268 463 251 440 253 422 230 399 236 390 220 370 221 361 200 347 192Z",
  },
  {
    name: "Индустриальный пояс",
    label: [275, 276],
    markerSites: [
      [234, 299],
      [321, 239],
      [334, 305],
    ],
    border:
      "M91 188 105 175 121 181 139 173 146 189 166 191 180 209 202 204 216 194 233 203 254 187 276 193 299 177 315 182 332 166 344 171 338 190 349 206 348 224 369 232 380 250 400 251 411 270 434 279 429 298 407 304 400 321 378 319 368 337 344 336 329 354 313 348 293 359 275 349 252 353 229 338 206 343 189 327 166 330 158 311 139 309 128 292 108 288 112 264 93 254 98 234 81 221 92 208Z",
  },
  {
    name: "Восточная дельта",
    label: [552, 333],
    markerSites: [
      [510, 309],
      [598, 325],
      [549, 350],
    ],
    border:
      "M462 318l22-10 22-16 25 8 17-13 22 9 13-7 25 11 10 20-7 18-26 12-21 4-18 10-21-8-29 1-10-13-22-7z",
  },
] as const;

// Closed contours yield mountain ridges without raster assets or per-frame work.
function contour(cx: number, cy: number, radius: number, phase: number) {
  const points = Array.from({ length: 68 }, (_, k) => {
    const a = (k * Math.PI * 2) / 68;
    const bump =
      1 + 0.1 * Math.sin(a * 3 + phase) + 0.07 * Math.cos(a * 5 - phase);
    const x = radius * bump * Math.cos(a);
    const y = radius * bump * Math.sin(a) * 0.48;
    return (cx + x + y * 0.3).toFixed(1) + " " + (cy + y - 0.22 * x).toFixed(1);
  });
  return "M" + points.join("L") + "Z";
}
const ridgelines = [
  [149, 75],
  [325, 68],
  [377, 165],
].flatMap(([x, y], i) =>
  Array.from({ length: 13 }, (_, k) => contour(x, y, 9 + k * 8, i + k * 0.09)),
);
const islandPaths = [
  "M627 105l10-9 18 5 12 14-9 9-17-2z",
  "M654 140l11-6 11 7-6 9-12-2z",
  "M487 309l14-12 17 7 3 13-17 9-12-4z",
  "M63 248l10-10 8 9-4 12-10 2z",
];

function keyboardActivate(e: KeyboardEvent<SVGGElement>, activate: () => void) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    activate();
  }
}

export function RegionMap({
  selected,
  onSelect,
  buildings,
  onBuilding,
  deltaOpen = false,
}: MapProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ref = (name: string) => "url(#" + uid + name + ")";
  const regions = useMemo(() => atlas.slice(0, deltaOpen ? 4 : 3), [deltaOpen]);
  const grouped = useMemo(
    () => regions.map((_, i) => buildings.filter((b) => b.region === i)),
    [buildings, regions],
  );
  const selectedBuildings = grouped[selected] ?? [];
  return (
    <section className="region-map" aria-label="Интерактивная карта регионов">
      <svg viewBox="0 0 720 382" role="group" aria-label="Регионы и имущество">
        <defs>
          <pattern
            id={uid + "water"}
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r=".8" fill="#555" />
          </pattern>
          <pattern
            id={uid + "parcels"}
            width="39"
            height="27"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-18)"
          >
            <path
              d="M0 1h37v24H0z M2 4h14v7H2z M19 4h14v14H19z"
              fill="none"
              stroke="#656565"
              strokeWidth=".7"
            />
          </pattern>
          <linearGradient id={uid + "steel"} x2=".6" y2="1">
            <stop stopColor="#fff" />
            <stop offset=".55" stopColor="#c2c2c2" />
            <stop offset="1" stopColor="#777" />
          </linearGradient>
          {regions.map((r, i) => (
            <clipPath key={r.name} id={uid + "clip" + i}>
              <path d={r.border} />
            </clipPath>
          ))}
        </defs>
        <rect width="720" height="382" fill="#080808" />
        <rect width="720" height="382" fill={ref("water")} opacity=".62" />
        <g className="map-grid" fill="none" stroke="#282828" strokeWidth=".7">
          <path d="M0 87h720M0 190h720M0 292h720M106 0v382M273 0v382M440 0v382M607 0v382" />
        </g>
        {islandPaths.map((d) => (
          <path key={d} d={d} fill="#181818" stroke="#454545" />
        ))}
        {regions.map((r, i) => (
          <g
            key={r.name}
            className="map-zone"
            role="button"
            tabIndex={0}
            aria-label={"Выбрать регион «" + r.name + "»"}
            aria-pressed={selected === i}
            onClick={() => onSelect(i)}
            onKeyDown={(e) => keyboardActivate(e, () => onSelect(i))}
          >
            <path className="map-land" d={r.border} />
            <g
              clipPath={ref("clip" + i)}
              className="map-terrain"
              pointerEvents="none"
            >
              {i === 0 && (
                <g fill="none" stroke="#707070" strokeWidth=".85">
                  {ridgelines.map((d, k) => (
                    <path key={k} d={d} />
                  ))}
                </g>
              )}
              {i === 2 && (
                <rect
                  x="70"
                  y="160"
                  width="390"
                  height="205"
                  fill={ref("parcels")}
                />
              )}
              {i === 1 && (
                <g fill="none" stroke="#676767">
                  <path
                    strokeWidth="1.2"
                    d="M344 192q79-31 120-13t129-44M363 217q56-51 101-29t125 45M459 128l34 40 25 4 18 36-17 47M420 152l22 35 13 54M481 146l66-23m-40 40 60-22m-43 32 64-21"
                  />
                  <path
                    strokeWidth="5"
                    strokeDasharray="2 10"
                    d="m561 182 33-20 30 2m-55 53 27-10 30-4"
                  />
                </g>
              )}
            </g>
            <path className="map-edge" d={r.border} pointerEvents="none" />
            <text
              className="map-zone-label"
              x={r.label[0]}
              y={r.label[1]}
              textAnchor="middle"
              pointerEvents="none"
            >
              {r.name}
            </text>
          </g>
        ))}
        {regions.map((r, region) =>
          grouped[region].slice(0, r.markerSites.length).map((building, i) => {
            const [x, y]: Point = r.markerSites[i];
            const open = () => {
              onSelect(region);
              onBuilding(building.id);
            };
            return (
              <g
                role="button"
                tabIndex={0}
                key={building.id}
                className="map-building"
                aria-label={"Открыть объект «" + building.name + "»"}
                transform={`translate(${x} ${y})`}
                onClick={open}
                onKeyDown={(e) => keyboardActivate(e, open)}
              >
                <title>{building.name}</title>
                <circle r="16" fill="transparent" />
                <circle
                  className="map-pin-ring"
                  r="12"
                  fill="#101010"
                  stroke="#888"
                />
                <path d="m-6-3 6-4 6 4v7l-6 4-6-4z" fill={ref("steel")} />
                <path
                  d="m-6-3 6 4 6-4M0 1v7"
                  fill="none"
                  stroke="#494949"
                  strokeWidth="1.1"
                />
              </g>
            );
          }),
        )}
        <g transform="translate(674 42)" aria-hidden="true">
          <text y="-8" textAnchor="middle" className="map-north">
            С
          </text>
          <path d="m0 0-5 16 5-3z" fill="#ccc" />
          <path d="m0 0 5 16-5-3z" fill="#555" />
        </g>
      </svg>
      <div className="map-select" role="group" aria-label="Регион">
        {regions.map((r, i) => (
          <button
            key={r.name}
            aria-pressed={selected === i}
            onClick={() => onSelect(i)}
          >
            {r.name}
          </button>
        ))}
      </div>
      {!!selectedBuildings.length && (
        <details className="map-buildings" key={selected}>
          <summary>
            <Building2 size={15} aria-hidden="true" /> Объекты региона{" "}
            <span>{selectedBuildings.length}</span>
          </summary>
          <ul>
            {selectedBuildings.map((b) => (
              <li key={b.id}>
                <button onClick={() => onBuilding(b.id)}>
                  {b.name}
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
