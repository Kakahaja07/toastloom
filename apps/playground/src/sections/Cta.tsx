import { CopyButton } from "../components/CopyButton";
import { GithubIcon } from "../icons/GithubIcon.jsx";
import { INSTALL, REPO_URL } from "../site";

export function Cta() {
  return (
    <section className="section" aria-labelledby="cta-title">
      <div className="cta">
        <h2 id="cta-title">Give your app better toasts</h2>
        <p>One install, one component, and toast() from anywhere. Free and MIT licensed.</p>
        <div className="hero-actions">
          <CopyButton text={INSTALL} label={INSTALL} className="btn btn-primary install" />
          <a className="btn btn-dark" href={REPO_URL}>
            <GithubIcon size={18} />
            Star on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
