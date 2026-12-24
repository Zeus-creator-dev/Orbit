"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  Card,
  StepHeading,
  Field,
  TextInput,
  ErrorNote,
  StepFooter,
} from "./ui";
import { CatalogMultiSelect } from "./CatalogMultiSelect";
import type { StepProps } from "./types";

interface ProjectDraft {
  title: string;
  description: string;
}

const PROJECT_EXAMPLES = [
  "A campus events app",
  "My first game in Unity",
  "A data project for class",
];

/**
 * Step 7 — Skills & projects (lightweight, fully optional).
 *
 * A student can reach this step with zero skills and zero projects and still
 * continue — the step route accepts an empty payload (skillsSchema is optional).
 * The Continue button is therefore always enabled, and "Skip for now" makes
 * that explicit without framing it as the wrong choice. Projects are a local
 * draft list that is fully replaced on save.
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
        description="Optional — skip it and come back any time. Add a few skills and a project or two to help others find you."
        optional
      />

      <div className="space-y-6">
        <Field label="Skills" hint="Optional">
          <CatalogMultiSelect
            groups={catalog ? { General: catalog.skills } : {}}
            value={skillIds}
            onChange={setSkillIds}
            placeholder="Search skills…"
            compact
          />
        </Field>

        <div>
          <div className="flex items-baseline justify-between mb-2">
            <label className="text-sm font-medium text-foreground">Projects</label>
            <button
              type="button"
              onClick={addProject}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-foreground hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add project
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-input p-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Anything you&apos;ve built works — a course project, a game, a
                club, a side project. For example:{" "}
                {PROJECT_EXAMPLES.map((ex, i) => (
                  <span key={ex} className="font-medium text-muted-700">
                    {ex}
                    {i < PROJECT_EXAMPLES.length - 1 ? ", " : "."}
                  </span>
                ))}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.map((p, i) => (
                <div key={i} className="relative rounded-2xl border border-border bg-background p-4 space-y-3">
                  <button
                    type="button"
                    onClick={() => removeProject(i)}
                    aria-label={`Remove project ${i + 1}`}
                    className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <TextInput
                    value={p.title}
                    onChange={(e) => updateProject(i, { title: e.target.value })}
                    placeholder="What did you build?"
                    maxLength={80}
                  />
                  <TextInput
                    value={p.description}
                    onChange={(e) => updateProject(i, { description: e.target.value })}
                    placeholder="One line about it (optional)"
                    maxLength={500}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <StepFooter
        onBack={onBack}
        onContinue={submit}
        saving={saving}
        onSkip={() => onSave(7, { skills: skillIds, projects: [] })}
        skipLabel="Skip for now"
      />
    </Card>
  );
}
