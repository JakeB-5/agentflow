import Link from "next/link";
import { ArrowLeft, Clock, Zap, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatDuration } from "@/lib/utils";

async function getExecution(id: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/executions/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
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

export default async function ExecutionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const execution = await getExecution(id);

  if (!execution) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Execution not found.</p>
        <Link href="/executions" className="text-brand-600 hover:underline text-sm mt-2 inline-block">
          Back to Executions
        </Link>
      </div>
    );
  }

  const steps: Array<{
    agentName: string;
    status: string;
    startedAt?: string;
    completedAt?: string;
    output?: string;
    error?: string;
    tokensUsed?: number;
  }> = execution.steps ?? [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/executions">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">
              {execution.workflow?.name ?? "Execution"}
            </h1>
            <Badge variant={statusVariant(execution.status)}>{execution.status}</Badge>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">Execution ID: {execution.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex items-center gap-3 py-4">
            <Clock className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Duration</p>
              <p className="font-semibold text-gray-900">
                {execution.durationMs ? formatDuration(execution.durationMs) : "—"}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 py-4">
            <Zap className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Total Tokens</p>
              <p className="font-semibold text-gray-900">
                {execution.totalTokens?.toLocaleString() ?? "—"}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 py-4">
            <Hash className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Date</p>
              <p className="font-semibold text-gray-900">{formatDate(execution.createdAt)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Input</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-50 rounded-lg p-4 text-xs text-gray-700 overflow-auto max-h-64 font-mono whitespace-pre-wrap">
              {execution.input
                ? JSON.stringify(execution.input, null, 2)
                : "No input"}
            </pre>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Output</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-50 rounded-lg p-4 text-xs text-gray-700 overflow-auto max-h-64 font-mono whitespace-pre-wrap">
              {execution.output
                ? JSON.stringify(execution.output, null, 2)
                : "No output"}
            </pre>
          </CardContent>
        </Card>
      </div>

      {steps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Step-by-Step Logs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {steps.map((step, i) => (
              <div
                key={i}
                className="border border-gray-100 rounded-lg overflow-hidden"
              >
                <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium text-gray-900">{step.agentName}</span>
                    <Badge variant={statusVariant(step.status)}>{step.status}</Badge>
                  </div>
                  {step.startedAt && (
                    <span className="text-xs text-gray-400">{formatDate(step.startedAt)}</span>
                  )}
                </div>
                {(step.output || step.error) && (
                  <div className="px-4 py-3">
                    {step.error ? (
                      <pre className="text-xs text-red-600 font-mono whitespace-pre-wrap">{step.error}</pre>
                    ) : (
                      <pre className="text-xs text-gray-700 font-mono whitespace-pre-wrap overflow-auto max-h-40">
                        {typeof step.output === "string"
                          ? step.output
                          : JSON.stringify(step.output, null, 2)}
                      </pre>
                    )}
                  </div>
                )}
                {step.tokensUsed && (
                  <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
                    <span className="text-xs text-gray-400">
                      {step.tokensUsed.toLocaleString()} tokens
                    </span>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
