import { readdir } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const FRAME_PATTERN = /^frame_(\d+)\.webp$/;

export async function GET() {
  const framesDir = path.join(process.cwd(), "public", "frames");
  const entries = await readdir(framesDir);

  const count = entries.filter((name) => FRAME_PATTERN.test(name)).length;

  return NextResponse.json({ count });
}
