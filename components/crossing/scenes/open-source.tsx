import { useEffect, useRef, useState } from "react";
import { FIRST_PRICE, PACKAGES } from "../content";
import { useCrossing } from "../context";
import { Scene } from "./scene";

/** Copies a text, also on pages without https, where browsers keep the clipboard to themselves. */
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const box = document.createElement("textarea");
    box.value = text;
    box.style.cssText = "position:fixed;opacity:0";
    document.body.append(box);
    box.select();
    document.execCommand("copy");
    box.remove();
  }
}

export function OpenSource() {
  const { stage } = useCrossing();
  const [pack, setPack] = useState(0);
  const [price, setPrice] = useState(FIRST_PRICE);
  const [written, setWritten] = useState("");
  const [copied, setCopied] = useState(-1);
  const wait = useRef(0);

  useEffect(() => stage?.on("pack", setPack), [stage]);
  useEffect(() => stage?.setPackage(pack), [stage, pack]);
  useEffect(() => stage?.setPrice(price), [stage, price]);
  useEffect(() => () => clearTimeout(wait.current), []);

  // the sail is a picture, so the page writes the result as text too, with the same package
  useEffect(() => {
    let current = true;
    void import("dirham-kit").then(({ parseDirham, formatDirham }) => {
      const amount = parseDirham(price);
      if (current) setWritten(amount === null ? "Not a price" : formatDirham(amount));
    });
    return () => {
      current = false;
    };
  }, [price]);

  return (
    <Scene index={5} title="open-title">
      <h2 id="open-title">Cargo I give away</h2>
      <p>Two free, open-source packages that write prices with the official UAE dirham symbol.</p>
      <ul className="packs">
        {PACKAGES.map(({ name, use, text, install, links }, i) => (
          <li key={name} data-open={i === pack}>
            <h3>
              <button type="button" aria-expanded={i === pack} onClick={() => setPack(i)}>
                <b>{name}</b> <i>{use}</i>
              </button>
            </h3>
            <div className="fold">
              <div>
                <p>{text}</p>
                <button
                  type="button"
                  className="install"
                  onClick={() => {
                    void copy(install);
                    setCopied(i);
                    clearTimeout(wait.current);
                    wait.current = window.setTimeout(() => setCopied(-1), 1800);
                  }}
                >
                  <code>{install}</code>
                  <span aria-live="polite">{copied === i ? "Copied" : "Copy"}</span>
                </button>
                <div className="row">
                  {links.map(({ label, href }, k) => (
                    <a
                      key={href}
                      className={k ? "button plain" : "button"}
                      href={href}
                      target="_blank"
                      rel="noopener"
                    >
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="view" />
      <div className="price">
        <label htmlFor="price">Type a price</label>
        <input
          id="price"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          maxLength={12}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
        <output htmlFor="price">{written}</output>
      </div>
    </Scene>
  );
}
