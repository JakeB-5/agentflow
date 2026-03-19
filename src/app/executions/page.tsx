import Link from "next/link";
import { Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatDuration } from "@/lib/utils";

async function getExecutions() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/executions`, { cache: "no-store" });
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
  };
  return map[status] ?? "default";
}

const statuses = ["all", "completed", "failed", "running", "pending"];

export default async function ExecutionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const executions = await getExecutions();

  const filtered = status && status !== "all"
    ? executions.filter((e: { status: string }) => e.status === status)
    : executions;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Executions</h1>
        <p className="text-sm text-gray-500 mt-1">Workflow run history</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {statuses.map((s) => (
          <Link
            key={s}
            href={s === "all" ? "/executions" : `/executions?status=${s}`}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
              (status ?? "all") === s
                ? "bg-brand-600 text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {s}
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {filtered.length} execution{filtered.length !== 1 ? "s" : ""}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center mb-4">
                <Play className="w-7 h-7 text-purple-600" />
              </div>
              <p className="text-sm text-gray-500">No executions found.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left">
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Workflow</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Duration</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Tokens</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((exec: {
                  id: string;
                  workflow?: { name: string };
                  status: string;
                  durationMs?: number;
                  totalTokens?: number;
                  createdAt: string;
                }) => (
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
                      {exec.durationMs ? formatDuration(exec.durationMs) : "—"}
                    </td>
                    <td className="px-6 py-3 text-gray-500">
                      {exec.totalTokens?.toLocaleString() ?? "—"}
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
