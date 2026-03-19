import Link from "next/link";
import { Plus, Pencil, Trash2, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";

async function getAgents() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/agents`, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

const providerColors: Record<string, "info" | "default" | "success"> = {
  openai: "info",
  anthropic: "default",
  google: "success",
};

export default async function AgentsPage() {
  const agents = await getAgents();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agents</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your AI agents
          </p>
        </div>
        <Link href="/agents/new">
          <Button>
            <Plus className="w-4 h-4" />
            Create Agent
          </Button>
        </Link>
      </div>

      {agents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center mb-4">
            <Bot className="w-8 h-8 text-brand-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">No agents yet</h2>
          <p className="text-sm text-gray-500 mb-4">Create your first AI agent to get started.</p>
          <Link href="/agents/new">
            <Button>
              <Plus className="w-4 h-4" />
              Create Agent
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map((agent: { id: string; name: string; description?: string; type: string; provider: string; model: string }) => (
            <Card key={agent.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center">
                      <Bot className="w-5 h-5 text-brand-600" />
                    </div>
                    <div>
                      <CardTitle>{agent.name}</CardTitle>
                      <Badge variant="default" className="mt-1">{agent.type}</Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                {agent.description && (
                  <p className="text-sm text-gray-500 line-clamp-2">{agent.description}</p>
                )}
                <div className="mt-3 flex items-center gap-2 flex-wrap">
                  <Badge variant={providerColors[agent.provider] ?? "default"}>
                    {agent.provider}
                  </Badge>
                  <span className="text-xs text-gray-400">{agent.model}</span>
                </div>
              </CardContent>
              <CardFooter className="gap-2">
                <Link href={`/agents/${agent.id}/edit`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full">
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                </Link>
                <form action={`/api/agents/${agent.id}`} method="DELETE">
                  <Button variant="destructive" size="sm" type="submit">
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </form>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
