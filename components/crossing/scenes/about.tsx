import { FACTS } from "../content";
import { Scene } from "./scene";

export function About() {
  return (
    <Scene index={1} title="about-title">
      <h2 id="about-title">I’m the whole crew</h2>
      <p>
        You talk to the person who writes the code. For Dr Plus in Dubai I was the only engineer: the app, the
        API, the payments and both store releases.
      </p>
      <ul className="facts">
        {FACTS.map(({ value, text, href }) => (
          <li key={text}>
            <a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener" })}>
              <b>{value}</b> {text}
            </a>
          </li>
        ))}
      </ul>
      <div className="view" />
    </Scene>
  );
}
