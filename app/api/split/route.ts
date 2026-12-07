import { calculateSplit, validateSplit, type SplitRequest } from "@/lib/split";

// The backend. The page sends the bill here (POST /api/split)
// and gets back what everyone owes, as JSON.
export async function POST(request: Request) {
  let body: SplitRequest;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "That wasn't valid JSON." }, { status: 400 });
  }

  const error = validateSplit(body);
  if (error) {
    return Response.json({ error }, { status: 400 });
  }

  return Response.json(calculateSplit(body));
}
