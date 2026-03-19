"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewAgentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    type: "researcher",
    provider: "openai",
    model: "",
    systemPrompt: "",
    temperature: 0.7,
    maxTokens: 2048,
  });

  const modelDefaults: Record<string, string> = {
    openai: "gpt-4o",
    anthropic: "claude-opus-4-6",
    google: "gemini-pro",
  };

  function handleProviderChange(provider: string) {
    setForm((f) => ({ ...f, provider, model: modelDefaults[provider] ?? "" }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to create agent");
      }

      router.push("/agents");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/agents">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Agent</h1>
          <p className="text-sm text-gray-500">Configure a new AI agent</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Name"
              id="name"
              placeholder="My Research Agent"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
            <Textarea
              label="Description"
              id="description"
              placeholder="What does this agent do?"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="min-h-[80px]"
            />
            <Select
              label="Type"
              id="type"
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            >
              <option value="researcher">Researcher</option>
              <option value="writer">Writer</option>
              <option value="coder">Coder</option>
              <option value="analyst">Analyst</option>
              <option value="custom">Custom</option>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Model Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              label="Provider"
              id="provider"
              value={form.provider}
              onChange={(e) => handleProviderChange(e.target.value)}
            >
              <option value="openai">OpenAI</option>
              <option value="anthropic">Anthropic</option>
              <option value="google">Google</option>
            </Select>
            <Input
              label="Model"
              id="model"
              placeholder={modelDefaults[form.provider]}
              value={form.model}
              onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
              required
            />
            <Textarea
              label="System Prompt"
              id="systemPrompt"
              placeholder="You are a helpful assistant that..."
              value={form.systemPrompt}
              onChange={(e) => setForm((f) => ({ ...f, systemPrompt: e.target.value }))}
              className="min-h-[120px]"
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="temperature" className="text-sm font-medium text-gray-700">
                Temperature: <span className="text-brand-600 font-semibold">{form.temperature}</span>
              </label>
              <input
                id="temperature"
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={form.temperature}
                onChange={(e) => setForm((f) => ({ ...f, temperature: parseFloat(e.target.value) }))}
                className="w-full accent-brand-600"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>Focused (0)</span>
                <span>Creative (2)</span>
              </div>
            </div>
            <Input
              label="Max Tokens"
              id="maxTokens"
              type="number"
              min={1}
              max={128000}
              value={form.maxTokens}
              onChange={(e) => setForm((f) => ({ ...f, maxTokens: parseInt(e.target.value) }))}
            />
          </CardContent>
        </Card>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            {error}
          </p>
        )}

        <div className="flex gap-3 justify-end">
          <Link href="/agents">
            <Button variant="outline" type="button">Cancel</Button>
          </Link>
          <Button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Agent"}
          </Button>
        </div>
      </form>
    </div>
  );
}
