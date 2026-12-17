import { type CSSProperties, useEffect, useRef, useState } from "react";
import { type ToasterProps, type ToastOptions, type ToastPosition, toast } from "toastloom";
import { highlight } from "../components/Code";
import { CopyButton } from "../components/CopyButton";
import { Stage } from "../components/Stage";
import { useInView } from "../components/useInView";
import { clearToaster, wait } from "../site";

const PG = "playground";

type Theme = NonNullable<ToasterProps["theme"]>;

interface Config {
  position: ToastPosition;
  theme: Theme;
  duration: number;
  visibleToasts: number;
  closeButton: boolean;
  richColors: boolean;
  expand: boolean;
  description: boolean;
  countdown: boolean;
}

/** What <Toaster /> does with no props. The generated code lists only what differs. */
const LIBRARY_DEFAULTS = {
  position: "bottom-right",
  theme: "light",
  duration: 4000,
  visibleToasts: 3,
} as const;

const DEFAULTS: Config = {
  ...LIBRARY_DEFAULTS,
  closeButton: true,
  richColors: false,
  expand: false,
  description: true,
  countdown: false,
};

const POSITIONS: ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

interface Demo {
  label: string;
  /** Dot color in the picker. */
  tone: string;
  run: (o: ToastOptions, c: Config) => void;
  code: (c: Config) => string;
}

const desc = (c: Config, text: string) => (c.description ? `, {\n  description: "${text}",\n}` : "");

const DEMOS: Demo[] = [
  {
    label: "Default",
    tone: "neutral",
    run: (o, c) => toast("Event created", { ...o, description: c.description ? "Mon, Dec 22 at 10:00 AM" : undefined }),
    code: (c) => `toast("Event created"${desc(c, "Mon, Dec 22 at 10:00 AM")});`,
  },
  {
    label: "Success",
    tone: "success",
    run: (o, c) =>
      toast.success("Changes saved", {
        ...o,
        description: c.description ? "Your changes have been saved successfully." : undefined,
      }),
    code: (c) => `toast.success("Changes saved"${desc(c, "Your changes have been saved successfully.")});`,
  },
  {
    label: "Error",
    tone: "error",
    run: (o, c) =>
      toast.error("Upload failed", {
        ...o,
        description: c.description ? "Please check your connection and try again." : undefined,
        action: { label: "Retry", onClick: () => toast.success("Upload restarted", { toasterId: PG }) },
      }),
    code: (c) =>
      `toast.error("Upload failed", {${c.description ? '\n  description: "Please check your connection and try again.",' : ""}
  action: { label: "Retry", onClick: () => retryUpload() },
});`,
  },
  {
    label: "Warning",
    tone: "warning",
    run: (o, c) =>
      toast.warning("Storage almost full", {
        ...o,
        description: c.description ? "1.2 GB of 50 GB left on your plan." : undefined,
      }),
    code: (c) => `toast.warning("Storage almost full"${desc(c, "1.2 GB of 50 GB left on your plan.")});`,
  },
  {
    label: "Info",
    tone: "info",
    run: (o, c) =>
      toast.info("New update available", {
        ...o,
        description: c.description ? "Version 2.4 is ready to install." : undefined,
      }),
    code: (c) => `toast.info("New update available"${desc(c, "Version 2.4 is ready to install.")});`,
  },
  {
    label: "Promise",
    tone: "neutral",
    run: (o) => {
      toast.promise(
        wait(1800).then(() => ({ name: "q3-report.pdf" })),
        {
          ...o,
          loading: "Uploading q3-report.pdf",
          success: (file) => `${file.name} uploaded`,
          error: "Upload failed",
        },
      );
    },
    code: () => `toast.promise(uploadFile(file), {
  loading: "Uploading q3-report.pdf",
  success: (file) => \`\${file.name} uploaded\`,
  error: "Upload failed",
});`,
  },
  {
    label: "Undo",
    tone: "neutral",
    run: (o) =>
      toast("File deleted", {
        ...o,
        description: "invoice-0042.pdf was moved to the trash.",
        duration: 6000,
        countdown: true,
        action: { label: "Undo", onClick: () => toast.success("invoice-0042.pdf restored", { toasterId: PG }) },
      }),
    code: () => `toast("File deleted", {
  description: "invoice-0042.pdf was moved to the trash.",
  duration: 6000,
  countdown: true,
  action: { label: "Undo", onClick: () => restoreFile() },
  onAutoClose: () => deleteForGood(),
});`,
  },
  {
    label: "Progress",
    tone: "neutral",
    run: (o) => {
      const id = toast.progress("Uploading video", { ...o, progress: 0, description: "0 of 84 MB" });
      let percent = 0;
      const timer = setInterval(() => {
        percent = Math.min(100, percent + 7 + Math.round(Math.random() * 9));
        if (percent < 100) {
          toast.update(id, { progress: percent, description: `${Math.round(0.84 * percent)} of 84 MB` });
          return;
        }
        clearInterval(timer);
        toast.update(id, {
          type: "success",
          title: "Video uploaded",
          description: "launch-teaser.mp4, 84 MB",
          progress: undefined,
        });
      }, 320);
    },
    code: () => `const id = toast.progress("Uploading video", {
  progress: 0,
  description: "0 of 84 MB",
});

// on each chunk
toast.update(id, { progress: 45, description: "38 of 84 MB" });

// when it's done
toast.update(id, { type: "success", title: "Video uploaded", progress: undefined });`,
  },
  {
    label: "Same id",
    tone: "error",
    run: (o) => toast.error("Network unavailable", { ...o, id: "network", description: "Retrying in 10 seconds." }),
    code: () => `// Press it again: one toast, updated in place.
toast.error("Network unavailable", { id: "network" });`,
  },
  {
    label: "Custom",
    tone: "accent",
    run: (o) =>
      toast.custom(
        (id) => (
          <div className="message">
            <span className="avatar" aria-hidden="true">
              MC
            </span>
            <span className="message-text">
              <strong>Maya Chen</strong>
              <span>Can you review the Q3 deck before 4pm?</span>
            </span>
            <button type="button" className="tl-button" data-action="" onClick={() => toast.dismiss(id)}>
              Reply
            </button>
          </div>
        ),
        o,
      ),
    code: () => `toast.custom((id) => (
  <Message
    from="Maya Chen"
    text="Can you review the Q3 deck before 4pm?"
    onReply={() => toast.dismiss(id)}
  />
));`,
  },
];

