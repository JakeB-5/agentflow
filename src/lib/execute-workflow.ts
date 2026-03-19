import { prisma } from "@/lib/db";

interface WorkflowWithNodes {
  id: string;
  workflowNodes: Array<{
    agent: {
      name: string;
      type: string;
    };
  }>;
}

export async function executeWorkflow(workflow: WorkflowWithNodes, input: Record<string, unknown>) {
  const execution = await prisma.execution.create({
    data: {
      workflowId: workflow.id,
      status: "running",
      input: JSON.stringify(input),
    },
  });

  try {
    const startTime = Date.now();
    const logs: object[] = [];
    let currentInput: unknown = input;
    let totalTokens = 0;

    for (let i = 0; i < workflow.workflowNodes.length; i++) {
      const node = workflow.workflowNodes[i];
      const stepStart = new Date();

      const inputSummary =
        typeof currentInput === "string"
          ? currentInput.substring(0, 200)
          : JSON.stringify(currentInput).substring(0, 200);

      const output = `Processed by ${node.agent.name} (${node.agent.type}): ${inputSummary}`;
      const stepTokens = Math.floor(Math.random() * 500) + 100;
      totalTokens += stepTokens;

      const stepEnd = new Date();

      logs.push({
        step: i + 1,
        agentName: node.agent.name,
        agentType: node.agent.type,
        input: currentInput,
        output,
        startedAt: stepStart.toISOString(),
        completedAt: stepEnd.toISOString(),
        tokensUsed: stepTokens,
      });

      currentInput = output;
    }

    const duration = Date.now() - startTime;

    const finalExecution = await prisma.execution.update({
      where: { id: execution.id },
      data: {
        status: "completed",
        output: JSON.stringify({ result: currentInput, steps: logs.length }),
        logs: JSON.stringify(logs),
        duration,
        tokenUsage: totalTokens,
      },
      include: { workflow: true },
    });

    return {
      ...finalExecution,
      logs: JSON.parse(finalExecution.logs),
      output: JSON.parse(finalExecution.output),
      input: JSON.parse(finalExecution.input),
    };
  } catch (error) {
    await prisma.execution
      .update({
        where: { id: execution.id },
        data: {
          status: "failed",
          output: JSON.stringify({ error: String(error) }),
        },
      })
      .catch(() => {});

    throw error;
  }
}
