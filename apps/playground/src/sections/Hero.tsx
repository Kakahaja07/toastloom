import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "toastloom";
import { CopyButton } from "../components/CopyButton";
import { Stage } from "../components/Stage";
import { GithubIcon } from "../icons/GithubIcon.jsx";
import {
  ArrowRightIcon,
  DocumentTextIcon,
  DocumentUploadIcon,
  ShareIcon,
  TrashIcon,
  VideoPlayIcon,
} from "../icons/Icons.jsx";
import { INSTALL, prefersReducedMotion, REPO_URL, wait } from "../site";

const HERO = "hero";

interface FileRow {
  name: string;
  kind: "pdf" | "video";
  size: string;
  edited: string;
  state: "ready" | "uploading" | "deleted";
  progress?: number;
}

const START: FileRow[] = [
  { name: "q3-report.pdf", kind: "pdf", size: "2.4 MB", edited: "Today, 9:41", state: "ready" },
  { name: "invoice-0042.pdf", kind: "pdf", size: "312 KB", edited: "Yesterday", state: "ready" },
  { name: "brand-guidelines.pdf", kind: "pdf", size: "8.1 MB", edited: "Dec 12", state: "ready" },
];

const UPLOAD: FileRow = {
  name: "launch-teaser.mp4",
  kind: "video",
  size: "84 MB",
  edited: "Just now",
  state: "uploading",
  progress: 0,
};

