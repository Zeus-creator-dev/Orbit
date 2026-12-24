"use client";

import { useState } from "react";
import { COUNTRY_OPTIONS } from "@/lib/countries";
import { cn } from "@/lib/utils";
import { Card, StepHeading, Button, Field, TextInput, TextArea, Select, ErrorNote } from "./ui";
import type { StepProps } from "./types";

const EDUCATION_STAGES = [
  { value: "high_school", label: "High school" },
  { value: "university", label: "University" },
  { value: "other", label: "Other / not studying" },
];

/**
 * Step 4 — Basic profile.
 *
 * Username collisions surface as a 409 from the step route (SQL 23505) and are
 * shown here via `error`. Location stays broad + optional: country code and a
 * free-text city/region — never a precise address.
 */
export function Step4Profile({ onSave, onBack, saving, error }: StepProps) {
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [education, setEducation] = useState<string>("university");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");

  const nameError = !displayName.trim() ? "Display name is required." : null;
  const userError =
    username.trim().length < 3
      ? "Username needs at least 3 characters."
      : username.length > 20
        ? "Username must be 20 characters or fewer."
        : !/^[a-z0-9_.-]+$/.test(username.toLowerCase())
          ? "Use letters, numbers, dots, dashes, or underscores."
          : null;
  const canSubmit = !!displayName.trim() && !userError && !saving;

  const submit = () => {
    if (!canSubmit) return;
    const data: Record<string, unknown> = {
      display_name: displayName.trim(),
      username: username.trim().toLowerCase(),
      education_stage: education,
    };
    if (country) data.country_code = country;
    if (city.trim()) data.city_region = city.trim();
    if (bio.trim()) data.bio = bio.trim();
    onSave(4, data);
  };

  return (
    <Card>
      <StepHeading
        eyebrow="Your profile"
        title="Set up your profile"
        description="This is how other students will find you. Everything except the city/region is required."
      />

      <div className="space-y-4">
        <Field label="Display name" hint="3–50 characters" htmlFor="onb-dname">
          <TextInput
            id="onb-dname"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="How should we show your name?"
            maxLength={50}
          />
        </Field>

        <Field label="Username" hint="Unique · 3–20 characters" htmlFor="onb-username">
          <div className="flex items-center">
            <span className="pl-3 text-muted-foreground text-sm">@</span>
            <TextInput
              id="onb-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="yourname"
              maxLength={20}
              autoComplete="off"
            />
          </div>
          {userError ? (
            <p className="text-xs text-destructive mt-1">{userError}</p>
          ) : null}
        </Field>

        <Field label="Where you study" htmlFor="onb-edu">
          <Select
            id="onb-edu"
            value={education}
            onChange={(e) => setEducation(e.target.value)}
          >
            {EDUCATION_STAGES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Country" hint="Optional" htmlFor="onb-country">
          <Select
            id="onb-country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          >
            <option value="">Select a country</option>
            {COUNTRY_OPTIONS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="City or region" hint="Optional · broad only" htmlFor="onb-city">
          <TextInput
            id="onb-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Lisbon, Ontario"
            maxLength={100}
          />
        </Field>

        <Field label="Short bio" hint="Optional · up to 200 characters" htmlFor="onb-bio">
          <TextArea
            id="onb-bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="A few words about who you are and what you're into."
            maxLength={200}
            rows={3}
          />
        </Field>
      </div>

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <div className={cn("mt-8 flex items-center justify-between gap-3")}>
        <Button variant="ghost" type="button" onClick={onBack} disabled={saving}>
          Back
        </Button>
        <Button type="button" onClick={submit} disabled={!canSubmit}>
          {saving ? "Saving…" : "Continue"}
        </Button>
        {nameError && displayName === "" ? (
          <span className="sr-only">Display name required</span>
        ) : null}
      </div>
    </Card>
  );
}
