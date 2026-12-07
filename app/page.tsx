import SplitApp from "@/components/SplitApp";
import { getDeploymentInfo } from "@/lib/deployment";

// The home page. It shows the app and, at the bottom, which
// environment you are looking at (local, docker, preview, production).
export default function Home() {
  const { environment, branch, commit } = getDeploymentInfo();

  return (
    <main className="page">
      <header className="header">
        <h1>Split It V2</h1>
        <p className="lead">Who had what? Work out what everyone owes in seconds.</p>
      </header>

      <SplitApp />

      <footer className="footer">
        <span className={`badge badge-${environment}`}>{environment}</span>
        <span>branch: {branch}</span>
        <span>commit: {commit}</span>
        <a href="/api/health">health check</a>
      </footer>
    </main>
  );
}
