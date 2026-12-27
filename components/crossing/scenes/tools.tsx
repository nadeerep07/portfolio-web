import { useEffect } from "react";
import { TOOLS } from "../content";
import { useCrossing } from "../context";
import { Scene } from "./scene";

interface Props {
  tool: number;
  setTool: (index: number) => void;
}

export function Tools({ tool, setTool }: Props) {
  const { stage } = useCrossing();

  useEffect(() => stage?.on("tool", setTool), [stage, setTool]);
  useEffect(() => stage?.setTool(tool), [stage, tool]);

  return (
    <Scene index={6} title="tools-title">
      <h2 id="tools-title">Every flag is a tool I use</h2>
      <p>
        <span className="for-mouse">Point at a flag, or type its letter on your keyboard.</span>
        <span className="for-touch">Tap a flag to see where I used it.</span>
        <span className="for-stills">Choose a tool to see where I used it.</span>
      </p>
      <div className="tool" aria-live="polite">
        {TOOLS.map(({ name, text }, i) => (
          <div key={name} hidden={i !== tool}>
            <h3>{name}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
      <div className="names" role="group" aria-label="All tools">
        {TOOLS.map(({ name }, i) => (
          <button key={name} type="button" aria-pressed={i === tool} onClick={() => setTool(i)}>
            {name}
          </button>
        ))}
      </div>
      <div className="view" />
    </Scene>
  );
}
