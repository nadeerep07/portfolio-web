import { useEffect, useRef, useState } from "react";
import { CERTIFICATES, JOBS, PORTS } from "../content";
import { useCrossing } from "../context";
import { Scene } from "./scene";

export function Work() {
  const { stage } = useCrossing();
  const [job, setJob] = useState(0);
  const [certificate, setCertificate] = useState(CERTIFICATES[0]);
  const dialog = useRef<HTMLDialogElement>(null);
  const { port } = JOBS[job];

  useEffect(() => stage?.sail(port), [stage, port]);

  return (
    <Scene index={7} title="work-title">
      <div className="bank" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <i key={i} />
        ))}
      </div>
      <h2 id="work-title">Ports of call</h2>
      <div className="tags" role="group" aria-label="Ports">
        {PORTS.map(({ name, local, lang }, i) => (
          <button
            key={name}
            type="button"
            className="tag port"
            data-port
            aria-pressed={i === port}
            onClick={() => setJob(JOBS.findIndex((stop) => stop.port === i))}
          >
            {name} <span lang={lang}>{local}</span>
          </button>
        ))}
      </div>
      <div className="view" />
      <ol className="jobs">
        {JOBS.map(({ place, role, text }, i) => (
          <li key={place} data-open={i === job}>
            <button type="button" aria-expanded={i === job} onClick={() => setJob(i)}>
              <b>{place}</b>
              <i>{role}</i>
            </button>
            <div className="fold">
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="certificates">
        <h3>Certificates</h3>
        <div className="row">
          {CERTIFICATES.map((item) => (
            <button
              key={item.file}
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                setCertificate(item);
                dialog.current?.showModal();
              }}
            >
              <img
                src={`/crossing/certificates/${item.file}-small.webp`}
                alt={item.title}
                width={92}
                height={66}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      </div>
      {/* a click on the backdrop lands on the dialog itself */}
      <dialog
        ref={dialog}
        aria-labelledby="certificate-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <img
          src={`/crossing/certificates/${certificate.file}.webp`}
          alt={certificate.title}
          width={certificate.width}
          height={certificate.height}
          loading="lazy"
        />
        <form method="dialog">
          <b id="certificate-title">{certificate.title}</b>
          <button className="button">Close</button>
        </form>
      </dialog>
    </Scene>
  );
}
