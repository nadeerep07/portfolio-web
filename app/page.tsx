import { Crossing } from "@/components/crossing/crossing";

/**
 * Without JavaScript the page reads from top to bottom: every text is open, and the controls that
 * need a script are gone. Beside the text, each section keeps its still picture.
 */
const WITHOUT_SCRIPT = `<style>
main { scroll-snap-type: none }
header { justify-content: space-between; background: linear-gradient(var(--mist) 72%, transparent) }
.route { background: rgb(var(--deep) / 0.94) }
[hidden], .fold { display: block !important }
.fold > * { visibility: visible }
.steps li, .packs li { opacity: 1 !important }
.boat, .bank, .tags, .price, .install span, .picker, .names, #stack .chips, #tools h2 + p,
form > :not(.row), section:not(#home) .view, footer::before { display: none !important }
section:not(#home) { display: block; padding-top: 100px; background: var(--mist); clip-path: none }
section:not(#home)::before { display: none }
article + article, .rooms div + div, .tool div + div, .packs, .jobs, .certificates, footer { margin-top: 26px }
.links { display: flex !important }
.links::before { content: attr(data-app); width: 100%; font-weight: 700 }
.rooms, footer { width: auto; color: inherit }
.rooms h3 { position: static; clip-path: none }
@media (min-width: 761px) and (min-aspect-ratio: 9/10) {
  section:not(#home)::before {
    display: block; position: sticky; top: 0; width: 50vw; height: 100vh;
    margin: -100px calc(-1 * var(--pad)) -100vh auto; background-image: var(--wide-day);
    mask-image: linear-gradient(to right, transparent, #000 24%);
  }
}
</style>`;

export default function Page() {
  return (
    <>
      <noscript dangerouslySetInnerHTML={{ __html: WITHOUT_SCRIPT }} />
      <Crossing />
    </>
  );
}
