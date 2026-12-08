import { z } from "zod";
import { imageBucket } from "@/features/media/image-path";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const mediaParams = z.object({
  kind: z.enum(["avatars", "covers"]),
  id: z.uuid(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ kind: string; id: string }> },
) {
  const target = mediaParams.safeParse(await params);
  const unavailable = () =>
    new Response(null, {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  const supabase = await createServerSupabaseClient({ readOnly: true });
  if (!target.success || !supabase) return unavailable();
  const { kind, id } = target.data;
  const { data, error } = await supabase.storage
    .from(imageBucket)
    .download(`${kind}/${id}.webp`);
  if (error || !data) return unavailable();
  return new Response(data, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
