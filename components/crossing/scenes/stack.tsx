import { useEffect, useMemo, useState } from "react";
import { KINDS, ROOMS } from "../content";
import { useCrossing } from "../context";
import { Scene } from "./scene";

/** The hull stands open. Every room holds a part of the stack, and lights up when it is picked. */
export function Stack() {
  const { stage } = useCrossing();
  const [kind, setKind] = useState(0);
  /** The one room that was picked, or -1 for all rooms of a kind. */
  const [room, setRoom] = useState(-1);
  const lit = useMemo(
    () => ROOMS.map((item, i) => (room < 0 ? item.kind === kind : i === room)),
    [kind, room],
  );

  const pick = (index: number) => {
    setRoom(index);
    setKind(ROOMS[index].kind);
  };
  useEffect(() => stage?.on("room", pick), [stage]);
  useEffect(() => stage?.setRooms(lit), [stage, lit]);

  return (
    <Scene index={4} title="stack-title">
      <h2 id="stack-title">My stack, below deck</h2>
      <p>The technologies, third-party APIs and SDKs I&nbsp;build with.</p>
      <div className="tags" role="group" aria-label="Rooms">
        {ROOMS.map(({ tag }, i) => (
          <button
            key={tag}
            type="button"
            className="tag"
            data-room
            aria-pressed={lit[i]}
            onClick={() => pick(i)}
          >
            {tag}
          </button>
        ))}
      </div>
      <div className="view" />
      <div className="chips" role="group" aria-label="Parts of the stack">
        {KINDS.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === kind}
            onClick={() => {
              setKind(i);
              setRoom(-1);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="rooms" aria-live="polite">
        {KINDS.map((name, k) => (
          <div key={name} hidden={k !== kind}>
            <h3>{name}</h3>
            <ul>
              {ROOMS.map(
                (item, i) =>
                  item.kind === k && (
                    <li key={item.tag} data-lit={lit[i]}>
                      <b>{item.tag}</b> <span>{item.uses}</span>
                    </li>
                  ),
              )}
            </ul>
          </div>
        ))}
      </div>
    </Scene>
  );
}
