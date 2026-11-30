import { useRef, useState } from "react";
import { Eye, EyeOff, Nfc, Palette, Upload } from "lucide-react";
import { AnimatedMoney, Mark } from "./visuals";
import { Sheet } from "./ui";
import "./capitalCard.css";

const designs = [
  ["alpine", "Альпийская"],
  ["carbon", "Карбон"],
  ["silver", "Титан"],
  ["gold", "Шампань"],
  ["ocean", "Океан"],
  ["custom", "Моё фото"],
] as const;
type Design = (typeof designs)[number][0];
type Appearance = {
  design: Design;
  photo: string;
  shade: number;
  x: number;
  y: number;
};
const storageKey = "wone-capital-card";
const initial: Appearance = {
  design: "alpine",
  photo: "",
  shade: 45,
  x: 50,
  y: 50,
};
function loadAppearance(): Appearance {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    return saved && designs.some(([id]) => id === saved.design)
      ? { ...initial, ...saved }
      : initial;
  } catch {
    return initial;
  }
}

export async function preparePhoto(file: File, maxSide = 1000) {
  if (
    !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)
  )
    throw Error("Выбери фото в формате JPEG, PNG, WebP или AVIF.");
  if (file.size > 20 * 1024 * 1024)
    throw Error("Выбери фото размером до 20 МБ.");
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(
      1,
      maxSide / Math.max(img.naturalWidth, img.naturalHeight),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Редактор фото недоступен.");
    ctx.fillStyle = "#101215";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.83);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function CardFace({
  appearance,
  cash,
  hidden,
  preview,
  onEdit,
  onPrivacy,
}: {
  appearance: Appearance;
  cash: number;
  hidden: boolean;
  preview?: boolean;
  onEdit?: () => void;
  onPrivacy?: () => void;
}) {
  const photo = appearance.design === "custom" && appearance.photo;
  return (
    <section
      className="capital-card designed-card"
      data-design={appearance.design}
      aria-label={preview ? "Предпросмотр карты" : "Карточка капитала"}
    >
      {photo && (
        <img
          className="card-photo"
          alt=""
          src={photo}
          style={{ objectPosition: appearance.x + "% " + appearance.y + "%" }}
        />
      )}
      {appearance.design === "alpine" && (
        <img className="card-photo" src="./winter-ridges.svg" alt="" />
      )}
      <div
        className="card-finish"
        style={photo ? { opacity: appearance.shade / 100 } : undefined}
      />
      <div className="card-brand-row">
        <div className="capital-card-brand">
          <Mark size={27} />
          <span>
            CRYPTO <b>WONE</b>
          </span>
        </div>
        {onEdit && (
          <button
            type="button"
            className="card-icon"
            aria-label="Оформление карты"
            onClick={onEdit}
          >
            <Palette size={17} />
          </button>
        )}
      </div>
      <div className="card-chip-row">
        <svg className="card-chip" viewBox="0 0 48 34" aria-hidden="true">
          <rect
            x=".5"
            y=".5"
            width="47"
            height="33"
            rx="7"
            fill="none"
            stroke="#fff9"
          />
          <path
            d="M1 11h11l5 3m-16 9h11l5-3m30-9H36l-5 3m16 9H36l-5-3M24 1v10m0 12v10"
            fill="none"
            stroke="#4c4541"
          />
          <rect
            x="17"
            y="11"
            width="14"
            height="12"
            rx="3"
            fill="none"
            stroke="#4c4541"
          />
        </svg>
        <Nfc size={22} aria-hidden="true" />
      </div>
      <div className="capital-card-bottom">
        <div>
          <div className="capital-card-label">Доступно</div>
          <div className="capital-card-amount">
            {hidden ? "••••" : <AnimatedMoney value={cash} />} <small>W</small>
          </div>
        </div>
        {onPrivacy && (
          <button
            type="button"
            className="card-icon"
            aria-label={hidden ? "Показать баланс" : "Скрыть баланс"}
            onClick={onPrivacy}
          >
            {hidden ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </section>
  );
}

export function CapitalCard({
  cash,
  hidden,
  onPrivacy,
}: {
  cash: number;
  hidden: boolean;
  onPrivacy: () => void;
}) {
  const [appearance, setAppearance] = useState(loadAppearance);
  const [draft, setDraft] = useState<Appearance | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const uploadId = useRef(0);
  function close() {
    uploadId.current++;
    setBusy(false);
    setDraft(null);
  }
  async function upload(file: File) {
    const id = ++uploadId.current;
    setBusy(true);
    setError("");
    try {
      const photo = await preparePhoto(file);
      if (id === uploadId.current)
        setDraft(
          (current) =>
            current && { ...current, design: "custom", photo, x: 50, y: 50 },
        );
    } catch (cause) {
      if (id === uploadId.current)
        setError(
          cause instanceof DOMException
            ? "Не удалось открыть фото. Попробуй другой файл."
            : (cause as Error).message,
        );
    } finally {
      if (id === uploadId.current) setBusy(false);
    }
  }
  function save() {
    if (!draft) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(draft));
      setAppearance(draft);
      close();
    } catch {
      setError(
        "Не удалось сохранить оформление. Проверь, доступно ли хранилище на устройстве.",
      );
    }
  }
  return (
    <>
      <CardFace
        {...{ appearance, cash, hidden, onPrivacy }}
        onEdit={() => {
          setError("");
          setDraft(appearance);
        }}
      />
      {draft && (
        <Sheet title="Оформление карты" close={close}>
          <CardFace appearance={draft} cash={cash} hidden={hidden} preview />
          <div className="card-swatches" role="group" aria-label="Дизайн карты">
            {designs.map(([id, label]) => (
              <button
                type="button"
                key={id}
                className="card-swatch"
                aria-pressed={draft.design === id}
                onClick={() => setDraft({ ...draft, design: id })}
              >
                <span data-design={id} />
                {label}
              </button>
            ))}
          </div>
          {draft.design === "custom" && (
            <div className="card-custom-controls">
              <label className="outline card-upload">
                <Upload size={16} />
                {busy
                  ? "Обработка фото…"
                  : draft.photo
                    ? "Заменить фото"
                    : "Загрузить фото"}
                <input
                  type="file"
                  aria-label="Фото для карты"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  disabled={busy}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void upload(file);
                    e.target.value = "";
                  }}
                />
              </label>
              {draft.photo && (
                <>
                  {(
                    [
                      ["shade", "Затемнение", 80],
                      ["x", "Положение по горизонтали", 100],
                      ["y", "Положение по вертикали", 100],
                    ] as const
                  ).map(([key, label, max]) => (
                    <label key={key}>
                      {label}
                      <input
                        type="range"
                        min={0}
                        max={max}
                        value={draft[key]}
                        onChange={(e) =>
                          setDraft({ ...draft, [key]: +e.target.value })
                        }
                      />
                    </label>
                  ))}
                  <button
                    type="button"
                    className="textbtn"
                    onClick={() =>
                      setDraft({ ...draft, photo: "", design: "alpine" })
                    }
                  >
                    Убрать фото
                  </button>
                </>
              )}
              <small>Фото сохраняется на этом устройстве.</small>
            </div>
          )}
          {error && (
            <p className="sheeterror" role="alert">
              {error}
            </p>
          )}
          <button
            type="button"
            className="primary full card-save"
            disabled={busy || (draft.design === "custom" && !draft.photo)}
            onClick={save}
          >
            Применить дизайн
          </button>
        </Sheet>
      )}
    </>
  );
}
