import { useEffect, useState } from "react";
import { Toaster } from "toastloom";
import { GithubIcon } from "./icons/GithubIcon.jsx";
import { MoonIcon, SunIcon } from "./icons/Icons.jsx";
import { Cta } from "./sections/Cta";
import { Facts } from "./sections/Facts";
import { Hero } from "./sections/Hero";
import { Playground } from "./sections/Playground";
import { QuickStart } from "./sections/QuickStart";
import { NPM_URL, REPO_URL } from "./site";

type SiteTheme = "light" | "dark";

const initialTheme = (): SiteTheme => {
  const saved = localStorage.getItem("toastloom-site-theme");
  return saved === "light" ? "light" : "dark";
};

export function App() {
  const [theme, setTheme] = useState<SiteTheme>(initialTheme);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("toastloom-site-theme", theme);
  }, [theme]);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <nav className="nav" aria-label="Site" data-scrolled={scrolled || undefined}>
        <a className="wordmark" href="#top">
          <span className="wordmark-mark" aria-hidden="true" />
          Toastloom
        </a>
        <div className="nav-links">
          <a href="#playground">Playground</a>
          <a href="#features">Features</a>
          <a href="#start">Install</a>
        </div>
        <div className="nav-tools">
          <button
            type="button"
            className="icon-btn"
            aria-label={theme === "dark" ? "Use light theme" : "Use dark theme"}
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          >
            {theme === "dark" ? <SunIcon size={20} /> : <MoonIcon size={20} />}
          </button>
          <a className="icon-btn" href={REPO_URL} aria-label="Toastloom on GitHub">
            <GithubIcon size={18} />
          </a>
          <a className="btn btn-primary btn-nav" href="#start">
            Install
          </a>
        </div>
      </nav>

      <main id="main">
        <div id="top" />
        <Hero theme={theme} />
        <Playground />
        <Facts />
        <QuickStart />
        <Cta />
      </main>

      {/* Page-level toasts, such as the quick start's Save button. Alt+T belongs to the playground. */}
      <Toaster theme={theme} closeButton hotkey={[]} />

      <footer className="footer">
        <p>
          Toastloom is MIT licensed. Set in <a href="https://allo.joshpuckett.me">Allo</a>.
        </p>
        <p className="footer-links">
          <a href={REPO_URL}>GitHub</a>
          <a href={NPM_URL}>npm</a>
          <a href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}>Contributing</a>
        </p>
      </footer>
    </>
  );
}
