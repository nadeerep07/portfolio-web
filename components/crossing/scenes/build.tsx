import { useEffect, useState } from "react";
import { STEPS } from "../content";
import { useCrossing } from "../context";
import { Scene } from "./scene";

const LAST = STEPS.length - 1;

/** The step that is being built at a progress from 0 to 5. */
const stepAt = (progress: number) => Math.min(LAST, Math.max(0, Math.ceil(progress - 0.0011) - 1));

export function Build() {
  const { stage } = useCrossing();
  const [step, setStep] = useState(LAST);

  useEffect(() => stage?.on("build", (progress) => setStep(stepAt(progress))), [stage]);

  return (
    <Scene index={2} title="build-title">
      <h2 id="build-title">How your app gets built</h2>
      <ol className="steps">
        {STEPS.map(({ name, part, text }, i) => (
          <li key={name} data-open={i === step}>
            <button
              type="button"
              aria-expanded={i === step}
              onClick={() => {
                setStep(i);
                stage?.buildTo(i);
              }}
            >
              <b>{name},</b> {part}
            </button>
            <div className="fold">
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="view" />
    </Scene>
  );
}
