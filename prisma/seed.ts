import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clean up existing data
  await prisma.execution.deleteMany();
  await prisma.workflowNode.deleteMany();
  await prisma.workflow.deleteMany();
  await prisma.agent.deleteMany();
  await prisma.apiKey.deleteMany();

  // Create agents
  const researchAgent = await prisma.agent.create({
    data: {
      name: "Research Agent",
      description: "Gathers and synthesizes information from various sources",
      type: "researcher",
      model: "gpt-4o",
      provider: "openai",
      systemPrompt:
        "You are a research specialist. Your job is to gather, analyze, and synthesize information on any given topic. Provide comprehensive, well-structured research summaries.",
      temperature: 0.3,
      maxTokens: 4096,
      tools: JSON.stringify(["web_search", "document_reader"]),
    },
  });

  const contentWriter = await prisma.agent.create({
    data: {
      name: "Content Writer",
      description: "Creates engaging content from research and briefs",
      type: "writer",
      model: "claude-3-5-sonnet-20241022",
      provider: "anthropic",
      systemPrompt:
        "You are an expert content writer. Transform research and briefs into compelling, well-structured content tailored to the target audience.",
      temperature: 0.7,
      maxTokens: 8192,
      tools: JSON.stringify(["text_editor"]),
    },
  });

  const codeGenerator = await prisma.agent.create({
    data: {
      name: "Code Generator",
      description: "Generates clean, production-ready code",
      type: "coder",
      model: "gpt-4o",
      provider: "openai",
      systemPrompt:
        "You are an expert software engineer. Generate clean, efficient, well-documented code following best practices. Always include error handling and tests.",
      temperature: 0.2,
      maxTokens: 8192,
      tools: JSON.stringify(["code_executor", "file_writer"]),
    },
  });

  const dataAnalyst = await prisma.agent.create({
    data: {
      name: "Data Analyst",
      description: "Analyzes data and provides actionable insights",
      type: "analyst",
      model: "gemini-1.5-pro",
      provider: "google",
      systemPrompt:
        "You are a data analyst expert. Analyze data, identify patterns, and provide clear, actionable insights with supporting visualizations.",
      temperature: 0.4,
      maxTokens: 4096,
      tools: JSON.stringify(["python_executor", "chart_generator"]),
    },
  });

  console.log("Created 4 agents.");

  // Create workflows
  const contentPipeline = await prisma.workflow.create({
    data: {
      name: "Content Pipeline",
      description: "End-to-end content creation: research a topic and produce polished articles",
      status: "active",
      apiSlug: "content-pipeline",
    },
  });

  await prisma.workflowNode.createMany({
    data: [
      {
        workflowId: contentPipeline.id,
        agentId: researchAgent.id,
        position: 0,
        config: JSON.stringify({ maxSources: 10, includeAcademic: true }),
      },
      {
        workflowId: contentPipeline.id,
        agentId: contentWriter.id,
        position: 1,
        config: JSON.stringify({ tone: "professional", format: "article", wordCount: 1500 }),
      },
    ],
  });

  const codeReviewFlow = await prisma.workflow.create({
    data: {
      name: "Code Review Flow",
      description: "Generate code and analyze it for quality, security, and performance",
      status: "active",
      apiSlug: "code-review",
    },
  });

  await prisma.workflowNode.createMany({
    data: [
      {
        workflowId: codeReviewFlow.id,
        agentId: codeGenerator.id,
        position: 0,
        config: JSON.stringify({ language: "typescript", includeTests: true }),
      },
      {
        workflowId: codeReviewFlow.id,
        agentId: dataAnalyst.id,
        position: 1,
        config: JSON.stringify({ checkSecurity: true, checkPerformance: true }),
      },
    ],
  });

  console.log("Created 2 workflows with nodes.");

  // Create sample executions
  const now = new Date();

  const exec1Logs = [
    {
      step: 1,
      agentName: "Research Agent",
      agentType: "researcher",
      input: { topic: "AI trends in 2025" },
      output:
        "Processed by Research Agent (researcher): Key findings: LLMs becoming commoditized, multimodal AI rising, agentic workflows mainstream, edge AI growing.",
      startedAt: new Date(now.getTime() - 120000).toISOString(),
      completedAt: new Date(now.getTime() - 90000).toISOString(),
      tokensUsed: 312,
    },
    {
      step: 2,
      agentName: "Content Writer",
      agentType: "writer",
      input:
        "Processed by Research Agent (researcher): Key findings: LLMs becoming commoditized, multimodal AI rising, agentic workflows mainstream, edge AI growing.",
      output:
        "Processed by Content Writer (writer): # AI Trends Shaping 2025\n\nArtificial intelligence continues to evolve at a breakneck pace...",
      startedAt: new Date(now.getTime() - 90000).toISOString(),
      completedAt: new Date(now.getTime() - 60000).toISOString(),
      tokensUsed: 487,
    },
  ];

  await prisma.execution.create({
    data: {
      workflowId: contentPipeline.id,
      status: "completed",
      input: JSON.stringify({ topic: "AI trends in 2025" }),
      output: JSON.stringify({
        result:
          "Processed by Content Writer (writer): # AI Trends Shaping 2025\n\nArtificial intelligence continues to evolve...",
        steps: 2,
      }),
      logs: JSON.stringify(exec1Logs),
      duration: 62000,
      tokenUsage: 799,
      createdAt: new Date(now.getTime() - 3600000),
    },
  });

  const exec2Logs = [
    {
      step: 1,
      agentName: "Code Generator",
      agentType: "coder",
      input: { task: "Build a REST API endpoint for user authentication" },
      output:
        "Processed by Code Generator (coder): Generated TypeScript Express middleware with JWT auth, bcrypt password hashing, and input validation.",
      startedAt: new Date(now.getTime() - 180000).toISOString(),
      completedAt: new Date(now.getTime() - 150000).toISOString(),
      tokensUsed: 521,
    },
    {
      step: 2,
      agentName: "Data Analyst",
      agentType: "analyst",
      input:
        "Processed by Code Generator (coder): Generated TypeScript Express middleware with JWT auth...",
      output:
        "Processed by Data Analyst (analyst): Code quality score 92/100. No critical security issues. Suggested improvements: add rate limiting, refresh token rotation.",
      startedAt: new Date(now.getTime() - 150000).toISOString(),
      completedAt: new Date(now.getTime() - 120000).toISOString(),
      tokensUsed: 298,
    },
  ];

  await prisma.execution.create({
    data: {
      workflowId: codeReviewFlow.id,
      status: "completed",
      input: JSON.stringify({ task: "Build a REST API endpoint for user authentication" }),
      output: JSON.stringify({
        result:
          "Processed by Data Analyst (analyst): Code quality score 92/100. No critical security issues.",
        steps: 2,
      }),
      logs: JSON.stringify(exec2Logs),
      duration: 58000,
      tokenUsage: 819,
      createdAt: new Date(now.getTime() - 7200000),
    },
  });

  const exec3Logs = [
    {
      step: 1,
      agentName: "Research Agent",
      agentType: "researcher",
      input: { topic: "Quantum computing applications in cryptography" },
      output: "Processed by Research Agent (researcher): Research interrupted - timeout exceeded.",
      startedAt: new Date(now.getTime() - 240000).toISOString(),
      completedAt: new Date(now.getTime() - 200000).toISOString(),
      tokensUsed: 145,
    },
  ];

  await prisma.execution.create({
    data: {
      workflowId: contentPipeline.id,
      status: "failed",
      input: JSON.stringify({ topic: "Quantum computing applications in cryptography" }),
      output: JSON.stringify({ error: "Execution timeout: step 1 exceeded maximum duration" }),
      logs: JSON.stringify(exec3Logs),
      duration: 40000,
      tokenUsage: 145,
      createdAt: new Date(now.getTime() - 86400000),
    },
  });

  console.log("Created 3 sample executions.");
  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
