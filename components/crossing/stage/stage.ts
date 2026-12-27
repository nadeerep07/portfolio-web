// The 3D scene behind the page. Scrolling sails the ship along the route, and every stop can be used.
import * as THREE from "three";
import { APPS, PACKAGES, PROFILE } from "../content";
import { SKIES, journeyAt, skyAt } from "../daytime";
import { placeOf } from "../place";
import { makeCargo } from "./cargo";
import { makeCoasts, makeGulls } from "./coasts";
import { makeFlags } from "./flags";
import { makeGiveaway } from "./giveaway";
import { deferredTexture, loadTexture, studio, type Fonts } from "./helpers";
import { ON_DECK, PLACES, makeHold } from "./hold";
import { makeMap } from "./map";
import { back, clamp, damp, lerp, smooth, span } from "./math";
import { makeOwnCrate } from "./own-crate";
import { PAL, mixPalette } from "./palette";
import { makePassing } from "./passing";
import { trackPointer } from "./pointer";
import { fillPorthole } from "./porthole";
import { makeQuality } from "./quality";
import { SCENE, makeRig } from "./rig";
import { makeSea, seaU, wav } from "./sea";
import { makeShip } from "./ship";
import { makeClouds, makeSky, skyU } from "./sky";
import { makeSpray } from "./spray";
import { makeSwell } from "./swell";
import { STOPS, courseOf, makeVoyage, stretchOf } from "./voyage";
import { makeYard } from "./yard";

interface Events {
  /** The scene is on screen, or it has gone for a moment. */
  live: [on: boolean];
  /** Where the ship is on the route: 0 is the first scene. */
  place: [place: number];
  app: [index: number];
  /** An open-source package. */
  pack: [index: number];
  tool: [index: number];
  /** A room of the open hull. */
  room: [index: number];
  /** From 0, a bare yard, to 5, a finished ship. */
  build: [progress: number];
}

export interface StageOptions {
  /** The canvas goes in here. */
  host: HTMLElement;
  /** The element that scrolls, and its sections in the order of SCENES. */
  scroller: HTMLElement;
  sections: HTMLElement[];
  /** Lies over the page. The wave that hides the change to the map is drawn here. */
  swell: HTMLElement;
  /** Gets the colour of the horizon as --mist. */
  root: HTMLElement;
  narrow: MediaQueryList;
  /** The hour on the visitor's clock. */
  hour: number;
  /** Called when this device cannot run the scene after all. */
  onFail: () => void;
  signal: AbortSignal;
}

export type Stage = Awaited<ReturnType<typeof createStage>>;

const HOME_PORT = 0;
/** Where the canoe with the open-source packages lies, forward of the middle of the ship. */
const ALONGSIDE = 0.75;
/** Seconds of the wave: until it covers the screen, and until it has gone. */
const COVER = 0.95;
const CLEAR = 1.2;
/** Seconds that the hull needs to open and to close. */
const OPENS = 1.1;
const CLOSES = 0.7;
const WHITE = new THREE.Color("#fff");
const SAND = new THREE.Color("#e2b878");

/** Lets the browser draw and answer the visitor between two pieces of work. */
const breathe = (signal: AbortSignal) =>
  new Promise<void>((resolve, reject) =>
    setTimeout(() => (signal.aborted ? reject(signal.reason) : resolve())),
  );

