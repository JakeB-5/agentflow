import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { executeWorkflow } from "@/lib/execute-workflow";

const executeSchema = z.object({
  input: z.record(z.any()),
});

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const body = await request.json();
    const parsed = executeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const workflow = await prisma.workflow.findUnique({
      where: { id },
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
    console.error("POST /api/workflows/[id]/execute error:", error);
    return NextResponse.json({ error: "Failed to execute workflow" }, { status: 500 });
  }
}
