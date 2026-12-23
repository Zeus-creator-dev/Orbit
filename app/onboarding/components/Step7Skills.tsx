"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { skillsSchema } from "@/lib/validations";

export function Step7Skills({ onNext, onBack, step, isActive, isCompleted, data }: any) {
  const [formData, setFormData] = useState<{
    skills?: string[];
    projects?: Array<{ title: string; description: string }>;
  }>({ skills: [], projects: [] });

  const [skills, setSkills] = useState<string[]>([]);
  const [projects, setProjects] = useState<Array<{ title: string; description: string }>>([]);

  const skillOptions = [
    " skill-1 ",
    " skill-2 ",
    " skill-3 ",
    " skill-4 ",
    " skill-5 ",
    " skill-6 ",
    " skill-7 ",
    " skill-8 ",
    " skill-9 ",
    " skill-10 ",
  ].map((opt) => opt.trim());

  const projectOptions = [
    { title: "Web App", description: "A full-stack web application" },
    { title: "Mobile App", description: "A native mobile application" },
    { title: "Data Project", description: "Data analysis or visualization" },
    { title: "AI/ML Project", description: "Machine learning model or app" },
  ];

  return (
    <div className="space-y-3">
      <div className="prose prose-md max-w-2xl">
        <h3 className="text-muted-foreground text-xs font-medium mb-1">
          Add skills and projects
        </h3>
        <p className="text-muted-foreground">
          Showcase what you've built and what technologies you know.
        </p>
      </div>

      <form
        className="mt-6 space-y-4"
      >
        <div className="space-y-4">

          {/* Skills section */}
          <div>
            <p className="text-sm text-muted-foreground/60 mb-3">
              Skills (optional)
            </p>
            <div className="grid grid-cols-2 gap-3">
              {skillOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    if (skills.includes(option)) {
                      setSkills(skills.filter((s) => s !== option));
                    } else {
                      setSkills([...skills, option]);
                    }
                  }}
                  className={cn(
                    "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                    skills.includes(option)
                      ? "bg-primary text-background border-primary"
                      : "text-primary hover:bg-primary/20 hover:text-primary"
                  )}
                  aria-pressed={skills.includes(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Projects section */}
          <div>
            <p className="text-sm text-muted-foreground/60 mb-3">
              Projects (optional)
            </p>
            <div className="space-y-3">
              {projects.length > 0 ? (
                <div>
                  {projects.map((project, idx) => (
                    <div
                      key={idx}
                      className="rounded-md border p-3 transition-colors"
                      style={{ borderColor: projects.some((p, i) => i === idx) ? "primary" : "muted-300" }}
                    >
                      <div className="flex items-start gap-2">
                        <input
                          type="checkbox"
                          checked={true}
                          onChange={() => {
                            setProjects(projects.filter((_, i) => i !== idx));
                          }}
                          className="rounded border w-4 h-4 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{project.title}</p>
                          <p className="text-xs text-muted-foreground">{project.description}</p>
                        </div>
                        <svg
                          className="w-3 h-3 shrink-0"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground/60">
                  Add projects (optional)
                </p>
              )}

              <div className="pt-3 border-t border-muted-300">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="Project title"
                    className={cn(
                      "rounded-md border px-3 py-2 text-sm ring-offset-background",
                      "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    )}
                  />
                  <input
                    placeholder="Description (max 500 chars)"
                    className={cn(
                      "rounded-md border px-3 py-2 text-sm ring-offset-background",
                      "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    )}
                  />
                </div>
                <button
                  type="button"
                  className={cn(
                    "mt-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                    "bg-primary text-background hover:bg-primary/90"
                  )}
                  onClick={() => {}}
                >
                  Add project
                </button>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            try {
              skillsSchema.parse(formData);
              onNext();
            } catch (error) {
              // Schema handles validation
            }
          }}
          disabled={skills.length === 0 && (!projects || projects.length === 0)}
          className={cn(
            "w-full py-3 rounded-md transition-colors duration-300",
            "bg-primary text-background hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            data?.isValid === false ? "opacity-50 cursor-not-allowed" : ""
          )}
          aria-label={skills.length > 0 || (projects && projects.length > 0) ? "Step 7 submitted" : "Add at least one skill or project"}
        >
          {isCompleted ? (
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M1 6l2 2 4-4m5 15a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          ) : (
            <span className="text-muted-foreground">Step 7</span>
          )}
        </button>
      </form>
    </div>
  );
}