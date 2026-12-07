// Works out where the app is running, so you can see the difference
// between your laptop, Docker, a Vercel preview and Vercel production.
//
// Vercel sets the NEXT_PUBLIC_VERCEL_* variables automatically.
// The Dockerfile sets NEXT_PUBLIC_APP_ENV=docker.
// On your laptop none of them are set, so it falls back to "local".

export function getDeploymentInfo() {
  const environment =
    process.env.NEXT_PUBLIC_VERCEL_ENV ?? // "preview" or "production" on Vercel
    process.env.NEXT_PUBLIC_APP_ENV ?? // "docker" inside the container
    "local";

  return {
    environment,
    branch: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF ?? "n/a",
    commit: (process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ?? "n/a").slice(0, 7),
  };
}
