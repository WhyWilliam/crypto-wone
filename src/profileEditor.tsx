import { useEffect, useRef, useState } from "react";
import { create } from "zustand";
import {
  Check,
  ImagePlus,
  Music2,
  Pause,
  Pencil,
  Play,
  Trash2,
} from "lucide-react";
import { landscapes, Slider } from "./appearance";
import { preparePhoto } from "./capitalCard";
import { PlayerAvatar, useTelegramIdentity } from "./identity";
import { Seg } from "./ui";

type Card = {
  name: string;
  bio: string;
  avatar: string;
  wallpaper: string;
  banner: File | null;
  music: File | null;
  frame: string;
  font: string;
  dim: number;
  blur: number;
  volume: number;
};
const original: Card = {
  name: "",
  bio: "",
  avatar: "",
  wallpaper: landscapes[0][1],
  banner: null,
  music: null,
  frame: "plain",
  font: "system",
  dim: 15,
  blur: 0,
  volume: 0,
};
export const usePlayer = create<{ card: Card; ready: boolean; error: string }>(
  () => ({ card: original, ready: false, error: "" }),
);
const database = new Promise<IDBDatabase>((resolve, reject) => {
  const opening = indexedDB.open("wone-profile", 1);
  opening.onupgradeneeded = () => opening.result.createObjectStore("profiles");
  opening.onsuccess = () => resolve(opening.result);
  opening.onerror = () => reject(opening.error);
});
async function loadPlayer() {
  try {
    const db = await database;
    const saved = await new Promise<Card | undefined>((resolve, reject) => {
      const r = db
        .transaction("profiles")
        .objectStore("profiles")
        .get("player");
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    usePlayer.setState({ card: { ...original, ...saved }, ready: true });
  } catch {
    usePlayer.setState({
      ready: true,
      error: "Хранилище профиля недоступно на этом устройстве.",
    });
  }
}
void loadPlayer();
async function savePlayer(card: Card) {
  const db = await database;
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction("profiles", "readwrite");
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    tx.onerror = () => reject(tx.error);
    tx.objectStore("profiles").put(card, "player");
  });
  usePlayer.setState({ card });
}
function useFileUrl(file: File | null) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const next = file ? URL.createObjectURL(file) : "";
    setUrl(next);
    return () => {
      if (next) URL.revokeObjectURL(next);
    };
  }, [file]);
  return url;
}
export function PlayerCover({ card }: { card: Card }) {
  const src = useFileUrl(card.banner);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  return (
    <div className="player-cover" style={{ backgroundColor: "#15181c" }}>
      {card.banner?.type.startsWith("video/") ? (
        <>
          <video
            key={src}
            ref={video}
            src={src || undefined}
            preload="metadata"
            playsInline
            muted={!playing || card.volume === 0}
            loop
            style={{ filter: "blur(" + card.blur + "px)" }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
          <button
            className="play-banner"
            aria-label={
              playing ? "Приостановить баннер" : "Воспроизвести баннер"
            }
            onClick={() => {
              const v = video.current;
              if (v) {
                v.volume = card.volume / 100;
                if (playing) v.pause();
                else void v.play().catch(() => setPlaying(false));
              }
            }}
          >
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
        </>
      ) : (
        <img
          alt=""
          src={src || card.wallpaper}
          style={{ filter: "blur(" + card.blur + "px)" }}
        />
      )}
      <i style={{ opacity: card.dim / 100 }} />
    </div>
  );
}
export function PlayerInfo({ card, edit }: { card: Card; edit?: () => void }) {
  const identity = useTelegramIdentity(),
    music = useFileUrl(card.music);
  const name = card.name || identity.name;
  return (
    <>
      <PlayerCover card={card} />
      <div className="identity-block">
        <div className={"portrait frame-" + card.frame}>
          {card.avatar ? (
            <img src={card.avatar} alt="Аватар" />
          ) : (
            <PlayerAvatar identity={identity} />
          )}
        </div>
        {edit && (
          <button className="outline edit-player" onClick={edit}>
            <Pencil size={15} />
            Редактировать
          </button>
        )}
        <h2 className={"font-" + card.font}>{name}</h2>
        {identity.username && <small>@{identity.username}</small>}
        {card.bio && <p>{card.bio}</p>}
        {music && (
          <div className="player-song">
            <span>
              <Music2 size={16} />
              {card.music?.name}
            </span>
            <audio controls preload="none" src={music} />
          </div>
        )}
      </div>
    </>
  );
}
export function ProfileEditor({ close }: { close: () => void }) {
  const player = usePlayer();
  return player.ready ? (
    <Editor initial={player.card} close={close} storageError={player.error} />
  ) : (
    <p>Загрузка профиля…</p>
  );
}
function Editor({
  initial,
  close,
  storageError,
}: {
  initial: Card;
  close: () => void;
  storageError: string;
}) {
  const [card, setCard] = useState(initial),
    [tab, setTab] = useState(0),
    [error, setError] = useState(storageError),
    [busy, setBusy] = useState(false);
  const patch = (p: Partial<Card>) => setCard((c) => ({ ...c, ...p }));
  async function upload(file: File, kind: "banner" | "avatar" | "music") {
    setError("");
    setBusy(true);
    try {
      if (kind === "avatar") patch({ avatar: await preparePhoto(file, 400) });
      else {
        const valid =
          kind === "music"
            ? [
                "audio/mpeg",
                "audio/mp4",
                "audio/ogg",
                "audio/wav",
                "audio/x-wav",
                "audio/webm",
              ]
            : [
                "image/jpeg",
                "image/png",
                "image/webp",
                "image/avif",
                "image/gif",
                "video/mp4",
                "video/webm",
              ];
        const limit = kind === "music" ? 10 : 16;
        if (!valid.includes(file.type))
          throw Error(
            "Этот формат не поддерживается. Выберите файл из предложенных форматов.",
          );
        if (file.size > limit * 1024 * 1024)
          throw Error("Максимальный размер файла — " + limit + " МБ.");
        if (
          kind === "banner" &&
          file.type.startsWith("image/") &&
          !["image/gif", "image/webp"].includes(file.type)
        )
          patch({ banner: null, wallpaper: await preparePhoto(file, 1280) });
        else patch({ [kind]: file });
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const uploader = (kind: "banner" | "avatar" | "music", accept: string) => (
    <label className="file-button">
      <ImagePlus size={18} />
      Загрузить файл
      <input
        type="file"
        disabled={busy}
        accept={accept}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void upload(f, kind);
        }}
      />
    </label>
  );
  return (
    <div className="narrow-screen">
      <div className="sectionhead">
        <h1>Редактор профиля</h1>
      </div>
      <div className="profile-summary">
        <PlayerInfo card={card} />
      </div>
      <Seg
        items={["Баннер", "Аватар", "Стиль", "Музыка", "Текст"]}
        value={tab}
        set={setTab}
      />
      <section className="settings-box editor-fields">
        {tab === 0 ? (
          <>
            <h2>Галерея баннеров</h2>
            <div className="gallery">
              {landscapes.map(([name, url]) => (
                <button
                  key={url}
                  aria-pressed={!card.banner && url === card.wallpaper}
                  onClick={() => patch({ wallpaper: url, banner: null })}
                >
                  <img src={url} alt="" />
                  <span>{name}</span>
                </button>
              ))}
            </div>
            {uploader(
              "banner",
              "image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm",
            )}
            <small>Изображение, GIF или видео · до 16 МБ</small>
            <Slider
              label="Затемнение"
              value={card.dim}
              change={(dim) => patch({ dim })}
            />
            <Slider
              label="Размытие"
              value={card.blur}
              max={16}
              unit=" px"
              change={(blur) => patch({ blur })}
            />
            {card.banner?.type.startsWith("video/") && (
              <Slider
                label="Громкость видео"
                value={card.volume}
                change={(volume) => patch({ volume })}
              />
            )}
          </>
        ) : tab === 1 ? (
          <>
            <h2>Фото профиля</h2>
            {uploader("avatar", "image/jpeg,image/png,image/webp,image/avif")}
            {card.avatar && (
              <button className="outline" onClick={() => patch({ avatar: "" })}>
                Вернуть исходный аватар
              </button>
            )}
          </>
        ) : tab === 2 ? (
          <>
            <label>
              Рамка аватара
              <select
                value={card.frame}
                onChange={(e) => patch({ frame: e.target.value })}
              >
                <option value="plain">Классика</option>
                <option value="silver">Серебро</option>
                <option value="gold">Золото</option>
              </select>
            </label>
            <label>
              Шрифт имени
              <select
                value={card.font}
                onChange={(e) => patch({ font: e.target.value })}
              >
                <option value="system">Системный</option>
                <option value="serif">С засечками</option>
                <option value="mono">Моноширинный</option>
              </select>
            </label>
          </>
        ) : tab === 3 ? (
          <>
            <h2>Музыка профиля</h2>
            {uploader(
              "music",
              "audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/webm",
            )}
            <small>Аудиофайл · до 10 МБ. Запуск вручную.</small>
            {card.music && (
              <button
                className="outline"
                onClick={() => patch({ music: null })}
              >
                <Trash2 size={16} />
                Убрать трек
              </button>
            )}
          </>
        ) : (
          <>
            <label>
              Имя
              <input
                value={card.name}
                maxLength={40}
                placeholder="Имя из Telegram"
                onChange={(e) => patch({ name: e.target.value })}
              />
            </label>
            <label>
              О себе
              <textarea
                rows={3}
                maxLength={200}
                value={card.bio}
                onChange={(e) => patch({ bio: e.target.value })}
              />
            </label>
          </>
        )}
      </section>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button className="outline" disabled={busy} onClick={close}>
          Отмена
        </button>
        <button
          className="primary"
          disabled={busy || !!storageError}
          onClick={async () => {
            setBusy(true);
            try {
              await savePlayer({
                ...card,
                name: card.name.trim(),
                bio: card.bio.trim(),
              });
              close();
            } catch {
              setError(
                "Не удалось сохранить профиль. Проверьте свободное место.",
              );
              setBusy(false);
            }
          }}
        >
          <Check size={16} />
          Сохранить
        </button>
      </div>
    </div>
  );
}
