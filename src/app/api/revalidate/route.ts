import { revalidatePath, revalidateTag } from "next/cache";
import { DUTY_TAG } from "@/services/pharmacyService";

/**
 * Purges every page and the cached API responses. Vercel Cron calls it when the roster
 * changes (see vercel.json); time-based revalidation alone hands the first visitor after a
 * quiet spell a copy that can be most of a day old.
 *
 * With CRON_SECRET set, Vercel sends it as a bearer token and nothing else gets in. Without
 * it only Vercel Cron's user agent is accepted; a forged call costs one re-render per page.
 */
export async function GET(request: Request) {
    const secret = process.env.CRON_SECRET;
    const allowed = secret
        ? request.headers.get("authorization") === `Bearer ${secret}`
        : (request.headers.get("user-agent") ?? "").includes("vercel-cron");
    if (!allowed) return Response.json({ error: "unauthorized" }, { status: 401 });

    revalidateTag(DUTY_TAG, { expire: 0 });
    revalidatePath("/", "layout");
    return Response.json({ revalidated: true, at: new Date().toISOString() });
}
