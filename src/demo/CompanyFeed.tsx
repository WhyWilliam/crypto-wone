import { useEffect, useRef, useState } from "react";
import { useDemo } from "./context";
import { companyFeed } from "./data";
import { Icon } from "./icons";

const interval = 7000;
const duration = 500;

export function CompanyFeed() {
  const { go } = useDemo();
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(() => !document.hidden);
  const touchStart = useRef<number | null>(null);
  const count = companyFeed.length;
  const active = index % count;

  useEffect(() => {
    const change = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", change);
    return () => document.removeEventListener("visibilitychange", change);
  }, []);

  useEffect(() => {
    if (index !== count) return;
    const reset = setTimeout(() => {
      setAnimate(false);
      setIndex(0);
    }, duration);
    return () => clearTimeout(reset);
  }, [index, count]);

  useEffect(() => {
    if (animate) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setAnimate(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [animate]);

  useEffect(() => {
    if (!visible || focused || !animate || index === count) return;
    const timer = setTimeout(() => setIndex(current => current + 1), interval);
    return () => clearTimeout(timer);
  }, [index, visible, focused, animate, count]);

  return <section className="company-feed" aria-label="Лента компаний" aria-roledescription="карусель"
    onFocusCapture={() => setFocused(true)}
    onBlurCapture={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
    }}>
    <div className="company-feed-heading"><h2>Лента компаний</h2><span>Пример данных</span></div>
    <div className="company-feed-window"
      onTouchStart={event => { touchStart.current = event.touches[0].clientX; }}
      onTouchEnd={event => {
        if (touchStart.current === null || index === count || !animate) return;
        const distance = touchStart.current - event.changedTouches[0].clientX;
        touchStart.current = null;
        if (Math.abs(distance) < 40) return;
        setIndex(distance > 0 ? index + 1 : (active + count - 1) % count);
      }}>
      <div className="company-feed-track" data-animate={animate}
        style={{ transform: `translateX(calc(${index} * (-88% - 12px)))` }}>
        {[...companyFeed, ...companyFeed.slice(0, 2)].map((post, position) => (
          <article className="company-post" key={post.id + position}
            aria-hidden={position !== index} inert={position !== index}
            aria-label={`${position % count + 1} из ${count}`}>
            <div className="company-post-top"><Icon name={post.icon} size={25} /><b>{post.company}</b><span>{post.type}</span></div>
            <h3>{post.title}</h3>
            <p>{post.description}</p>
            <div className="company-post-action"><strong>{post.detail}</strong><button onClick={() => go(post.route)}>{post.action}</button></div>
            <small>{post.author}</small>
          </article>
        ))}
      </div>
    </div>
    <div className="company-feed-dots" role="group" aria-label="Публикации компаний">
      {companyFeed.map((post, position) => <button key={post.id}
        aria-label={`Публикация ${position + 1}: ${post.title}`}
        aria-pressed={active === position} onClick={() => setIndex(position)}><i /></button>)}
    </div>
  </section>;
}