/** A tiny file manager whose every action reports back through a toast. */
function FilesDemo({ theme }: { theme: "light" | "dark" }) {
  const [rows, setRows] = useState<FileRow[]>(START);
  const autoplay = useRef(true);
  const busy = useRef(false);

  const patch = useCallback(
    (name: string, change: Partial<FileRow>) =>
      setRows((list) => list.map((r) => (r.name === name ? { ...r, ...change } : r))),
    [],
  );

  const upload = useCallback(
    async (isAlive: () => boolean = () => true) => {
      if (busy.current) return;
      busy.current = true;
      setRows((list) => [UPLOAD, ...list.filter((r) => r.name !== UPLOAD.name)]);
      const id = toast.progress("Uploading launch-teaser.mp4", {
        toasterId: HERO,
        progress: 0,
        description: "0 of 84 MB",
      });
      for (let p = 0; p < 100 && isAlive(); ) {
        await wait(260);
        p = Math.min(100, p + 9 + Math.round(Math.random() * 8));
        patch(UPLOAD.name, { progress: p });
        toast.update(id, { progress: p, description: `${Math.round(0.84 * p)} of 84 MB` });
      }
      busy.current = false;
      if (!isAlive()) return;
      patch(UPLOAD.name, { state: "ready", progress: undefined });
      toast.update(id, {
        type: "success",
        title: "launch-teaser.mp4 uploaded",
        description: "84 MB, shared with Design",
        progress: undefined,
        duration: 3500,
      });
    },
    [patch],
  );

  const remove = useCallback(
    (name: string) => {
      patch(name, { state: "deleted" });
      return toast(`${name} moved to trash`, {
        toasterId: HERO,
        id: `delete-${name}`,
        description: "It stays there for 30 days.",
        duration: 5000,
        countdown: true,
        action: {
          label: "Undo",
          onClick: () => {
            patch(name, { state: "ready" });
            toast.success(`${name} restored`, { toasterId: HERO, duration: 2500 });
          },
        },
      });
    },
    [patch],
  );

  const share = useCallback((name: string) => {
    toast.promise(wait(1400), {
      toasterId: HERO,
      loading: `Creating a link for ${name}`,
      success: { title: "Link copied", description: `Anyone at Acme can view ${name}.` },
      error: "Couldn't create a link",
      duration: 3000,
    });
  }, []);

  // Plays the three flows on a loop until the visitor takes over.
  useEffect(() => {
    if (prefersReducedMotion()) {
      toast.success("q3-report.pdf uploaded", { toasterId: HERO, id: "still", duration: Number.POSITIVE_INFINITY });
      return () => toast.dismiss("still");
    }
    let alive = true;
    const mounted = () => alive;
    const isAlive = () => alive && autoplay.current;
    const run = async () => {
      await wait(700);
      while (isAlive()) {
        await upload(mounted);
        await wait(1600);
        if (!isAlive()) break;
        const id = remove("invoice-0042.pdf");
        await wait(2200);
        if (!isAlive()) break;
        // The demo "presses" Undo, so the row comes back.
        toast.dismiss(id);
        patch("invoice-0042.pdf", { state: "ready" });
        toast.success("invoice-0042.pdf restored", { toasterId: HERO, duration: 2500 });
        await wait(2200);
        if (!isAlive()) break;
        share("q3-report.pdf");
        await wait(4200);
        setRows(START);
        await wait(800);
      }
    };
    run();
    return () => {
      alive = false;
    };
  }, [upload, remove, share, patch]);

  const takeOver = () => {
    autoplay.current = false;
  };

  const visible = rows.filter((r) => r.state !== "deleted");

  const firstReady = (kind: FileRow["kind"]) => visible.find((r) => r.state === "ready" && r.kind === kind)?.name;

  return (
    <div className="demo">
      <fieldset className="demo-tabs" aria-label="Play a flow in the demo">
        <button
          type="button"
          onClick={() => {
            takeOver();
            upload();
          }}
        >
          <DocumentUploadIcon size={16} />
          Upload
        </button>
        <button
          type="button"
          onClick={() => {
            takeOver();
            const name = firstReady("pdf");
            if (name) remove(name);
          }}
        >
          <TrashIcon size={16} />
          Delete
        </button>
        <button
          type="button"
          onClick={() => {
            takeOver();
            share(firstReady("pdf") ?? "q3-report.pdf");
          }}
        >
          <ShareIcon size={16} />
          Share
        </button>
      </fieldset>
      <Stage
        id={HERO}
        label="Files demo"
        theme={theme}
        position="bottom-right"
        duration={4000}
        width="min(328px, calc(100% - 32px))"
        className="files"
      >
        <div className="files-bar">
          <div className="files-path">
            <span>Acme</span>
            <span aria-hidden="true">/</span>
            <strong>Design files</strong>
          </div>
          <span className="files-count">{visible.length} files</span>
        </div>
        <ul className="files-list">
          {visible.map((row) => (
            <li key={row.name} className="file" data-state={row.state}>
              <span className="file-icon" data-kind={row.kind} aria-hidden="true">
                {row.kind === "video" ? <VideoPlayIcon size={18} /> : <DocumentTextIcon size={18} />}
              </span>
              <span className="file-name">
                {row.name}
                <small>{row.state === "uploading" ? `Uploading, ${row.progress ?? 0}%` : row.edited}</small>
              </span>
              <span className="file-size">{row.size}</span>
              <span className="file-actions">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Share ${row.name}`}
                  disabled={row.state !== "ready"}
                  onClick={() => {
                    takeOver();
                    share(row.name);
                  }}
                >
                  <ShareIcon size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Delete ${row.name}`}
                  disabled={row.state !== "ready"}
                  onClick={() => {
                    takeOver();
                    remove(row.name);
                  }}
                >
                  <TrashIcon size={16} />
                </button>
              </span>
            </li>
          ))}
        </ul>
      </Stage>
    </div>
  );
}

export function Hero({ theme }: { theme: "light" | "dark" }) {
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="badge">
          <span>New</span>
          Promise, undo and progress toasts
        </p>
        <h1>
          Toasts your users can <em>act on</em>
        </h1>
        <p className="lede">
          Promise, undo and progress toasts that stack, queue and pause on their own. 6.6 KB, no dependencies, and
          screen readers hear every one.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#playground">
            Try it live
            <ArrowRightIcon size={18} />
          </a>
          <CopyButton text={INSTALL} label={INSTALL} className="btn btn-dark install" />
        </div>
        <p className="hero-note">
          <GithubIcon size={16} />
          <span>
            MIT licensed, <a href={REPO_URL}>source on GitHub</a>. The app on the right is live.
          </span>
        </p>
      </div>
      <FilesDemo theme={theme} />
    </section>
  );
}
