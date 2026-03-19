"use client";

import { useState } from "react";
import { Plus, Trash2, Eye, EyeOff, Key } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ApiKey {
  id: string;
  provider: string;
  label: string;
  maskedKey: string;
  addedAt: string;
}

const PROVIDERS = [
  { value: "openai", label: "OpenAI", description: "GPT-4o, GPT-4, GPT-3.5" },
  { value: "anthropic", label: "Anthropic", description: "Claude Opus, Sonnet, Haiku" },
  { value: "google", label: "Google", description: "Gemini Pro, Gemini Flash" },
];

function maskKey(key: string): string {
  if (key.length <= 8) return "••••••••";
  return key.slice(0, 4) + "••••••••••••" + key.slice(-4);
}

export default function SettingsPage() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [showForm, setShowForm] = useState<string | null>(null);
  const [newKey, setNewKey] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function addKey(provider: string) {
    if (!newKey.trim()) return;
    setSaving(true);
    setError("");

    try {
      const key: ApiKey = {
        id: crypto.randomUUID(),
        provider,
        label: newLabel.trim() || `${provider} key`,
        maskedKey: maskKey(newKey),
        addedAt: new Date().toISOString(),
      };

      await fetch("/api/settings/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, label: key.label, key: newKey }),
      });

      setKeys((prev) => [...prev, key]);
      setNewKey("");
      setNewLabel("");
      setShowForm(null);
    } catch {
      setError("Failed to save API key");
    } finally {
      setSaving(false);
    }
  }

  async function deleteKey(id: string) {
    try {
      await fetch(`/api/settings/keys/${id}`, { method: "DELETE" });
      setKeys((prev) => prev.filter((k) => k.id !== id));
    } catch {
      setError("Failed to delete key");
    }
  }

  function toggleReveal(id: string) {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your API keys and preferences</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-50 rounded-lg flex items-center justify-center">
              <Key className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <CardTitle>API Keys</CardTitle>
              <CardDescription>Add your provider API keys to enable agent execution</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {PROVIDERS.map((provider) => {
            const providerKeys = keys.filter((k) => k.provider === provider.value);
            const isAdding = showForm === provider.value;

            return (
              <div key={provider.value} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{provider.label}</p>
                    <p className="text-xs text-gray-400">{provider.description}</p>
                  </div>
                  {!isAdding && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowForm(provider.value);
                        setNewKey("");
                        setNewLabel("");
                      }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Key
                    </Button>
                  )}
                </div>

                {providerKeys.length > 0 && (
                  <div className="space-y-2">
                    {providerKeys.map((k) => (
                      <div
                        key={k.id}
                        className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-lg px-4 py-2.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Badge variant="default">{k.label}</Badge>
                          <code className="text-xs text-gray-600 font-mono">
                            {revealed.has(k.id) ? newKey : k.maskedKey}
                          </code>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            onClick={() => toggleReveal(k.id)}
                            className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
                            title={revealed.has(k.id) ? "Hide" : "Show"}
                          >
                            {revealed.has(k.id) ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            onClick={() => deleteKey(k.id)}
                            className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {isAdding && (
                  <div className="border border-brand-200 bg-brand-50 rounded-lg p-4 space-y-3">
                    <Input
                      label="Label (optional)"
                      placeholder={`My ${provider.label} key`}
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                    />
                    <Input
                      label="API Key"
                      type="password"
                      placeholder="sk-..."
                      value={newKey}
                      onChange={(e) => setNewKey(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => addKey(provider.value)}
                        disabled={saving || !newKey.trim()}
                      >
                        {saving ? "Saving..." : "Save Key"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowForm(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {providerKeys.length === 0 && !isAdding && (
                  <p className="text-xs text-gray-400 italic">No keys added</p>
                )}
              </div>
            );
          })}

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              {error}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
