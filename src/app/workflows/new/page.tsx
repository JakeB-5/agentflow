"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, X, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { slugify } from "@/lib/utils";

interface Agent {
  id: string;
  name: string;
  type: string;
  provider: string;
}

export default function NewWorkflowPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedAgents, setSelectedAgents] = useState<Agent[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    slug: "",
  });

  useEffect(() => {
    fetch("/api/agents")
      .then((r) => r.json())
      .then(setAgents)
      .catch(() => {});
  }, []);

  function handleNameChange(name: string) {
    setForm((f) => ({ ...f, name, slug: slugify(name) }));
  }

  function addAgent() {
    const agent = agents.find((a) => a.id === selectedAgentId);
    if (!agent) return;
    setSelectedAgents((prev) => [...prev, agent]);
    setSelectedAgentId("");
  }

  function removeAgent(index: number) {
    setSelectedAgents((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          agentIds: selectedAgents.map((a) => a.id),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to create workflow");
      }

      router.push("/workflows");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const availableAgents = agents.filter(
    (a) => !selectedAgents.some((s) => s.id === a.id)
  );

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/workflows">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Workflow</h1>
          <p className="text-sm text-gray-500">Build a multi-agent pipeline</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Workflow Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Name"
              id="name"
              placeholder="Research & Write Pipeline"
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              required
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">API Slug</label>
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
                <span className="text-gray-400">/api/run/</span>
                <span className="font-mono text-gray-800">{form.slug || "my-workflow"}</span>
              </div>
            </div>
            <Textarea
              label="Description"
              id="description"
              placeholder="Describe what this workflow does..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="min-h-[80px]"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Agent Pipeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedAgents.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap py-3 px-4 bg-gray-50 rounded-lg">
                {selectedAgents.map((agent, i) => (
                  <div key={`${agent.id}-${i}`} className="flex items-center gap-2">
                    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-1.5">
                      <span className="text-sm font-medium text-gray-800">{agent.name}</span>
                      <Badge variant="default">{agent.type}</Badge>
                      <button
                        type="button"
                        onClick={() => removeAgent(i)}
                        className="text-gray-400 hover:text-red-500 transition-colors ml-1"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {i < selectedAgents.length - 1 && (
                      <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Select
                value={selectedAgentId}
                onChange={(e) => setSelectedAgentId(e.target.value)}
                className="flex-1"
              >
                <option value="">Select an agent to add...</option>
                {availableAgents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name} ({agent.type})
                  </option>
                ))}
              </Select>
              <Button
                type="button"
                variant="outline"
                onClick={addAgent}
                disabled={!selectedAgentId}
              >
                <Plus className="w-4 h-4" />
                Add
              </Button>
            </div>

            {agents.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-2">
                No agents available.{" "}
                <Link href="/agents/new" className="text-brand-600 hover:underline">
                  Create an agent first.
                </Link>
              </p>
            )}
          </CardContent>
        </Card>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            {error}
          </p>
        )}

        <div className="flex gap-3 justify-end">
          <Link href="/workflows">
            <Button variant="outline" type="button">Cancel</Button>
          </Link>
          <Button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Workflow"}
          </Button>
        </div>
      </form>
    </div>
  );
}
