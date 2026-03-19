import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const execution = await prisma.execution.findUnique({
      where: { id },
      include: {
        workflow: {
          include: {
            workflowNodes: {
              include: { agent: true },
              orderBy: { position: "asc" },
            },
          },
        },
      },
    });

    if (!execution) {
      return NextResponse.json({ error: "Execution not found" }, { status: 404 });
    }

    return NextResponse.json({
      ...execution,
      logs: JSON.parse(execution.logs),
      output: JSON.parse(execution.output),
      input: JSON.parse(execution.input),
    });
  } catch (error) {
    console.error("GET /api/executions/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch execution" }, { status: 500 });
  }
}
