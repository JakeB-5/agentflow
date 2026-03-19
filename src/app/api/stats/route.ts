import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const [totalAgents, activeWorkflows, totalExecutions, completedExecutions, recentExecutions] = await Promise.all([
      prisma.agent.count(),
      prisma.workflow.count({ where: { status: "active" } }),
      prisma.execution.count(),
      prisma.execution.count({ where: { status: "completed" } }),
      prisma.execution.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          workflow: { select: { id: true, name: true } },
        },
      }),
    ]);

    const successRate =
      totalExecutions > 0 ? Math.round((completedExecutions / totalExecutions) * 100) : 0;

    return NextResponse.json({
      totalAgents,
      activeWorkflows,
      totalExecutions,
      successRate,
      recentExecutions,
    });
  } catch (error) {
    console.error("GET /api/stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
