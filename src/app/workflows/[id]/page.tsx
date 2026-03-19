import Link from "next/link";
import { ArrowLeft, Play, Pencil, Trash2, ArrowRight, Clock, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatDuration } from "@/lib/utils";

async function getWorkflow(id: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/workflows/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function getWorkflowExecutions(id: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/executions?workflowId=${id}`, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

function statusVariant(status: string): "success" | "error" | "warning" | "info" | "default" {
  const map: Record<string, "success" | "error" | "warning" | "info" | "default"> = {
    completed: "success",
    failed: "error",
    running: "info",
    pending: "warning",
    active: "success",
    draft: "warning",
    archived: "default",
  };
  return map[status] ?? "default";
}

export default async function WorkflowDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [workflow, executions] = await Promise.all([
    getWorkflow(id),
    getWorkflowExecutions(id),
  ]);

  if (!workflow) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Workflow not found.</p>
        <Link href="/workflows" className="text-brand-600 hover:underline text-sm mt-2 inline-block">
          Back to Workflows
        </Link>
      </div>
    );
  }

  const apiUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/run/${workflow.slug}`;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/workflows">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{workflow.name}</h1>
              <Badge variant={statusVariant(workflow.status)}>{workflow.status}</Badge>
            </div>
            {workflow.description && (
              <p className="text-sm text-gray-500 mt-0.5">{workflow.description}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/workflows/${id}/edit`}>
            <Button variant="outline" size="sm">
              <Pencil className="w-4 h-4" />
              Edit
            </Button>
          </Link>
          <Button variant="destructive" size="sm">
            <Trash2 className="w-4 h-4" />
            Delete
          </Button>
          <Button size="sm">
            <Play className="w-4 h-4" />
            Run Workflow
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Terminal className="w-4 h-4" />
            API Endpoint
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 bg-gray-50 rounded-lg px-4 py-3 font-mono text-sm">
            <span className="text-green-600 font-semibold">POST</span>
            <span className="text-gray-700 break-all">{apiUrl}</span>
          </div>
        </CardContent>
      </Card>

      {Array.isArray(workflow.nodes) && workflow.nodes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Agent Pipeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 flex-wrap">
              {workflow.nodes.map((node: { agent?: { name: string; type: string }; order: number }, i: number) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-brand-50 border border-brand-200 rounded-lg px-4 py-2">
                    <span className="text-sm font-medium text-brand-800">
                      {node.agent?.name ?? `Step ${i + 1}`}
                    </span>
                    {node.agent?.type && (
                      <Badge variant="info">{node.agent.type}</Badge>
                    )}
                  </div>
                  {i < workflow.nodes.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Executions</CardTitle>
            <Link href="/executions" className="text-sm text-brand-600 hover:text-brand-700">
              View all
            </Link>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {executions.length === 0 ? (
            <div className="px-6 py-8 text-center text-sm text-gray-500">
              No executions yet. Run this workflow to see results.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left">
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Duration</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Tokens</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {executions.slice(0, 10).map((exec: { id: string; status: string; durationMs?: number; totalTokens?: number; createdAt: string }) => (
                  <tr key={exec.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3">
                      <Badge variant={statusVariant(exec.status)}>{exec.status}</Badge>
                    </td>
                    <td className="px-6 py-3 text-gray-500">
                      {exec.durationMs ? formatDuration(exec.durationMs) : "—"}
                    </td>
                    <td className="px-6 py-3 text-gray-500">
                      {exec.totalTokens?.toLocaleString() ?? "—"}
                    </td>
                    <td className="px-6 py-3 text-gray-500">
                      <Link href={`/executions/${exec.id}`} className="hover:text-brand-600 flex items-center gap-1">
                        {formatDate(exec.createdAt)}
                        <Clock className="w-3.5 h-3.5" />
                      </Link>
                    </td>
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
