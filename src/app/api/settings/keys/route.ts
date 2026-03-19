import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const createKeySchema = z.object({
  name: z.string().min(1),
  key: z.string().min(1),
  provider: z.string().min(1),
});

function maskKey(key: string): string {
  if (key.length <= 4) return "****";
  return `${"*".repeat(key.length - 4)}${key.slice(-4)}`;
}

export async function GET() {
  try {
    const keys = await prisma.apiKey.findMany({
      orderBy: { createdAt: "desc" },
    });

    const masked = keys.map((k) => ({ ...k, key: maskKey(k.key) }));
    return NextResponse.json(masked);
  } catch (error) {
    console.error("GET /api/settings/keys error:", error);
    return NextResponse.json({ error: "Failed to fetch API keys" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createKeySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { name, key, provider } = parsed.data;

    const apiKey = await prisma.apiKey.create({
      data: { name, key, provider },
    });

    return NextResponse.json({ ...apiKey, key: maskKey(apiKey.key) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/settings/keys error:", error);
    return NextResponse.json({ error: "Failed to create API key" }, { status: 500 });
  }
}
