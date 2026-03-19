import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";

const createWorkflowSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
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

export async function GET() {
  try {
    const workflows = await prisma.workflow.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        _count: { select: { workflowNodes: true } },
        workflowNodes: {
          include: { agent: true },
          orderBy: { position: "asc" },
        },
        executions: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { status: true, createdAt: true },
        },
      },
    });

    return NextResponse.json(workflows);
  } catch (error) {
    console.error("GET /api/workflows error:", error);
    return NextResponse.json({ error: "Failed to fetch workflows" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createWorkflowSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { name, description, nodes } = parsed.data;

    // Generate unique slug
    let baseSlug = slugify(name);
    let apiSlug = baseSlug;
    const existing = await prisma.workflow.findUnique({ where: { apiSlug } });
    if (existing) {
      const suffix = Math.random().toString(36).substring(2, 7);
      apiSlug = `${baseSlug}-${suffix}`;
    }

    const workflow = await prisma.$transaction(async (tx) => {
      const created = await tx.workflow.create({
        data: {
          name,
          description: description ?? "",
          apiSlug,
          status: "draft",
        },
      });

      if (nodes && nodes.length > 0) {
        await tx.workflowNode.createMany({
          data: nodes.map((node) => ({
            workflowId: created.id,
            agentId: node.agentId,
            position: node.position,
            config: JSON.stringify(node.config ?? {}),
          })),
        });
      }

      return tx.workflow.findUnique({
        where: { id: created.id },
        include: {
          workflowNodes: {
            include: { agent: true },
            orderBy: { position: "asc" },
          },
        },
      });
    });

    return NextResponse.json(workflow, { status: 201 });
  } catch (error) {
    console.error("POST /api/workflows error:", error);
    return NextResponse.json({ error: "Failed to create workflow" }, { status: 500 });
  }
}
