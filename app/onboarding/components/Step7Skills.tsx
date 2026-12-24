"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, StepHeading, Button, Field, TextInput, ErrorNote } from "./ui";
import { CatalogMultiSelect } from "./CatalogMultiSelect";
import type { StepProps } from "./types";

interface ProjectDraft {
  title: string;
  description: string;
}

/**
 * Step 7 — Skills & projects (lightweight, fully optional).
 *
 * A student can reach this step with zero skills and zero projects and still
 * continue — the step route accepts an empty payload (skillsSchema is optional).
 * The Continue button is therefore always enabled. Projects are a local draft
 * list that is fully replaced on save.
 */
export function Step7Skills({ onSave, onBack, saving, error, catalog }: StepProps) {
  const [skillIds, setSkillIds] = useState<string[]>([]);
  const [projects, setProjects] = useState<ProjectDraft[]>([]);

  const updateProject = (i: number, patch: Partial<ProjectDraft>) => {
    setProjects((prev) => prev.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));
  };

  const addProject = () => {
    setProjects((prev) => [...prev, { title: "", description: "" }]);
  };

  const removeProject = (i: number) => {
    setProjects((prev) => prev.filter((_, idx) => idx !== i));
  };

  const submit = () => {
    const clean = projects
      .map((p) => ({
        title: p.title.trim(),
        description: p.description.trim() || undefined,
      }))
      .filter((p) => p.title.length > 0);
    onSave(7, { skills: skillIds, projects: clean });
  };

  return (
    <Card>
      <StepHeading
        eyebrow="Your orbit"
        title="Show what you bring"
        description="Optional. Add a few skills and a project or two if you like — or skip straight to the next step."
      />

      <div className="space-y-6">
        <Field label="Skills" hint="Optional">
          <CatalogMultiSelect
            groups={catalog ? { General: catalog.skills } : {}}
            value={skillIds}
            onChange={setSkillIds}
            placeholder="Search skills…"
          />
        </Field>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-foreground">Projects</label>
            <button
              type="button"
              onClick={addProject}
              className="inline-flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Add project
            </button>
          </div>

          {projects.length === 0 ? (
            <p className="text-sm text-muted-foreground">No projects yet.</p>
          ) : (
            <div className="space-y-4">
              {projects.map((p, i) => (
                <div
                  key={i}
                  className="relative rounded-xl border border-border bg-background p-3.5 space-y-3"
                >
                  <button
                    type="button"
                    onClick={() => removeProject(i)}
                    className="absolute top-3 right-3 text-muted-foreground hover:text-destructive"
                    aria-label={`Remove project ${i + 1}`}
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <TextInput
                    value={p.title}
                    onChange={(e) => updateProject(i, { title: e.target.value })}
                    placeholder="Project title"
                    maxLength={80}
                  />
                  <TextInput
                    value={p.description}
                    onChange={(e) => updateProject(i, { description: e.target.value })}
                    placeholder="What is it? (optional)"
                    maxLength={500}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <div className={cn("mt-8 flex items-center justify-between gap-3")}>
        <Button variant="ghost" type="button" onClick={onBack} disabled={saving}>
          Back
        </Button>
        <Button type="button" onClick={submit} disabled={saving}>
          {saving ? "Saving…" : "Continue"}
        </Button>
      </div>
    </Card>
  );
}
