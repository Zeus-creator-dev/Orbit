"use client";

import { useState, type ReactNode } from "react";
import { COUNTRY_OPTIONS } from "@/lib/countries";
import {
  Card,
  StepHeading,
  Field,
  TextInput,
  TextArea,
  Select,
  ErrorNote,
  StepFooter,
} from "./ui";
import type { StepProps } from "./types";

const EDUCATION_STAGES = [
  { value: "high_school", label: "High school" },
  { value: "university", label: "University" },
  { value: "other", label: "Other / not studying" },
];

function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
      {children}
    </p>
  );
}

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
        description="This is how other students will find you. Only your name, username and studies are required."
      />

      <div className="space-y-6">
        <div className="space-y-4">
          <GroupLabel>Your identity</GroupLabel>
          <Field label="Display name" hint="3–50 characters" htmlFor="onb-dname">
            <TextInput
              id="onb-dname"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="How should we show your name?"
              maxLength={50}
            />
          </Field>
          <Field label="Username" hint="Unique · 3–20 characters" htmlFor="onb-username" error={userError}>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                @
              </span>
              <TextInput
                id="onb-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="yourname"
                maxLength={20}
                autoComplete="off"
                className="pl-8"
              />
            </div>
          </Field>
        </div>

        <div className="space-y-4">
          <GroupLabel>Your school</GroupLabel>
          <div className="grid gap-4 sm:grid-cols-2">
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
          </div>
          <Field label="City or region" hint="Optional · broad only, e.g. Lisbon or Ontario" htmlFor="onb-city">
            <TextInput
              id="onb-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Lisbon, Ontario, …"
              maxLength={100}
            />
          </Field>
        </div>

        <div className="space-y-4">
          <GroupLabel>A short bio</GroupLabel>
          <Field label="Tell students who you are" hint="Optional · up to 200 characters" htmlFor="onb-bio">
            <TextArea
              id="onb-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A few words about who you are and what you're into."
              maxLength={200}
              rows={3}
            />
          </Field>
          <div className="flex justify-end">
            <p className="text-xs tabular-nums text-muted-foreground/70">{bio.length}/200</p>
          </div>
        </div>
      </div>

      {error ? <div className="mt-4"><ErrorNote>{error}</ErrorNote></div> : null}

      <StepFooter
        onBack={onBack}
        onContinue={submit}
        saving={saving}
        continueDisabled={!canSubmit}
      />
    </Card>
  );
}
