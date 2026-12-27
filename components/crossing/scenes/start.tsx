import { useEffect, useRef, useState } from "react";
import { NEEDS, PROFILE, TIMES } from "../content";
import { useCrossing } from "../context";
import { Scene } from "./scene";

/** "a website", "a website and a back end", "a website, a back end and some advice" */
const list = (words: string[]) =>
  words.length > 1 ? `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}` : words[0];

export function Start() {
  const { stage } = useCrossing();
  const [name, setName] = useState("");
  const [needs, setNeeds] = useState([0]);
  const [time, setTime] = useState(1);
  /** How hard the last change makes the crate swing. */
  const swing = useRef(0);

  const project = name.trim();
  const wanted = NEEDS.filter((_, i) => needs.includes(i));
  const message =
    `Hi Nadeer, I need ${list(wanted.map((need) => need.message))}${project && ` for ${project}`}. ` +
    TIMES[time].message;
  const whatsapp = `${PROFILE.whatsapp}?text=${encodeURIComponent(message)}`;
  const email =
    `mailto:${PROFILE.email}?subject=${encodeURIComponent(project || "New project")}` +
    `&body=${encodeURIComponent(message)}`;

  // the label on the crate is written while the visitor chooses
  useEffect(() => {
    const labels = NEEDS.filter((_, i) => needs.includes(i)).map((need) => need.label);
    stage?.setOrder(project, labels, TIMES[time].label, swing.current);
  }, [stage, project, needs, time]);

  const toggle = (index: number) => {
    swing.current = 1;
    const others = needs.filter((need) => need !== index);
    // at least one always stays chosen
    if (!needs.includes(index)) setNeeds([...needs, index]);
    else if (others.length) setNeeds(others);
  };

  return (
    <Scene index={8} title="start-title">
      <h2 id="start-title">There’s room for your crate</h2>
      <form autoComplete="off" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="project">What is it called?</label>
        <input
          id="project"
          type="text"
          maxLength={28}
          placeholder="Your project"
          value={name}
          onChange={(e) => {
            swing.current = 0.5;
            setName(e.target.value);
          }}
        />
        <fieldset>
          <legend>What goes in it?</legend>
          <div className="chips">
            {NEEDS.map(({ label }, i) => (
              <button key={label} type="button" aria-pressed={needs.includes(i)} onClick={() => toggle(i)}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>When do we load it?</legend>
          <div className="chips">
            {TIMES.map(({ label }, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={i === time}
                onClick={() => {
                  swing.current = 1;
                  setTime(i);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="row">
          <a
            className="button"
            href={whatsapp}
            target="_blank"
            rel="noopener"
            onClick={() => stage?.loadOrder()}
          >
            Send on WhatsApp
          </a>
          <a className="button plain" href={email} onClick={() => stage?.loadOrder()}>
            Send by email
          </a>
        </div>
      </form>
      <div className="view" />
      <footer>
        <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
        <a href={PROFILE.whatsapp} target="_blank" rel="noopener">
          {PROFILE.phone}
        </a>
        <a href={PROFILE.linkedin} target="_blank" rel="noopener">
          LinkedIn
        </a>
        <a href={PROFILE.github} target="_blank" rel="noopener">
          GitHub
        </a>
        <a href={PROFILE.resume} target="_blank" rel="noopener">
          Hiring full-time? Get my resume
        </a>
      </footer>
    </Scene>
  );
}
