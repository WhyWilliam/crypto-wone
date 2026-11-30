import { money } from "./catalog";

export function PriceTrail({
  points,
  title,
}: {
  points: number[];
  title: string;
}) {
  const series = points.length > 1 ? points : [...points, ...points];
  const high = Math.max(...series);
  const low = Math.min(...series);
  const span = high - low;
  const coordinates = series
    .map(
      (price, index) =>
        `${(index / (series.length - 1)) * 300},${span ? 84 - ((price - low) / span) * 74 : 48}`,
    )
    .join(" ");
  return (
    <figure className="price-trail">
      <figcaption>
        {title}
        <span>{money(high, 2)} W</span>
      </figcaption>
      <svg
        role="img"
        aria-label={title}
        viewBox="0 0 300 94"
        preserveAspectRatio="none"
      >
        <path
          d="M0 10h300M0 47h300M0 84h300"
          stroke="#ffffff26"
          strokeDasharray="4 4"
        />
        <polyline
          points={coordinates}
          fill="none"
          stroke="#c9e6df"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <small>
        От {money(low, 2)} до {money(high, 2)} W
      </small>
    </figure>
  );
}
