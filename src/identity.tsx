import { useEffect, useState } from "react";

function readIdentity() {
  const user = window.Telegram?.WebApp?.initDataUnsafe?.user;
  return {
    firstName: user?.first_name?.trim() || "",
    name: [user?.first_name?.trim(), user?.last_name?.trim()].filter(Boolean).join(" ") || "Игрок CRYPTO WONE",
    username: user?.username?.trim() || "",
    photo: user?.photo_url && /^https:\/\//i.test(user.photo_url) ? user.photo_url : "",
  };
}

export function useTelegramIdentity() {
  const [identity, setIdentity] = useState(readIdentity);
  useEffect(() => {
    const script = document.querySelector('script[src*="telegram.org/js"]');
    const refresh = () => setIdentity(readIdentity());
    script?.addEventListener("load", refresh);
    refresh();
    return () => script?.removeEventListener("load", refresh);
  }, []);
  return identity;
}

type Identity = ReturnType<typeof readIdentity>;
export function PlayerAvatar({ identity }: { identity: Identity }) {
  const [failed, setFailed] = useState("");
  const initials = identity.firstName
    ? identity.name.split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toLocaleUpperCase()
    : "W";
  return <span className="player-avatar" aria-hidden="true">
    {identity.photo && failed !== identity.photo
      ? <img src={identity.photo} alt="" referrerPolicy="no-referrer" onError={() => setFailed(identity.photo)} />
      : initials}
  </span>;
}
