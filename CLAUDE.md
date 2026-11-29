# MIAU WERK – Project Instructions

## Technology Stack

- Astro
- TypeScript (strict mode)
- Native CSS
- GSAP and ScrollTrigger
- Photo Sphere Viewer
- Photo Sphere Viewer Markers Plugin
- Git and GitHub
- Playwright

## Engineering Principles

- Write clean, maintainable, production-ready code.
- Follow KISS, DRY and YAGNI principles.
- Prefer simple solutions over unnecessary abstractions.
- Use Astro components and native browser APIs.
- Avoid unnecessary dependencies and frontend frameworks.
- Separate presentation, data and application logic.
- Prioritize accessibility, performance and responsive design.
- Consult official documentation before using unfamiliar APIs.
- Do not invent or use deprecated library APIs.

## Mandatory Git Workflow

Git version control is mandatory throughout development.

### Before Implementation

- Check the current branch and Git status.
- Inspect existing changes.
- Preserve all user modifications.
- Create an implementation plan with clearly defined milestones.
- Work on a feature branch, never directly on main.

### During Implementation

- Divide implementation into small, logical steps.
- Create an atomic Git commit after EVERY completed logical step.
- Never implement multiple unrelated features in one commit.
- Never accumulate the entire implementation into one large commit.
- Keep the application in a working state after each commit whenever possible.
- Update the implementation plan as development progresses.

### Before Every Commit

1. Review Git status.
2. Review the changes using git diff.
3. Run relevant type checks, linting, tests and build commands.
4. Fix errors introduced by the current implementation.
5. Stage only relevant files.
6. Review staged changes.
7. Create a descriptive Conventional Commit.

Never commit secrets, credentials, environment files or generated build artifacts.

Never bypass failing checks.

### Commit Messages

Use Conventional Commits in English.

Examples:

- chore: initialize Astro project
- feat(layout): implement base layout
- feat(design-system): define design tokens
- feat(navigation): implement responsive navigation
- feat(home): implement hero section
- feat(motion): implement GSAP animations
- feat(showroom): integrate Photo Sphere Viewer
- feat(showroom): implement material hotspots
- fix(showroom): resolve viewer initialization
- perf(images): optimize kitchen photography
- test(showroom): add interaction tests
- docs: update project documentation

Avoid generic messages such as "update", "changes", "final" or "fixes".

### GitHub Workflow

- Commit after every completed logical implementation step.
- Push completed implementation phases to the active feature branch.
- Keep main stable.
- Do not merge branches without explicit approval.
- Do not force-push or rewrite Git history.
- Do not delete branches without approval.
- Do not discard or overwrite user changes.
- Do not amend existing commits without approval.

## Design Guidelines

- Treat the provided Claude Design as the visual source of truth.
- Preserve typography, spacing, colors and layouts.
- Maintain a premium architectural and editorial aesthetic.
- Avoid generic template aesthetics.
- Implement responsive layouts with careful image composition.
- Use CSS custom properties for design tokens.

## Animation Guidelines

- Use GSAP for coordinated entrance and scroll animations.
- Keep animations subtle, refined and purposeful.
- Prefer opacity and transform.
- Respect prefers-reduced-motion.
- Implement proper animation lifecycle management.
- Avoid scroll hijacking, excessive parallax and unnecessary effects.
- Do not animate every element.

## Virtual Showroom

- Use Photo Sphere Viewer.
- Implement one kitchen with an immersive 360-degree panorama.
- Use spherical coordinates for material hotspots.
- Keep panorama configuration and material data separate from rendering logic.
- Implement custom controls matching the website design.
- Support mouse, touch and keyboard interaction.
- Implement loading and error states.
- Clean up WebGL resources correctly.
- Load viewer dependencies only where required.
- Do not use Matterport or external showroom services.
- Do not use ordinary perspective photographs as full spherical panoramas.

## Testing

Before completing a development phase, execute available validation commands:

- npm run check
- npm run lint
- npm run build
- npm run test

Only execute commands that are configured in the project.

Report missing validation scripts and actual test results accurately.

## Implementation Tracking

Maintain docs/implementation-plan.md with:

- Implementation phases
- Acceptance criteria
- Completed tasks
- Outstanding tasks
- Technical decisions

Update the plan alongside implementation.

## Completion Report

After every major implementation phase, report:

- Completed features
- Current Git branch
- Created commits and commit hashes
- Validation results
- GitHub push status
- Known limitations
- Remaining tasks

A completed implementation step must be reviewed, validated and committed before proceeding to the next logical step.