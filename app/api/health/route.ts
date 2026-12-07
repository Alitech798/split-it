import { getDeploymentInfo } from "@/lib/deployment";

// A tiny API endpoint. Visiting /api/health returns JSON.
// It is the quickest way to test that a deployment is alive.
export function GET() {
  return Response.json({ status: "ok", ...getDeploymentInfo() });
}