function toasterCode(c: Config) {
  const props: string[] = [];
  if (c.position !== LIBRARY_DEFAULTS.position) props.push(`position="${c.position}"`);
  if (c.theme !== LIBRARY_DEFAULTS.theme) props.push(`theme="${c.theme}"`);
  if (c.duration !== LIBRARY_DEFAULTS.duration) props.push(`duration={${c.duration}}`);
  if (c.visibleToasts !== LIBRARY_DEFAULTS.visibleToasts) props.push(`visibleToasts={${c.visibleToasts}}`);
  if (c.closeButton) props.push("closeButton");
  if (c.richColors) props.push("richColors");
  if (c.expand) props.push("expand");
  if (props.length === 0) return "<Toaster />";
  return props.length > 2 ? `<Toaster\n  ${props.join("\n  ")}\n/>` : `<Toaster ${props.join(" ")} />`;
}

const TOGGLES = [
  ["description", "Description", "A second line under the title"],
  ["closeButton", "Close button", "Shows on hover and focus"],
  ["richColors", "Rich colors", "Tinted by type"],
  ["expand", "Always expanded", "No collapsed stack"],
  ["countdown", "Countdown bar", "Shows time left"],
] as const;

const label = (p: ToastPosition) => p.replace("-", " ");

/** A range input whose filled part follows its value. */
function Slider(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display: string;
  onChange: (n: number) => void;
}) {
  const fill = ((props.value - props.min) / (props.max - props.min)) * 100;
  return (
    <label className="pg-slider">
      <span className="pg-slider-head">
        <span>{props.label}</span>
        <output>{props.display}</output>
      </span>
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={props.value}
        style={{ "--fill": `${fill}%` } as CSSProperties}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
    </label>
  );
}