export async function createStage(options: StageOptions) {
  const { host, scroller, sections, root, narrow: narrowQuery, signal } = options;

  /* ---------- events for the page ---------- */
  const listeners: { [K in keyof Events]: Set<(...args: Events[K]) => void> } = {
    live: new Set(),
    place: new Set(),
    app: new Set(),
    pack: new Set(),
    tool: new Set(),
    room: new Set(),
    build: new Set(),
  };
  const emit = <K extends keyof Events>(type: K, ...args: Events[K]) =>
    listeners[type].forEach((listener) => listener(...args));

  /* ---------- fonts and pictures ---------- */
  const style = getComputedStyle(root);
  const fonts: Fonts = {
    display: style.getPropertyValue("--display"),
    body: style.getPropertyValue("--body"),
  };
  const first = (families: string) => families.split(",")[0];
  await Promise.all([
    document.fonts.load(`400 40px ${first(fonts.display)}`),
    document.fonts.load(`640 40px ${first(fonts.body)}`),
  ]).catch(() => {});
  const icons = await Promise.all(APPS.map((app) => loadTexture(`/crossing/icons/${app.icon}.webp`)));
  const screens = APPS.map((app) =>
    app.screens.map((name) => deferredTexture(`/crossing/screens/${name}.webp`)),
  );
  const pages = screens.map((list) => list.map((screen) => screen.texture));
  await breathe(signal);

  /* ---------- renderer and light ---------- */
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: true,
  });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 420);
  const reflect = () => {
    const panels = [
      [14, 8, 6, 10, -8, 2.2],
      [10, 10, -10, 4, 8, 1.3],
    ];
    scene.environment = studio(renderer, "#9fd8cf", panels);
  };
  reflect();

  const key = new THREE.DirectionalLight("#fff", 2.3);
  const keyPlace = new THREE.Vector3(5, 8, 7);
  const coarse = matchMedia("(pointer: coarse)").matches;
  key.castShadow = true;
  key.shadow.mapSize.setScalar(coarse ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -7, near: 1, far: 34 });
  key.shadow.radius = 4;
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight("#ffb59b", 1.3);
  rim.position.set(6, 4, -9);
  const ambient = new THREE.HemisphereLight("#fff", "#1a6a6c", 1.1);
  const sky = makeSky();
  const { clouds, drift } = makeClouds();
  scene.add(sky, key, key.target, rim, ambient);

  /* ---------- the ship and its world, built in short steps so that the page stays quick ---------- */
  const clip = new THREE.Plane(new THREE.Vector3(0, 0, -1), 99);
  const vessel = makeShip(icons, clip, fonts);
  const { ship, crates } = vessel;
  vessel.setBuild(5, false);
  await breathe(signal);
  const map = makeMap(ship, fonts);
  map.group.position.y = -300;
  await breathe(signal);
  const hold = makeHold(fonts);
  ship.add(hold.group);
  await breathe(signal);
  const flags = makeFlags(fonts);
  ship.add(flags.group);
  await breathe(signal);
  const cargo = makeCargo(ship, crates, pages);
  const own = makeOwnCrate(fonts);
  own.group.visible = false;
  ship.add(own.group);
  await breathe(signal);
  const sea = makeSea();
  const spray = makeSpray();
  const { kerala, dubai, cityLights, paintKerala, paintDubai } = makeCoasts();
  const { gulls, gullMat, flyGulls } = makeGulls();
  await breathe(signal);
  const passing = makePassing();
  await breathe(signal);
  const giveaway = makeGiveaway(fonts);
  giveaway.group.position.z = 3.1;
  await breathe(signal);
  const yard = makeYard();
  const world = new THREE.Group();
  world.add(clouds, sea, spray.group, kerala, dubai, passing.group, giveaway.group, gulls, yard, ship);
  scene.add(world, map.group);
  // lamps are lit from the scene, not from the ship: their number never changes, so shaders compile once
  const lights = [...vessel.lamps.map((lamp) => lamp.light), hold.lamp];
  scene.add(...lights);

  // without a photo, or when its file is missing, the porthole stays shut
  const photo = await fillPorthole(vessel.photo, PROFILE.portrait);

  /* ---------- what the visitor has chosen ---------- */
  let hour = options.hour;
  /** How much of each sky is there, in the order of SKIES. */
  const skies = SKIES.map((sky) => Number(sky === skyAt(hour)));
  const SUNSET = SKIES.indexOf("sunset");
  const NIGHT = SKIES.indexOf("night");
  let night = skies[NIGHT];
  /** How far the sun or the moon has come on its way. */
  let journey = journeyAt(hour);
  let tool = 0;
  let pack = 0;
  let port: number = HOME_PORT;
  /** The cover of the porthole: where it goes, and where it is. 1 is open. */
  let cover = 0;
  let coverNow = 0;
  /** The ship in the yard: where it goes, and how far it is. 5 is finished. */
  let target = 5;
  let built = 5;
  let building = false;
  /** The sandbank waits for the ship. It goes under when the ship is launched. */
  let beach = true;
  let launched = 0;
  /** How far the hull is cut open for the rooms of the stack, from 0 to 1. */
  let hatch = 0;

  const pickApp = (index: number, view = 0) => {
    cargo.pick(index, view);
    screens[index].forEach((screen) => void screen.load());
  };
  pickApp(0);

  /* ---------- the route ---------- */
  let width = 1;
  let height = 1;
  let narrow = narrowQuery.matches;
  const voyage = makeVoyage();
  const trip = voyage.ship;
  /** Where the ship is on the route. The page may be ahead of it. */
  let place = 0;
  let page = 0;
  let current = -1;
  /** How close the ship is to every scene, from 0 to 1. */
  const near = sections.map(() => 0);
  const compare = () => near.forEach((_, i) => (near[i] = smooth(clamp(1 - Math.abs(place - i)))));
  /** Long jumps go through a wave: the scene to go to, and how far the wave is. */
  let jump = -1;
  let jumped = false;
  let sweep = 0;
  /** A scene that was asked for while the last wave was still running off. */
  let next = -1;
  let washing = false;
  /** Mist for a page that has run far ahead: whether it closes in, and how thick it is. */
  let hurried = false;
  let haze = 0;
  const mist = document.createElement("div");
  mist.className = "haze";
  const swell = makeSwell(options.swell);
  const rig = makeRig(camera);
  const views = sections.map((section) => section.querySelector<HTMLElement>(".view")!);

  const go = (index: number) => {
    // a wave that still rolls in brings the ship to the scene that was asked for last
    if (jump >= 0 && !jumped) {
      jump = index;
      return;
    }
    page = placeOf(scroller, sections);
    const here = Math.round(page);
    if (index === here && Math.abs(page - index) < 0.02) return;
    const beside = Math.abs(index - here) === 1 && index !== SCENE.work && here !== SCENE.work;
    if (beside) scroller.scrollTo({ top: sections[index].offsetTop, behavior: "smooth" });
    else if (jump >= 0) next = index;
    else {
      jump = index;
      jumped = false;
      sweep = 0.001;
    }
  };

  /** Puts the ship a little short of a scene, under sail, so that it glides in. way: 1, or -1 on the way back. */
  const arrive = (index: number, way: number, glide: number) => {
    voyage.put(clamp(index - way * glide, 0, sections.length - 1), way);
    place = trip.place;
    compare();
    coverNow = 0;
    built = index === SCENE.build ? 0 : 5;
    // a ship that comes out behind the yard has been launched already
    launched = Number(index >= SCENE.apps);
    beach = index !== SCENE.apps || way < 0;
  };

  const enter = (index: number) => {
    const first = current < 0;
    current = index;
    building = index === SCENE.build;
    target = 5;
    if (building && first) target = built = 0;
    if (index === SCENE.about && photo) {
      cover = 1;
      // the still picture that shows while the scene loads has the porthole open already
      if (first) coverNow = 1;
    }
    if (index === SCENE.work) {
      map.jump(HOME_PORT);
      map.sail(port);
    }
    // the other screens load before the visitor gets to the crates
    if (index >= SCENE.about) screens.flat().forEach((screen) => void screen.load());
  };

  /* ---------- picking things in 3D ---------- */
  type Hit = {
    app?: number;
    phone?: boolean;
    tool?: number;
    room?: number;
    porthole?: boolean;
    treasure?: boolean;
    crate?: boolean;
  };
  const ray = new THREE.Raycaster();
  const deckPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const spot = new THREE.Vector3();

  const crateOf = (object: THREE.Object3D | null) => {
    while (object && object.userData.home === undefined) object = object.parent;
    return object?.userData.i as number | undefined;
  };

  const pick = (): Hit | null => {
    if (Math.abs(place - current) > 0.2) return null;
    ray.setFromCamera(pointer.state.ndc, camera);
    switch (current) {
      case SCENE.about:
        return ray.intersectObject(vessel.porthole, true)[0] ? { porthole: true } : null;
      case SCENE.apps: {
        if (cargo.phone.visible && ray.intersectObject(cargo.phone, true)[0]) return { phone: true };
        const app = crateOf(ray.intersectObjects(crates, true)[0]?.object ?? null);
        return app === undefined ? null : { app };
      }
      case SCENE.stack: {
        if (!ray.ray.intersectPlane(deckPlane, spot)) return null;
        const room = PLACES.findIndex(
          ({ box }) => spot.x > box[0] && spot.x < box[1] && spot.y > box[2] && spot.y < box[3],
        );
        return room < 0 ? null : { room };
      }
      case SCENE.open:
        return ray.intersectObjects(giveaway.treasure, true)[0] ? { treasure: true } : null;
      case SCENE.tools: {
        const flag = ray.intersectObjects(flags.flags)[0];
        return flag ? { tool: flag.object.userData.i as number } : null;
      }
      case SCENE.start:
        return ray.intersectObject(own.box, true)[0] ? { crate: true } : null;
      default:
        return null;
    }
  };

  const tap = () => {
    const hit = pick();
    if (!hit) return;
    if (hit.app !== undefined) emit("app", hit.app);
    if (hit.phone) {
      const { selected, view } = cargo;
      if (pages[selected].length > 1) pickApp(selected, (view + 1) % pages[selected].length);
    }
    if (hit.tool !== undefined) emit("tool", hit.tool);
    if (hit.room !== undefined) emit("room", hit.room);
    if (hit.treasure) emit("pack", (pack + 1) % PACKAGES.length);
    if (hit.crate) own.bump(2.4);
    if (hit.porthole) {
      if (photo) cover = cover ? 0 : 1;
      else {
        cover = 0.24;
        setTimeout(() => (cover = 0), 1500);
      }
    }
  };

  const isBackground = ({ target: at }: PointerEvent) =>
    at === scroller || (at instanceof HTMLElement && at.matches("section, .view"));
  const pointer = trackPointer(scroller, isBackground, tap);
  let hover: Hit | null = null;

  /* ---------- one frame ---------- */
  const sunColor = new THREE.Color();
  let sunShare = 0;
  /** The rise and fall of the bow, and the flutter of the pennant. Both quicken under sail. */
  let stride = 0;
  let breeze = 0;
  let horizon = "";
  const roomTags = Array.from(sections[SCENE.stack].querySelectorAll<HTMLElement>("[data-room]"));
  const portTags = Array.from(sections[SCENE.work].querySelectorAll<HTMLElement>("[data-port]"));

  /** The ship never races after a page that has run far ahead. Mist closes in, and lifts close to that page. */
  const closeIn = (dt: number, still: boolean) => {
    if (jump >= 0) hurried = false;
    else if (!washing && Math.abs(page - trip.place) > 1.7) hurried = true;
    haze = clamp(haze + (hurried ? dt / 0.4 : -dt / 0.9));
    if (hurried && haze === 1 && still) {
      hurried = false;
      const index = Math.round(page);
      const way = Math.sign(index - place) || 1;
      // the wave beside the map must not show up out of nowhere
      const wave = way > 0 ? index >= SCENE.work : index === SCENE.tools || index === SCENE.work;
      arrive(index, way, wave ? 0.1 : 0.42);
    }
    mist.style.opacity = smooth(haze).toFixed(3);
    mist.style.visibility = haze ? "visible" : "hidden";
  };

  const readRoute = (dt: number) => {
    const before = page;
    page = placeOf(scroller, sections);
    closeIn(dt, Math.abs(page - before) < 0.001);
    // while a wave rolls in for a long jump, the ship sets off for the place where it will come out
    const ahead = Math.sign(jump - place) * 0.45;
    const goal = jump >= 0 && !jumped ? clamp(place + ahead, 0, sections.length - 1) : page;
    voyage.step(goal, dt, near[SCENE.build]);
    if (place !== trip.place) emit("place", trip.place);
    place = trip.place;
    const now = Math.round(place);
    if (now !== current) enter(now);
    compare();
    if (!narrow) return;
    const ease = dt ? 1 - Math.exp(-dt * 6) : 1;
    sections.forEach((section, i) => {
      if (Math.abs(place - i) > 1.2) return;
      // where the gap sits once this section has come to rest
      const rest = clamp(
        scroller.scrollTop,
        section.offsetTop,
        section.offsetTop + Math.max(section.offsetHeight - height, 0),
      );
      const top = section.offsetTop + views[i].offsetTop - rest;
      rig.fit(i, top / height, (top + views[i].offsetHeight) / height, ease);
    });
    rig.lean(hold.middle(), 1 - Math.exp(-dt * 2.6));
  };

  const washOver = (i: number, f: number, t: number, dt: number) => {
    let amount = 0;
    if (f > 0 && (i === SCENE.tools || i === SCENE.work)) {
      amount = f < 0.5 ? smooth(span(f, 0.12, 0.46)) : 1 + smooth(span(f, 0.54, 0.88));
    }
    if (jump >= 0) {
      sweep += dt / (sweep < 1 ? COVER : CLEAR);
      if (sweep >= 1 && !jumped) {
        jumped = true;
        sweep = 1;
        scroller.scrollTo({ top: sections[jump].offsetTop, behavior: "instant" });
        arrive(jump, Math.sign(jump - place) || 1, jump === SCENE.work ? 0.1 : 0.42);
      }
      amount = sweep < 1 ? smooth(sweep) : 1 + smooth(clamp(sweep - 1));
      if (sweep >= 2) {
        jump = -1;
        if (next >= 0) go(next);
        next = -1;
      }
    }
    washing = amount > 0 && amount < 2;
    swell.move(amount, t);
  };

  const paint = (i: number, f: number, inMap: boolean, dt: number) => {
    skies.forEach((share, k) => (skies[k] = damp(share, Number(SKIES[k] === skyAt(hour)), 2.6, dt)));
    night = skies[NIGHT];
    journey = damp(journey, journeyAt(hour), 2.6, dt);
    mixPalette(place, skies);
    sunShare = damp(sunShare, near[SCENE.apps], 5, dt);
    // by day the sun takes the colour of the app. The moon stays a moon
    const tint = sunShare * lerp(0.92, 0.3, night);
    if (tint > 0.01) PAL.sun.lerp(sunColor.set(APPS[cargo.selected].sun), tint);

    const radius = rig.sun(i, smooth(f), journey, night, skyU.dir.value);
    const { width: w, height: h } = canvas;
    skyU.r.value = radius * lerp(1, 0.78, night) * (narrow ? 1 : clamp(w / h / 1.6, 0.62, 1));
    skyU.stars.value = night;
    skyU.free.value.set(narrow ? 2 : 0.5, narrow ? rig.edge(i, smooth(f)) + 0.035 * night : 2);
    drift(trip.run, night);

    key.color.copy(PAL.key);
    key.intensity = lerp(2.3, 1.05, night) * (inMap ? 0.78 : 1);
    rim.color.copy(PAL.sun);
    rim.intensity = lerp(1.2, 0.7, night);
    ambient.color.copy(PAL.amb);
    ambient.groundColor.copy(PAL.mid).lerp(SAND, near[SCENE.build] * 0.85 * (1 - night * 0.7));
    ambient.intensity = lerp(1.25, 1, night) * (inMap ? 1.05 : 1);
    scene.environmentIntensity = lerp(inMap ? 0.2 : 0.5, 0.16, night);
    if (inMap) {
      key.color.lerp(WHITE, 0.6);
      ambient.color.lerp(WHITE, 0.6);
    }

    vessel.sailMats.forEach((sail) => (sail.emissiveIntensity = lerp(0.22, 0.1, night)));
    vessel.windows.emissiveIntensity = night * 1.5;
    cityLights.opacity = night;
    gullMat.color.set("#fffaf0").lerp(PAL.lite, night * 0.7);

    const color = `#${PAL.hor.getHexString()}`;
    if (color !== horizon) root.style.setProperty("--mist", (horizon = color));
  };

  /** The coasts and everything in the water slide by, as far as the ship has come. */
  const passBy = (t: number, inMap: boolean) => {
    const course = courseOf(place);
    const evening = skies[SUNSET];
    gulls.visible = !inMap && (place < 3 || place > SCENE.work);
    if (gulls.visible) flyGulls(t);

    // far things move at half the speed of the water. Kerala ends up in the haze, and Dubai comes out of it
    const left = smooth(span(place, 2.15, 2.95));
    kerala.visible = place < 3;
    kerala.position.set((narrow ? -4 : -3) - course * 0.5, -6 * left, -26);
    if (kerala.visible) paintKerala(evening, night, left);
    const come = smooth(span(place, 7.5, 7.9));
    dubai.visible = place > SCENE.work;
    dubai.position.set((narrow ? 2.5 : 6) + (STOPS[SCENE.start] - course) * 0.5, -5 * (1 - come), -27);
    if (dubai.visible) paintDubai(evening, night, 0.7 * (1 - come));

    passing.step(t, trip, course, evening, night);
    // the canoe comes from ahead and sails off ahead again, so that it never crosses the text on the left
    const beside = ALONGSIDE + Math.abs(STOPS[SCENE.open] - course) * trip.stretch * 1.6;
    giveaway.group.visible = Math.abs(beside) < 22;
    return { course, beside };
  };

  /** aside: how far the camera has stepped back to show the whole ship, from 0 to 1. */
  const floatShip = (t: number, dt: number, inMap: boolean, course: number, aside: number) => {
    const { way, surge } = trip;
    const cruise = inMap ? 0 : way;

    /* the yard: the ship runs up the sandbank, comes apart, and is built again */
    const yardShare = near[SCENE.build];
    const inYard = yardShare > 0.02;
    if (yardShare < 0.0005) beach = true;
    if (built < 4.6) beach = false;
    // no bare keel sails away: the ship is finished quickly when the visitor goes on
    const leaving = Math.abs(page - SCENE.build) > 0.25;
    if (building) {
      if (beach && yardShare > 0.92 && way < 0.4) target = 0;
      if (leaving || (yardShare > 0.94 && built <= 0.001)) target = 5;
    }
    const step = dt * (building && target > built && !leaving ? 0.62 : 7);
    built += Math.sign(target - built) * Math.min(Math.abs(target - built), step);
    vessel.setBuild(built, inYard);
    if (building) emit("build", built);
    // on the way back from Apps the sandbank comes up as soon as the ship sets off
    const free = beach ? smooth(span(place - SCENE.build, 0.9, 0.98)) : smooth(span(built, 4.6, 4.98));
    launched = dt ? damp(launched, free, 12, dt) : free;
    const off = (STOPS[SCENE.build] - course) * trip.stretch;
    const climb = smooth(span(Math.abs(off), 10.5, 1.6));
    const ashore = climb * (1 - launched);
    yard.visible = Math.abs(off) < 34 && launched < 0.99;
    yard.position.set(off, lerp(0, -6.5, launched), 0);
    seaU.isle.value.set(smooth(clamp((1 - launched) * 1.6 - 0.6)) * (yard.visible ? 1 : 0), off);
    seaU.boat.value = clamp(1 - ashore * 2);

    // the ship lies quieter where the visitor reads or points at small things
    const calm = Math.max(near[SCENE.stack], near[SCENE.about], near[SCENE.tools] * 0.7) * (1 - cruise);
    const sway = lerp(1, 0.22, Math.max(calm, ashore)) * (1 - 0.55 * cruise);
    const heave = (wav(-1.6, 0, t) + wav(1.8, 0, t) + wav(0, 0.8, t)) / 3;
    const since = built - 4.6;
    const splash = inYard && since > 0 ? Math.exp(-since * 9) * Math.sin(since * 40) * 0.1 : 0;
    // under sail the bow lifts, dips into the swell and lifts again
    stride += dt * (1.6 + 1.2 * cruise);
    const plunge = Math.sin(stride) * cruise * (1 - ashore);
    ship.position.y = lerp(heave * sway + 0.02 + plunge * 0.09, 1.44, ashore) + splash;
    ship.rotation.set(
      (Math.sin(t * 0.8) * 0.035 + 0.03) * sway * (1 - ashore) + cruise * 0.075 * (1 - ashore),
      0,
      ((wav(2.2, 0, t) - wav(-2.2, 0, t)) * 0.22 + 0.02) * sway * (1 - ashore) +
        surge * 0.05 * (1 - ashore) +
        Math.cos(stride) * cruise * 0.045 * (1 - ashore) +
        Math.sin(climb * Math.PI) * (1 - launched) * 0.1 * Math.sign(off),
    );
    breeze += dt * (1 + 0.7 * cruise);
    vessel.wind(breeze);
    seaU.way.value = trip.pace > 0 ? cruise * (1 - ashore) : 0;

    // sails and masts make room for what the scene is about. They come back while the camera shows the whole ship
    const furl =
      near[SCENE.apps] + near[SCENE.stack] + near[SCENE.open] + near[SCENE.tools] + near[SCENE.start];
    vessel.setFurl(inMap ? 0 : smooth(clamp(furl)) * (1 - aside), cruise);
    vessel.setRopes((place < 2.6 || aside > 0.9) && (!inYard || built > 4.4));
    if (inYard) vessel.setLower(0, 0);
    else {
      const busy =
        near[SCENE.about] + near[SCENE.apps] + near[SCENE.stack] + near[SCENE.open] + near[SCENE.start];
      const big = narrow ? clamp(busy * 1.3) : 0;
      const small = clamp((near[SCENE.tools] + near[SCENE.start]) * 1.2);
      vessel.setLower(smooth(big) * (1 - aside), smooth(Math.max(big, small)) * (1 - aside));
    }
    // the porthole is open in About only, and shuts as soon as the visitor sails on
    const moored = Math.abs(page - SCENE.about) < 0.3 && Math.abs(place - SCENE.about) < 0.5;
    coverNow = damp(coverNow, moored ? cover : 0, 3, dt);
    vessel.cover.rotation.y = -coverNow * 2.25;
  };

  const moveCargo = (t: number, dt: number, beside: number) => {
    // Apps: the crates open. Stack: they make room, and the hull is cut open for as long as the ship lies there.
    const lies = Math.abs(place - SCENE.stack) < 0.22 && Math.abs(page - SCENE.stack) < 0.3;
    hatch = dt ? clamp(hatch + (lies ? dt / OPENS : -dt / CLOSES)) : Number(lies);
    const cutaway = smooth(hatch);
    const front = lerp(11, 0, smooth(clamp(cutaway * 1.15)));
    const cut = cutaway > 0.02;
    hold.group.visible = cut;
    hold.wall.position.z = front;
    hold.wall.visible = front < 10.5;
    seaU.cut.value = cut ? front : 999;
    if (cut) hold.step(t, dt, hover?.room ?? -1, back(span(hatch, 0.5, 1)));
    vessel.setOpen(cutaway > 0.5);
    // no bow wave over the open hull
    seaU.way.value *= 1 - smooth(clamp(cutaway * 4));
    const open = Math.abs(page - SCENE.apps) < 0.3 && near[SCENE.apps] > 0.6;
    cargo.step(t, dt, open, rig.shot(SCENE.apps).turn + 0.06, cutaway);

    if (giveaway.group.visible) giveaway.step(t, dt, beside);

    const flagShare = smooth(span(near[SCENE.tools], 0.55, 0.99));
    flags.group.visible = flagShare > 0.01;
    if (flags.group.visible) {
      flags.group.position.y = (1 - back(clamp(flagShare * 1.05))) * 3.4;
      flags.step(t, dt, tool, hover?.tool ?? -1, night);
    }

    const startShare = smooth(span(near[SCENE.start], 0.3, 1));
    own.group.visible = startShare > 0.01;
    if (own.group.visible) {
      const loaded = own.step(t, dt);
      const above = 1 - back(clamp(startShare));
      own.group.position.set(0.95, 3.9 + above * 5 - loaded * 0.62, 1.5);
      ship.position.y -= loaded * 0.05;
    }
    ship.updateMatrix();
    return front;
  };

  const lightLamps = () => {
    const inYard = near[SCENE.build] > 0.02;
    ship.updateMatrixWorld();
    vessel.lamps.forEach(({ bulb, light, at }) => {
      bulb.material.emissiveIntensity = night * 3;
      light.intensity = bulb.visible || !inYard ? night * 1.5 : 0;
      light.position.copy(at).applyMatrix4(ship.matrixWorld);
    });
    hold.lamp.intensity = hold.group.visible ? 0.9 * hold.glow : 0;
    hold.lamp.position.copy(hold.lampAt).applyMatrix4(ship.matrixWorld);
  };

  const hang = (tag: HTMLElement, index: number, at: THREE.Vector3, shown: boolean, mayLeave: boolean) => {
    if (shown) at.project(camera);
    const visible = shown && !(mayLeave && Math.abs(at.x) > 1.02);
    tag.style.visibility = visible ? "visible" : "hidden";
    if (!visible) return;
    const margin = tag.offsetWidth / 2 + 6;
    const x = clamp(((at.x + 1) / 2) * width, margin, width - margin);
    const y = ((1 - at.y) / 2) * height + scroller.scrollTop - sections[index].offsetTop;
    tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
  };

  const hangTags = () => {
    const opened = hatch > 0.8 && Math.abs(place - SCENE.stack) < 0.09;
    roomTags.forEach((tag, k) => {
      const [x, y] = PLACES[k].tag;
      spot.set(x, y, ON_DECK).applyMatrix4(ship.matrixWorld);
      hang(tag, SCENE.stack, spot, opened, true);
    });
    const atWork = Math.abs(place - SCENE.work) < 0.09 && jump < 0;
    portTags.forEach((tag, k) => {
      spot.copy(map.labels[k]).add(map.group.position);
      spot.y += map.here(k) * (narrow ? 1.5 : 0.85);
      hang(tag, SCENE.work, spot, atWork, false);
    });
  };

  const frame = (t: number, dt: number) => {
    pointer.step(dt);
    seaU.t.value = t;
    readRoute(dt);
    washOver(Math.min(Math.floor(place), SCENE.work), place % 1, t, dt);
    // the wave may have taken the ship elsewhere
    const i = Math.min(Math.floor(place), SCENE.work);
    const f = place - i;
    const inMap = Math.abs(place - SCENE.work) < 0.5;
    map.group.visible = inMap;
    world.visible = !inMap;

    seaU.run.value = trip.run;
    paint(i, f, inMap, dt);
    const { course, beside } = passBy(t, inMap);
    // the camera steps back to show the whole ship, and comes closer again before the ship arrives
    const aside = smooth(span(f, 0, 0.36)) * (1 - smooth(span(f, 0.6, 1)));
    floatShip(t, dt, inMap, course, aside);
    const front = moveCargo(t, dt, beside);
    spray.group.visible = seaU.way.value > 0.03;
    lightLamps();

    const { x, y, yaw, pitch } = pointer.state;
    const floor = inMap ? map.group.position.y : hold.group.visible && front < 9 ? -9 : 0.5;
    const hull = inMap ? null : ship.matrix;
    rig.move(i, f, smooth(f), yaw + x * 0.1, pitch * 0.5 + y * 0.018, aside * 0.94, trip.surge, hull, floor);
    sky.position.copy(camera.position);
    clouds.position.copy(camera.position);

    if (inMap) {
      key.target.position.set(1.5, map.group.position.y, 0);
      key.position.set(-4.5, map.group.position.y + 11, 3);
      map.step(t, dt);
    } else {
      key.target.position.set(0, 0, 0);
      key.position.copy(keyPlace);
    }
    clip.normal.set(0, 0, -1);
    clip.constant = hold.group.visible ? front : 99;
    if (hold.group.visible) clip.applyMatrix4(ship.matrixWorld);

    hangTags();
    const hovered = pointer.state.hovering && !pointer.state.down ? pick() : null;
    scroller.classList.toggle("hit", hovered !== null);
    if (hovered?.tool !== undefined && hovered.tool !== hover?.tool) emit("tool", hovered.tool);
    hover = hovered;
  };

  /* ---------- size, speed and the loop ---------- */
  /** Phones draw every pixel of their screen. Larger screens draw at most twice the size of the page. */
  const sharpness = () => Math.min(devicePixelRatio, host.clientWidth * host.clientHeight < 420_000 ? 3 : 2);
  const measure = () => {
    renderer.getDrawingBufferSize(skyU.res.value);
    spray.resolution.value.copy(skyU.res.value);
  };
  let share = 1;
  const quality = makeQuality(
    (scale) => {
      share = scale;
      renderer.setPixelRatio(sharpness() * share);
      measure();
    },
    () => options.onFail(),
  );
  const resize = () => {
    if (!host.clientWidth || !host.clientHeight) return;
    width = host.clientWidth;
    height = host.clientHeight;
    narrow = narrowQuery.matches;
    renderer.setPixelRatio(sharpness() * share);
    renderer.setSize(width, height, false);
    measure();
    rig.resize(width, height, narrow);
    trip.stretch = stretchOf(width / height, narrow);
    map.mini.scale.setScalar(narrow ? 0.44 : 0.23);
    own.rope.visible = !narrow;
  };

  let frames = 0;
  /** When the scene came on screen, or 0 while it is not there. */
  let started = 0;
  let last = 0;
  let request = 0;
  let lost = false;
  const draw = (now: number, dt: number) => {
    frame(now / 1000, dt);
    renderer.shadowMap.needsUpdate = frames % quality.shadowFrames === 0;
    renderer.render(scene, camera);
    frames++;
  };
  const loop = (now: number) => {
    request = requestAnimationFrame(loop);
    // 60 frames a second are plenty, also on faster screens
    if (now - last < 10) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (document.hidden || lost) return;
    // before the drawing, because a new resolution clears the canvas
    if (started && now - started > 2500) quality.tick(now);
    if (lost) return;
    draw(now, dt);
    if (!started && frames > 1) {
      started = now;
      emit("live", true);
    }
  };
  // draws at once, so that the canvas never shows empty while the window is resized
  const watcher = new ResizeObserver(() => {
    if (host.clientWidth === width && host.clientHeight === height) return;
    resize();
    if (frames && !lost) draw(last, 0);
  });

  /* ---------- the browser may take the graphics away, for example from a tab in the background ---------- */
  let giveUp = 0;
  canvas.addEventListener("webglcontextlost", () => {
    if (lost) return; // let go by dispose
    lost = true;
    emit("live", false);
    giveUp = window.setTimeout(options.onFail, 6000);
  });
  canvas.addEventListener("webglcontextrestored", () => {
    clearTimeout(giveUp);
    reflect();
    lost = false;
    frames = 0;
    started = 0;
  });

  const dispose = () => {
    lost = true;
    cancelAnimationFrame(request);
    clearTimeout(giveUp);
    watcher.disconnect();
    pointer.dispose();
    swell.dispose();
    scroller.classList.remove("hit");
    [...roomTags, ...portTags].forEach((tag) => tag.removeAttribute("style"));
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    mist.remove();
  };

  /* ---------- compile everything before the first frame, then start ---------- */
  resize();
  host.append(canvas, mist);
  try {
    height = host.clientHeight;
    frame(performance.now() / 1000, 0);
    await renderer.compileAsync(scene, camera);
    await breathe(signal);
  } catch (error) {
    dispose();
    throw error;
  }
  watcher.observe(host);
  request = requestAnimationFrame(loop);

  return {
    /** Listens to the scene. Returns a function that stops listening. */
    on<K extends keyof Events>(type: K, listener: (...args: Events[K]) => void) {
      listeners[type].add(listener);
      return () => void listeners[type].delete(listener);
    },
    go,
    setHour(now: number) {
      hour = now;
    },
    setApp: pickApp,
    /** Writes a price on the sail of the canoe. */
    setPrice: giveaway.setPrice,
    setPackage(index: number) {
      pack = index;
      giveaway.setPackage(index);
    },
    setTool(index: number) {
      tool = index;
    },
    /** Lights rooms of the open hull, in the order of ROOMS. */
    setRooms: hold.light,
    sail(to: number) {
      port = to;
      map.sail(to);
    },
    /** Builds up to the end of a step, or repeats the step that is there. */
    buildTo(step: number) {
      building = true;
      if (step + 1 < built) built = Math.min(built, step + 1.001);
      else if (step + 1 === target) built = step;
      target = step + 1;
    },
    setOrder(name: string, needs: string[], when: string, swing: number) {
      own.draw(name, needs, when);
      if (swing) own.bump(swing);
    },
    /** Lowers the visitor's crate on board. */
    loadOrder: own.load,
    dispose,
  };
}
