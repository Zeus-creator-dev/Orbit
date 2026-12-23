"use client";

import React from "react";
import { useState } from "react";

export function Step9Review({ onNext, onBack, step, isActive, isCompleted, data }: any) {
  // Pull data from previous steps - in a real app this would come from supabase/state
  // For now, use placeholder data based on step progression
  const stepData = data || {};
  const skillsCount = stepData.skills ? stepData.skills.length : 0;
  const ambitionsCount = stepData.ambitions ? stepData.ambitions.length : 0;
  const interestsCount = stepData.interests ? stepData.interests.length : 0;
  const projectsCount = stepData.projects ? stepData.projects.length : 0;

  return /*#__PURE__*/ React.createElement(
    "div",
    { className: "space-y-3" },
    /*#__PURE__*/ React.createElement(
      "div",
      { className: "prose prose-md max-w-2xl" },
      /*#__PURE__*/ React.createElement(
        "h3",
        { className: "text-muted-foreground text-xs font-medium mb-1" },
        "Review your profile"
      ),
      /*#__PURE__*/ React.createElement(
        "p",
        { className: "text-muted-foreground" },
        "Double-check everything is correct before completing onboarding."
      )
    ),
    /*#__PURE__*/ React.createElement(
      "div",
      { className: "mt-6 space-y-6" },
      /*#__PURE__*/ React.createElement(
        "div",
        { className: "rounded-md border p-4 mb-4" },
        /*#__PURE__*/ React.createElement(
          "h4",
          { className: "text-sm font-medium mb-3" },
          "Step 1: Welcome"
        ),
        /*#__PURE__*/ React.createElement(
          "p",
          { className: "text-muted-foreground" },
          "Agreed to terms and conditions"
        )
      ),
      /*#__PURE__*/ React.createElement(
        "div",
        { className: "rounded-md border p-4 mb-4" },
        /*#__PURE__*/ React.createElement(
          "h4",
          { className: "text-sm font-medium mb-3" },
          "Step 2: Account"
        ),
        /*#__PURE__*/ React.createElement(
          "p",
          { className: "text-muted-foreground" },
          "Email: ",
          stepData.email || "Not provided"
        )
      ),
      /*#__PURE__*/ React.createElement(
        "div",
        { className: "rounded-md border p-4 mb-4" },
        /*#__PURE__*/ React.createElement(
          "h4",
          { className: "text-sm font-medium mb-3" },
          "Step 3: Age Band"
        ),
        /*#__PURE__*/ React.createElement(
          "p",
          { className: "text-muted-foreground" },
          "Age band: ",
          stepData.age_band || "Not selected"
        )
      ),
      /*#__PURE__*/ React.createElement(
        "div",
        { className: "rounded-md border p-4 mb-4" },
        /*#__PURE__*/ React.createElement(
          "h4",
          { className: "text-sm font-medium mb-3" },
          "Step 4: Profile"
        ),
        /*#__PURE__*/ React.createElement(
          "p",
          { className: "text-muted-foreground" },
          "Display name: ",
          stepData.display_name || "Not provided"
        )
      ),
      /*#__PURE__*/ React.createElement(
        "div",
        { className: "rounded-md border p-4 mb-4" },
        /*#__PURE__*/ React.createElement(
          "h4",
          { className: "text-sm font-medium mb-3" },
          "Step 5: Interests"
        ),
        /*#__PURE__*/ React.createElement(
          "p",
          { className: "text-muted-foreground" },
          interestsCount > 0
            ? `${interestsCount} interest(s) selected`
            : "Not selected"
        )
      ),
      /*#__PURE__*/ React.createElement(
        "div",
        { className: "rounded-md border p-4 mb-4" },
        /*#__PURE__*/ React.createElement(
          "h4",
          { className: "text-sm font-medium mb-3" },
          "Step 6: Ambitions"
        ),
        /*#__PURE__*/ React.createElement(
          "p",
          { className: "text-muted-foreground" },
          ambitionsCount > 0
            ? `${ambitionsCount} ambition(s) selected`
            : "Not selected"
        )
      ),
      /*#__PURE__*/ React.createElement(
        "div",
        { className: "rounded-md border p-4 mb-4" },
        /*#__PURE__*/ React.createElement(
          "h4",
          { className: "text-sm font-medium mb-3" },
          "Step 7: Skills & Projects"
        ),
        /*#__PURE__*/ React.createElement(
          "p",
          { className: "text-muted-foreground" },
          skillsCount > 0
            ? `${skillsCount} skill(s)`
            : "Not added",
          projectsCount > 0 && (
            /*#__PURE__*/ React.createElement(
              "br",
              null
            ),
            /*#__PURE__*/ React.createElement(
              "span",
              null,
              `${projectsCount} project(s) added`
            )
          )
        )
      ),
      /*#__PURE__*/ React.createElement(
        "div",
        { className: "rounded-md border p-4 mb-4" },
        /*#__PURE__*/ React.createElement(
          "h4",
          { className: "text-sm font-medium mb-3" },
          "Step 8: Discovery"
        ),
        /*#__PURE__*/ React.createElement(
          "p",
          { className: "text-muted-foreground" },
          stepData.discover_local && "Local discovery enabled",
          stepData.discover_global && "Global discovery enabled"
        )
      ),
      /*#__PURE__*/ React.createElement(
        "div",
        { className: "pt-6 border-t border-muted-300" },
        /*#__PURE__*/ React.createElement(
          "h4",
          { className: "text-sm font-medium mb-4" },
          "Account Summary"
        ),
        /*#__PURE__*/ React.createElement(
          "ul",
          { className: "space-y-2 text-sm text-muted-foreground" },
          /*#__PURE__*/ React.createElement(
            "li",
            null,
            /*#__PURE__*/ React.createElement(
              "span",
              { className: "font-medium" },
              "Email: "
            ),
            stepData.email || "Pending"
          ),
          /*#__PURE__*/ React.createElement(
            "li",
            null,
            /*#__PURE__*/ React.createElement(
              "span",
              { className: "font-medium" },
              "Age band: "
            ),
            stepData.age_band || "Pending"
          ),
          /*#__PURE__*/ React.createElement(
            "li",
            null,
            /*#__PURE__*/ React.createElement(
              "span",
              { className: "font-medium" },
              "Display name: "
            ),
            stepData.display_name || "Pending"
          ),
          /*#__PURE__*/ React.createElement(
            "li",
            null,
            /*#__PURE__*/ React.createElement(
              "span",
              { className: "font-medium" },
              "Interests: "
            ),
            interestsCount > 0 ? `${interestsCount} selected` : "0 selected"
          ),
          /*#__PURE__*/ React.createElement(
            "li",
            null,
            /*#__PURE__*/ React.createElement(
              "span",
              { className: "font-medium" },
              "Ambitions: "
            ),
            ambitionsCount > 0 ? `${ambitionsCount} selected` : "0 selected"
          )
        )
      ),
      /*#__PURE__*/ React.createElement(
        "div",
        { className: "flex gap-3" },
        /*#__PURE__*/ React.createElement(
          "button",
          {
            type: "button",
            onClick: onBack,
            disabled: isCompleted,
            className: "flex-1 py-3 rounded-md transition-colors duration-300 bg-background text-muted-foreground hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            "aria-label": isCompleted
              ? "Onboarding completed"
              : "Go back to previous step"
          },
          isCompleted ? "Onboarding completed" : "Back"
        ),
        /*#__PURE__*/ React.createElement(
          "button",
          {
            type: "button",
            onClick: () => {},
            className: "flex-1 py-3 rounded-md transition-colors duration-300 bg-primary text-background hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            "aria-label": "Complete onboarding"
          },
          isCompleted ? "Complete" : "Complete onboarding"
        )
      )
    )
  );
}