import { Scene } from "./scene";

export function Home() {
  return (
    <Scene index={0} title="home-title">
      <h1 id="home-title">
        <span>Built in Kozhikode,</span> <span>shipped to the Gulf</span>
      </h1>
      <p>
        Shipyards beside my city have built wooden boats for Gulf traders for centuries. I’m Nadeer E P, a
        Flutter and full-stack developer. I build their apps, and everything below deck.
      </p>
      <div className="view" />
      <div className="row">
        <a className="button" href="#about">
          Come aboard
        </a>
        <a className="button plain" href="#apps">
          See the apps
        </a>
      </div>
    </Scene>
  );
}
