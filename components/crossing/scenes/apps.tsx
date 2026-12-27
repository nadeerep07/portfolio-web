import { useEffect } from "react";
import { APPS } from "../content";
import { useCrossing } from "../context";
import { AppPhone } from "./app-phone";
import { Scene } from "./scene";

interface Props {
  app: number;
  setApp: (index: number) => void;
}

export function Apps({ app, setApp }: Props) {
  const { stage, mode } = useCrossing();

  useEffect(() => stage?.on("app", setApp), [stage, setApp]);
  useEffect(() => stage?.setApp(app), [stage, app]);

  return (
    <Scene index={3} title="apps-title">
      <h2 id="apps-title" className="unseen">
        Apps
      </h2>
      <div aria-live="polite">
        {APPS.map(({ name, text }, i) => (
          <article key={name} hidden={i !== app}>
            <h3 className={name.length > 13 ? "title long" : "title"}>{name}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <div className="view">{mode !== "live" && <AppPhone app={app} />}</div>
      {APPS.map(({ name, links }, i) => (
        <div key={name} className="row links" data-app={name} hidden={i !== app}>
          {links.map(({ label, href }, k) => (
            <a
              key={href}
              className={k ? "button plain" : "button"}
              href={href}
              {...(href.startsWith("http") && { target: "_blank", rel: "noopener" })}
            >
              {label}
            </a>
          ))}
        </div>
      ))}
      <div className="picker" role="group" aria-label="Choose an app">
        {APPS.map(({ name, icon }, i) => (
          <button
            key={name}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={i === app}
            onClick={() => setApp(i)}
          >
            <img src={`/crossing/icons/${icon}.webp`} alt="" width={54} height={54} loading="lazy" />
          </button>
        ))}
      </div>
    </Scene>
  );
}
