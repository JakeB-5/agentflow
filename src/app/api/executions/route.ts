import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workflowId = searchParams.get("workflowId");

    const executions = await prisma.execution.findMany({
      where: workflowId ? { workflowId } : undefined,
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        workflow: { select: { id: true, name: true, apiSlug: true } },
      },
    });

    return NextResponse.json(executions);
  } catch (error) {
    console.error("GET /api/executions error:", error);
    return NextResponse.json({ error: "Failed to fetch executions" }, { status: 500 });
  }
}
