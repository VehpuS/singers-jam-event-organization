import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { getMaterial } from "@/lib/songs";
import { downloadUrl, storageConfigured } from "@/lib/storage";

/** Sends a signed-in user to a short-lived download link for an uploaded file. */
export async function GET(_req: Request, ctx: RouteContext<"/api/materials/[materialId]">) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Sign in to download.", { status: 401 });
  const { materialId } = await ctx.params;
  const material = await getMaterial(getDb(), materialId);
  if (!material?.fileKey || !material.fileName) {
    return new NextResponse("Not found.", { status: 404 });
  }
  if (!storageConfigured()) return new NextResponse("Downloads aren't set up.", { status: 503 });
  return NextResponse.redirect(await downloadUrl(material.fileKey, material.fileName), 302);
}
