/**
 * The sky follows the visitor's own clock. The sun rises in the morning, stands high at noon and sets in
 * the evening, and at night the moon takes the same way. To see another hour, add it to the address:
 * ?hour=17.5 is half past five in the evening.
 */
export const SKIES = ["sunrise", "day", "sunset", "night"] as const;
export type Sky = (typeof SKIES)[number];

/** When each sky begins, in hours. */
const BEGINS: Record<Sky, number> = { sunrise: 6, day: 9, sunset: 16, night: 18.5 };

export function hourNow() {
  const asked = parseFloat(new URLSearchParams(location.search).get("hour") ?? "");
  if (asked >= 0 && asked < 24) return asked;
  const now = new Date();
  return now.getHours() + now.getMinutes() / 60;
}

export function skyAt(hour: number): Sky {
  if (hour < BEGINS.sunrise || hour >= BEGINS.night) return "night";
  if (hour < BEGINS.day) return "sunrise";
  return hour < BEGINS.sunset ? "day" : "sunset";
}

/** How far the sun has come, or the moon at night: 0 as it rises, 1 as it sets. */
export function journeyAt(hour: number) {
  const { sunrise, night } = BEGINS;
  if (skyAt(hour) !== "night") return (hour - sunrise) / (night - sunrise);
  return ((hour - night + 24) % 24) / (24 - night + sunrise);
}

/** Runs in the head of the page, so that the right sky is there before the first drawing. */
export const SKY_SCRIPT = `(()=>{const a=parseFloat(new URLSearchParams(location.search).get("hour")),n=new Date,h=a>=0&&a<24?a:n.getHours()+n.getMinutes()/60;document.documentElement.dataset.sky=h<${BEGINS.sunrise}||h>=${BEGINS.night}?"night":h<${BEGINS.day}?"sunrise":h<${BEGINS.sunset}?"day":"sunset"})()`;
