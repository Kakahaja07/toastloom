import { CodeIcon, ColorfilterIcon, FlashCircleIcon, LayerIcon, SoundIcon, TimerPauseIcon } from "../icons/Icons.jsx";

const FEATURES = [
  {
    icon: <LayerIcon size={20} />,
    title: "Every case in one call",
    text: "Promise, undo, progress and custom toasts. They stack, queue and update in place by id.",
  },
  {
    icon: <FlashCircleIcon size={20} />,
    title: "6.6 KB, zero dependencies",
    text: "Gzipped. CI fails the build if it grows past 10 KB. React is the only peer.",
  },
  {
    icon: <SoundIcon size={20} />,
    title: "Accessible by default",
    text: "Screen readers hear every toast. Alt+T jumps to the newest one, Esc closes it.",
  },
  {
    icon: <TimerPauseIcon size={20} />,
    title: "Feels right in the hand",
    text: "Pauses on hover, focus and hidden tabs. A quick flick toward the edge dismisses.",
  },
  {
    icon: <ColorfilterIcon size={20} />,
    title: "Yours to style",
    text: "Light, dark and rich colors built in. Every size and color is a CSS variable.",
  },
  {
    icon: <CodeIcon size={20} />,
    title: "Fits your stack",
    text: "React 18 and 19, Next.js and SSR. Or use the headless hook with your own markup.",
  },
];

export function Facts() {
  return (
    <section className="section" id="features" aria-labelledby="features-title">
      <header className="section-head">
        <h2 id="features-title">Small on the wire, careful in the details</h2>
      </header>
      <div className="features">
        {FEATURES.map((f) => (
          <article key={f.title} className="feature">
            <span className="feature-icon" aria-hidden="true">
              {f.icon}
            </span>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