export function Playground() {
  const [config, setConfig] = useState<Config>(DEFAULTS);
  const [demo, setDemo] = useState<Demo>(DEMOS[1] as Demo);
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const greeted = useRef(false);
  const set = <K extends keyof Config>(key: K, value: Config[K]) => setConfig((c) => ({ ...c, [key]: value }));

  const fire = (d: Demo) => {
    setDemo(d);
    d.run({ toasterId: PG, countdown: config.countdown || undefined }, config);
  };

  // The first time the playground scrolls into view, show something in the frame.
  useEffect(() => {
    if (!inView || greeted.current) return;
    const timer = setTimeout(() => {
      greeted.current = true;
      (DEMOS[1] as Demo).run({ toasterId: PG }, DEFAULTS);
    }, 300);
    return () => clearTimeout(timer);
  }, [inView]);

  const code = `import { Toaster, toast } from "toastloom";
import "toastloom/styles.css";

${toasterCode(config)}

${demo.code(config)}`;

  return (
    <section className="section" id="playground" aria-labelledby="playground-title">
      <header className="section-head">
        <h2 id="playground-title">Playground</h2>
        <p>Change the Toaster on the left, fire toasts into the frame, copy the code underneath.</p>
      </header>
      <div className="pg" ref={ref}>
        <div className="pg-panel">
          <div className="pg-group">
            <h3>Fire a toast</h3>
            <div className="pg-demos">
              {DEMOS.map((d) => (
                <button
                  key={d.label}
                  type="button"
                  className="pg-demo"
                  data-tone={d.tone}
                  aria-pressed={d === demo}
                  onClick={() => fire(d)}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pg-group">
            <div className="pg-group-head">
              <h3>Position</h3>
              <code>{config.position}</code>
            </div>
            <fieldset className="pg-screen" aria-label="Position">
              {POSITIONS.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={config.position === p}
                  aria-label={label(p)}
                  title={label(p)}
                  className="pg-slot"
                  data-pos={p}
                  onClick={() => {
                    set("position", p);
                    toast(`Toasts now appear ${label(p)}`, { toasterId: PG });
                  }}
                />
              ))}
            </fieldset>
          </div>

          <div className="pg-group pg-inline">
            <h3>Theme</h3>
            <fieldset className="segmented" aria-label="Toaster theme">
              {(["light", "dark", "system"] as Theme[]).map((t) => (
                <button key={t} type="button" aria-pressed={config.theme === t} onClick={() => set("theme", t)}>
                  {t[0]?.toUpperCase() + t.slice(1)}
                </button>
              ))}
            </fieldset>
          </div>

          <div className="pg-group">
            <Slider
              label="Duration"
              display={`${(config.duration / 1000).toFixed(1)} s`}
              min={1000}
              max={10000}
              step={500}
              value={config.duration}
              onChange={(n) => set("duration", n)}
            />
            <Slider
              label="Visible at once"
              display={String(config.visibleToasts)}
              min={1}
              max={6}
              value={config.visibleToasts}
              onChange={(n) => set("visibleToasts", n)}
            />
          </div>

          <div className="pg-switches">
            {TOGGLES.map(([key, name, hint]) => (
              <label key={key} className="pg-switch">
                <span>
                  {name}
                  <small>{hint}</small>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  aria-checked={config[key]}
                  checked={config[key]}
                  onChange={(e) => set(key, e.target.checked)}
                />
              </label>
            ))}
          </div>
        </div>

        <div className="pg-main">
          <div className="pg-window">
            <div className="pg-window-bar">
              <span className="pg-window-title">
                <span className="pg-live" aria-hidden="true" />
                Live preview
              </span>
              <button type="button" className="copy" onClick={() => clearToaster(PG)}>
                Clear
              </button>
            </div>
            <Stage
              id={PG}
              label="Playground"
              className="pg-stage"
              width="min(356px, calc(100% - 32px))"
              theme={config.theme}
              position={config.position}
              duration={config.duration}
              visibleToasts={config.visibleToasts}
              closeButton={config.closeButton}
              richColors={config.richColors}
              expand={config.expand}
              hotkey={["altKey", "KeyT"]}
            />
            <p className="pg-hint">
              Hover the stack to spread it out. Swipe a toast toward the edge to close it. <kbd>Alt</kbd>+<kbd>T</kbd>{" "}
              jumps to the newest toast, <kbd>Esc</kbd> closes it.
            </p>
          </div>

          <div className="code">
            <div className="code-bar">
              <span>App.tsx</span>
              <CopyButton text={code} />
            </div>
            <pre>
              <code>{highlight(code)}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
