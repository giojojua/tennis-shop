import { cookies } from "next/headers";
import { SIGNED_IN, currentUser } from "@/lib/session";

/** Who's signed in, for the header's account menu: `{ name, email }`, or 401 (which also clears the menu's cookie). */
export async function GET() {
  const user = await currentUser().catch(() => null);
  if (!user) {
    (await cookies()).delete(SIGNED_IN);
    return Response.json({ error: "signed out" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  return Response.json({ name: user.name, email: user.email }, { headers: { "Cache-Control": "private, no-store" } });
}
