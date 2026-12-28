# Orbit UI/UX Redesign Implementation Plan

## Design Direction
- Palette: warm off-white ground (#F6F5F0), ink (#1A1E1A), muted sage accent (#7C8F6B)
- Typography: Inter for body, Playfair Display for display headings
- Spacing: 4px base unit
- Border radius: 12px (cards), 24px (modals), 9999px (pills)
- Shadows: subtle, layered
- Motion: purposeful, restrained, respects prefers-reduced-motion

## Design System Components (to create in app/components/ui/)
- Button (primary, secondary, ghost, destructive)
- Card (default, elevated, interactive)
- Input, Textarea, Select
- Modal, Dialog, Sheet
- Dropdown, Popover, Tooltip
- Toast, Notification
- Skeleton, Spinner, EmptyState
- Avatar, Badge, Chip, Tag
- Navigation (TopNav, SideNav, MobileNav, TabBar)
- Layout (Container, Stack, Grid)
- Typography (Heading, Text, Label, Caption)

## Pages to Redesign
1. Home (/)
2. Sign-in (/sign-in)
3. Onboarding (9 steps + completion + profile)
4. Discover (/discover) - most important
5. Messages (/messages)
6. Circles detail (/circles/[id])
7. Error boundary

## Execution Order
Phase 1: Design tokens + global styles
Phase 2: Shared UI components
Phase 3: Layout + Navigation
Phase 4: Home + Sign-in
Phase 5: Onboarding
Phase 6: Discover (incl. Elsewhere globe)
Phase 7: Messages + Circles
Phase 8: Polish, responsive, motion
Phase 9: Test + build + audit