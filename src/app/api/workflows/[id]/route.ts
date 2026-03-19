import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const updateWorkflowSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  status: z.enum(["draft", "active", "archived"]).optional(),
  nodes: z
    .array(
      z.object({
        agentId: z.string().min(1),
        position: z.number().int().min(0),
        config: z.record(z.any()).optional(),
      })
    )
    .optional(),
});

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const workflow = await prisma.workflow.findUnique({
      where: { id },
      include: {
        workflowNodes: {
          include: { agent: true },
          orderBy: { position: "asc" },
        },
        executions: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!workflow) {
      return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    }

    return NextResponse.json(workflow);
  } catch (error) {
    console.error("GET /api/workflows/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch workflow" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateWorkflowSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { nodes, ...rest } = parsed.data;

    const workflow = await prisma.$transaction(async (tx) => {
      await tx.workflow.update({ where: { id }, data: rest });

      if (nodes !== undefined) {
        await tx.workflowNode.deleteMany({ where: { workflowId: id } });
        if (nodes.length > 0) {
          await tx.workflowNode.createMany({
            data: nodes.map((node) => ({
              workflowId: id,
              agentId: node.agentId,
              position: node.position,
              config: JSON.stringify(node.config ?? {}),
            })),
          });
        }
      }

      return tx.workflow.findUnique({
        where: { id },
        include: {
          workflowNodes: {
            include: { agent: true },
            orderBy: { position: "asc" },
          },
        },
      });
    });

    return NextResponse.json(workflow);
  } catch (error: unknown) {
    console.error("PUT /api/workflows/[id] error:", error);
    if ((error as { code?: string }).code === "P2025") {
      return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to update workflow" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await prisma.workflow.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("DELETE /api/workflows/[id] error:", error);
    if ((error as { code?: string }).code === "P2025") {
      return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to delete workflow" }, { status: 500 });
  }
}
