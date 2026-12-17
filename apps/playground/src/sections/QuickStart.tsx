import { useState } from "react";
import { toast } from "toastloom";
import { highlight } from "../components/Code";
import { CopyButton } from "../components/CopyButton";

const MANAGERS = {
  npm: "npm install toastloom",
  pnpm: "pnpm add toastloom",
  yarn: "yarn add toastloom",
  bun: "bun add toastloom",
} as const;

type Manager = keyof typeof MANAGERS;

const CODE = `import { Toaster, toast } from "toastloom";
import "toastloom/styles.css";

export default function App() {
  return (
    <>
      <Toaster />
      <button
        onClick={() => toast.success("Saved")}
      >
        Save
      </button>
    </>
  );
}`;

export function QuickStart() {
  const [manager, setManager] = useState<Manager>("npm");
  const command = MANAGERS[manager];

  return (
    <section className="section" id="start" aria-labelledby="start-title">
      <header className="section-head">
        <h2 id="start-title">Three steps, about a minute</h2>
        <p>Add the Toaster once. Call toast() from anywhere: handlers, hooks, plain modules.</p>
      </header>
      <div className="start">
        <ol className="steps">
          <li className="step">
            <h3>Install the package</h3>
            <p>React 18.2 or newer. Nothing else comes with it.</p>
            <div className="step-body">
              <fieldset className="segmented pm-tabs" aria-label="Package manager">
                {(Object.keys(MANAGERS) as Manager[]).map((m) => (
                  <button key={m} type="button" aria-pressed={manager === m} onClick={() => setManager(m)}>
                    {m}
                  </button>
                ))}
              </fieldset>
              <div className="command">
                <code>{command}</code>
                <CopyButton text={command} />
              </div>
            </div>
          </li>
          <li className="step">
            <h3>Add the Toaster</h3>
            <p>Once, near the root of your app, with the stylesheet next to it.</p>
          </li>
          <li className="step">
            <h3>Call toast()</h3>
            <p>From any handler, hook or module. This button runs the code on the right.</p>
            <div className="step-body">
              <button
                type="button"
                className="btn btn-primary btn-nav"
                onClick={() => toast.success("Saved", { description: "That's the whole setup." })}
              >
                Save
              </button>
            </div>
          </li>
        </ol>

        <div className="code">
          <div className="code-bar">
            <span>App.tsx</span>
            <CopyButton text={CODE} />
          </div>
          <pre>
            <code>{highlight(CODE)}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
