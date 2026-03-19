import Link from "next/link";
import { Plus, GitBranch, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

async function getWorkflows() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/workflows`, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

function statusVariant(status: string): "success" | "default" | "warning" {
  const map: Record<string, "success" | "default" | "warning"> = {
    active: "success",
    draft: "warning",
    archived: "default",
  };
  return map[status] ?? "default";
}

export default async function WorkflowsPage() {
  const workflows = await getWorkflows();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Workflows</h1>
          <p className="text-sm text-gray-500 mt-1">Build multi-agent pipelines</p>
        </div>
        <Link href="/workflows/new">
          <Button>
            <Plus className="w-4 h-4" />
            Create Workflow
          </Button>
        </Link>
      </div>

      {workflows.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mb-4">
            <GitBranch className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">No workflows yet</h2>
          <p className="text-sm text-gray-500 mb-4">Create a workflow to chain agents together.</p>
          <Link href="/workflows/new">
            <Button>
              <Plus className="w-4 h-4" />
              Create Workflow
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workflows.map((workflow: {
            id: string;
            name: string;
            description?: string;
            status: string;
            nodes?: unknown[];
            lastExecutedAt?: string;
          }) => (
            <Link key={workflow.id} href={`/workflows/${workflow.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                        <GitBranch className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <CardTitle>{workflow.name}</CardTitle>
                      </div>
                    </div>
                    <Badge variant={statusVariant(workflow.status)}>{workflow.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex-1">
                  {workflow.description && (
                    <CardDescription className="line-clamp-2">{workflow.description}</CardDescription>
                  )}
                  <p className="text-xs text-gray-400 mt-3">
                    {Array.isArray(workflow.nodes) ? workflow.nodes.length : 0} agents
                  </p>
                </CardContent>
                {workflow.lastExecutedAt && (
                  <CardFooter className="text-xs text-gray-400 gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Last run {formatDate(workflow.lastExecutedAt)}
                  </CardFooter>
                )}
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
