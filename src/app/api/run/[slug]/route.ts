import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { executeWorkflow } from "@/lib/execute-workflow";

const runSchema = z.object({
  input: z.record(z.any()),
});

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  try {
    const body = await request.json();
    const parsed = runSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const workflow = await prisma.workflow.findUnique({
      where: { apiSlug: slug },
      include: {
        workflowNodes: {
          include: { agent: true },
          orderBy: { position: "asc" },
        },
      },
    });

    if (!workflow) {
      return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    }

    const result = await executeWorkflow(workflow, parsed.data.input);
    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/run/[slug] error:", error);
    return NextResponse.json({ error: "Failed to run workflow" }, { status: 500 });
  }
}
