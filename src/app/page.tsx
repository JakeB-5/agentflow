import Link from "next/link";
import { Bot, GitBranch, Play, TrendingUp, Plus, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatDuration } from "@/lib/utils";
import { prisma } from "@/lib/db";

async function getDashboardData() {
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
      totalExecutions > 0
        ? Math.round((completedExecutions / totalExecutions) * 100)
        : 0;

    return { totalAgents, activeWorkflows, totalExecutions, recentExecutions, successRate };
  } catch {
    return { totalAgents: 0, activeWorkflows: 0, totalExecutions: 0, recentExecutions: [], successRate: 0 };
  }
}

function statusVariant(status: string): "success" | "error" | "warning" | "info" | "default" {
  const map: Record<string, "success" | "error" | "warning" | "info" | "default"> = {
    completed: "success",
    failed: "error",
    running: "info",
    pending: "warning",
  };
  return map[status] ?? "default";
}

export default async function DashboardPage() {
  const { totalAgents, activeWorkflows, totalExecutions, recentExecutions, successRate } = await getDashboardData();

  const stats = [
    { label: "Total Agents", value: totalAgents, icon: Bot, color: "text-brand-600", bg: "bg-brand-50" },
    { label: "Active Workflows", value: activeWorkflows, icon: GitBranch, color: "text-green-600", bg: "bg-green-50" },
    { label: "Total Executions", value: totalExecutions, icon: Play, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Success Rate", value: `${successRate}%`, icon: TrendingUp, color: "text-orange-600", bg: "bg-orange-50" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Overview of your AgentFlow workspace</p>
        </div>
        <div className="flex gap-3">
          <Link href="/agents/new">
            <Button size="sm">
              <Plus className="w-4 h-4" />
              New Agent
            </Button>
          </Link>
          <Link href="/workflows/new">
            <Button size="sm" variant="outline">
              <Plus className="w-4 h-4" />
              New Workflow
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="flex items-center gap-4 py-5">
              <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon className={`w-6 h-6 ${color}`} />
              </div>
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Executions</CardTitle>
          <Link href="/executions" className="text-sm text-brand-600 hover:text-brand-700 flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {recentExecutions.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-gray-500">
              No executions yet. Run a workflow to get started.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left">
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Workflow</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Duration</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentExecutions.map((exec) => (
                  <tr key={exec.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-medium text-gray-900">
                      <Link href={`/executions/${exec.id}`} className="hover:text-brand-600">
                        {exec.workflow?.name ?? "Unknown"}
                      </Link>
                    </td>
                    <td className="px-6 py-3">
                      <Badge variant={statusVariant(exec.status)}>{exec.status}</Badge>
                    </td>
                    <td className="px-6 py-3 text-gray-500">
                      {exec.duration ? formatDuration(exec.duration) : "—"}
                    </td>
                    <td className="px-6 py-3 text-gray-500">{formatDate(exec.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
