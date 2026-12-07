# Tidy Labs — MVP Development Specification

## 1. Role and objective

Act as a senior product designer, UI/UX specialist, software architect, and full-stack engineer.

Build the next generation of Tidy Labs (tidylabs.id), a lean, content-first and revenue-ready learning platform for data analytics, statistics, machine learning, and AI.

Use the attached visual mockup as the design reference and the Tidy Labs Product & Engineering Blueprint as the product specification.

The platform must prioritize:

- Audience growth and educational value.
- Excellent reading and learning experiences.
- Reproducible technical content.
- Early revenue generation.
- Minimal infrastructure and maintenance.
- Extensibility for future product development.

Do not build a full LMS or talent marketplace during the MVP.

## 2. Brand identity

Brand: Tidy Labs

Tagline: Learn. Build. Prove. Grow.

Core philosophy: Understand the fundamentals, build practical solutions, validate results, and collaborate intelligently with AI.

### Mascot

Replace the penguin mascot in the reference mockup with the Tidy Labs lizard mascot.

The mascot should have:

- A friendly, curious and slightly humorous personality.
- A recognizable green lizard silhouette.
- Hand-drawn colored-pencil textures.
- Soft, natural colors.
- Simple, expressive features.
- Consistent proportions and visual identity.
- A hexagonal icon variation for branding.

The mascot should feel like an intelligent learning companion, not a children's cartoon character.

Use the original mascot artwork as the primary visual reference when available.

Penguins may still appear in statistical examples using the Palmer Penguins dataset, but they are not the brand mascot.

## 3. Visual design direction

Create a modern editorial learning platform inspired by:

- roadmap.sh for structured learning paths.
- R for Data Science for technical reading experiences.
- Duolingo for approachable learning progression.
- Stripe documentation for navigation and code presentation.
- Modern digital storefronts for products and services.

Follow the attached mockup's overall composition, spacing, navigation and component hierarchy.

Use an approachable, professional and visually consistent design.

### Design tokens

- Primary: #6339D6
- Primary light: #EEE8FA
- Background: #FAFAFC
- Surface: #FFFFFF
- Primary text: #182033
- Secondary text: #667085
- Border: #E5E7EB
- Success: #15966A
- Mascot green: #83A879
- Warm illustration background: #FAF7EF

Use CSS variables or centralized design tokens rather than hardcoded colors throughout components.

### Typography

- Interface: Inter or Geist.
- Editorial headings: Source Serif 4 or Fraunces where appropriate.
- Code: JetBrains Mono.
- Comfortable chapter reading width of approximately 65–80 characters.

### UI principles

- Mobile-first responsive layouts.
- Generous whitespace.
- Clear visual hierarchy.
- Subtle borders and shadows.
- Consistent iconography using Lucide.
- Accessible color contrast.
- Keyboard-accessible navigation.
- Light and dark reading modes.
- Minimal animation with reduced-motion support.

Avoid excessive gradients, decorative cards, oversized headings, unnecessary gamification and generic AI-generated SaaS aesthetics.

## 4. Information architecture

Implement the following primary navigation:

- Learn
- Products
- Services
- Resources

Include Talent as a future-facing informational page only if appropriate.

### Public routes

- `/` — Homepage
- `/learn` — Learning hub
- `/learn/roadmaps` — Learning path directory
- `/learn/roadmaps/[slug]` — Individual roadmap
- `/books` — Book library
- `/books/[book]/` — Book overview
- `/books/[book]/[chapter]` — Chapter reader
- `/labs` — Practical learning labs
- `/courses` — Courses and workshops
- `/products` — Digital product catalog
- `/products/[slug]` — Product details
- `/services` — Professional services
- `/services/consultation` — Individual and group consultations
- `/services/implementation` — Implementation services
- `/resources` — Free resources
- `/about` — About Tidy Labs
- `/contact` — Contact and inquiries

Include privacy, terms, refund, licensing and support policy pages before accepting payments.

## 5. Homepage requirements

Build the homepage using the following sections.

### Navigation

- Tidy Labs logo.
- Primary navigation.
- Search.
- Start Learning button.
- Responsive mobile menu.

### Hero

Headline:

Build Practical Data & AI Skills.

Supporting copy:

Learn statistics, data analytics, and AI through structured roadmaps, reproducible code, and real-world projects.

Primary CTA: Start Learning Free.

Secondary CTA: Explore Roadmaps.

Hero illustration:

A friendly Tidy Labs lizard sitting beside a laptop displaying a statistically accurate R visualization, with books and subtle data-related illustrations.

### Value propositions

- Structured roadmaps and books.
- Real, executable code.
- AI-ready analytical workflows.
- Practical projects and professional skills.

### Learning roadmaps

Display:

1. Data Analytics — Active.
2. Machine Learning — Planned.
3. Data Products & Automation — Planned.

Each roadmap card includes its description, level, published content availability, expected outcomes and CTA.

Do not fabricate chapter counts or completion statistics.

### Featured learning content

Display the flagship book:

Modern Analytics Workflow — Statistical Thinking in the Age of AI.

Include recently published chapters and educational illustrations.

### Products and services

Display clear entry points for:

- Courses and workshops.
- Individual and group consultation.
- Dashboard and reporting source code.
- Workflow automation products.
- Custom implementation services.

### Footer

Include navigation, social links, contact information, newsletter signup if configured, and policy pages.

## 6. Roadmap experience

Create a reusable, data-driven roadmap component.

The roadmap should support:

- Sequential milestones.
- Prerequisite relationships.
- Optional learning branches.
- Learning objectives.
- Related books, chapters and labs.
- Published, planned and in-development statuses.
- Estimated learning duration.
- Local progress tracking.
- Continue learning action.
- Visual roadmap and accessible list views.

Do not lock published lessons behind previous milestones.

Progress should represent actual learner-marked completion, not invented activity.

Store anonymous learning progress locally during the MVP.

### Initial Data Analytics roadmap

1. Analytical Mindset.
2. Understanding Data.
3. Data Cleaning & Preparation.
4. Exploratory Data Analysis.
5. Statistical Reasoning.
6. Business Analytics & Communication.
7. Vibes & Agentic Analytics.
8. Practical Capstone Project.

Integrate AI collaboration throughout the roadmap, not exclusively in the final module.

Map existing Modern Analytics Workflow chapters to these competencies without unnecessarily rewriting or duplicating content.

## 7. Book and chapter reader

Create a documentation-quality reading experience.

Desktop layout:

- Left sidebar: book contents.
- Center: chapter content.
- Right sidebar: on-page table of contents.

Mobile layout:

- Collapsible book navigation.
- Single-column reading area.
- Accessible chapter contents.
- Previous and next chapter navigation.

### Chapter template

Support:

- Chapter title and description.
- Learning objectives.
- Business question.
- Visual intuition.
- Fundamental concepts.
- Practical implementation.
- Common analytical mistakes.
- AI collaboration.
- Validation.
- Exercises.
- Key takeaways.
- Related lessons and products where genuinely relevant.

Preserve the existing Modern Analytics Workflow teaching methodology:

1. The Business Ask.
2. The AI Copilot.
3. The Fundamental Check.
4. Manual R Execution.
5. The Business Memo.

### Code experience

- Syntax highlighting.
- Copy code button.
- Optional code folding.
- Clear package requirements.
- Actual computed output.
- Downloadable R scripts or QMD notebooks.
- Dataset documentation.
- Reproducibility instructions.
- Last-tested information generated by the build pipeline.

Do not display fabricated outputs or claim that unexecuted code has been tested.

## 8. Technical architecture

Recommended starting architecture:

- Astro for the public website.
- Tailwind CSS for the design system.
- React or Svelte islands only where interactivity is necessary.
- Quarto for computational books and technical chapters.
- R and knitr for statistical computation.
- renv for reproducible R dependencies.
- YAML or JSON for curriculum metadata.
- Pagefind for static search.
- Browser local storage for anonymous progress.
- GitHub Actions for CI/CD.
- Managed static hosting.

Before adopting this stack, audit the existing repositories and determine whether the current architecture can satisfy the same requirements with less migration effort.

Do not replace working infrastructure without a documented justification.

Use static-first rendering. Introduce server-side capabilities only where required.

Keep the architecture modular, but do not create microservices.

## 9. Repository structure

Proposed structure:

```text
tidy-labs/
  apps/
    web/
      src/
        components/
        layouts/
        pages/
        styles/
        lib/
      public/
  content/
    roadmaps/
    competencies/
    products/
    services/
  books/
    modern-analytics/
      _quarto.yml
      index.qmd
      chapters/
      R/
      tests/
      renv.lock
  assets/
    brand/
    mascot/
    illustrations/
    datasets/
  scripts/
  tests/
  docs/
    product/
    architecture/
    decisions/
  .github/
    workflows/
```

Adapt this structure to the existing repository when appropriate.

Maintain a single authoritative source for each lesson. Avoid manually duplicating Quarto content into Astro pages.

Validate the integration with one representative chapter before migrating the complete book.

## 10. Curriculum and content model

Define stable identifiers for:

- Learning paths.
- Books.
- Modules.
- Lessons.
- Labs.
- Competencies.
- Products.
- Services.

Each lesson should include structured metadata:

```yaml
id: statistics-distributions
title: Beyond the Average
book: modern-analytics
level: beginner
status: published
language: id
duration_minutes: 15
competencies:
  - statistics.distributions
  - statistics.variability
prerequisites:
  - data-types
  - central-tendency
tools:
  - R
  - ggplot2
```

Validate metadata schemas and prerequisite references during the build.

Support multiple books and learning paths without duplicating shared learning resources.

Use Indonesian as the initial teaching language, retaining appropriate English technical terminology. Design the content architecture to support future translations.

## 11. Reproducible R publishing

Implement a build pipeline that:

1. Restores the declared R package environment.
2. Executes published computational chapters.
3. Runs statistical assertions and automated tests.
4. Generates plots and outputs.
5. Renders Quarto content.
6. Builds the Astro website.
7. Indexes published content.
8. Checks links and assets.
9. Runs browser and accessibility tests.
10. Deploys only after required checks pass.

Use fixed random seeds when necessary.

Keep dataset provenance and package versions documented.

Statistical visualizations must be generated from actual data. Decorative illustrations may use artistic styling, but must not replace accurate statistical geometry.

## 12. Commerce MVP

Implement a small, founder-managed digital product catalog.

Initial product categories:

- Dashboard starter kits.
- Automated reporting workflows.
- Analytics project templates.
- Agentic analytics starter kits.

Each product page must support:

- Product description.
- Screenshots or demo.
- Technical requirements.
- Included files.
- Version information.
- License.
- Price.
- Support policy.
- Purchase CTA.

Use an established hosted checkout or commerce provider compatible with the target Indonesian market.

Do not implement custom payment processing.

Ensure paid files cannot be accessed through public static asset URLs. Use provider-managed delivery or verified entitlements and expiring download links.

## 13. Courses and professional services

Support:

- One-on-one consultations.
- Group consultations.
- Live workshops.
- Cohort courses.
- Corporate training.
- Dashboard implementation.
- Reporting automation.
- Analytics workflow assistance.
- Ongoing support.

Each offering should describe the target audience, scope, deliverables, duration, prerequisites, pricing or quotation process, and next action.

Integrate existing scheduling, payment and meeting providers where possible.

Use a structured service inquiry form with server-side validation, spam protection and privacy-conscious data collection.

Do not build a custom scheduling engine or video platform.

## 14. Future capabilities

Prepare the architecture for future expansion, but do not implement these systems during the MVP:

- User accounts and synchronized progress.
- Course enrollment management.
- Project submissions.
- Public professional portfolios.
- Competency assessments.
- Verified competency reports.
- Full-time, part-time and freelance job postings.
- Employer accounts.
- Talent discovery.
- Recruitment workflows.
- Third-party educators and product sellers.

Use a shared competency taxonomy to connect lessons, future assessments, portfolio evidence and job requirements.

Do not present experimental competency scores as validated professional credentials.

## 15. SEO, accessibility and performance

Implement:

- Semantic HTML.
- Descriptive page titles and metadata.
- Canonical URLs.
- XML sitemap.
- Social sharing metadata.
- Appropriate structured data.
- Responsive images.
- Lazy loading for noncritical assets.
- Keyboard navigation.
- Visible focus indicators.
- Accessible code blocks.
- Meaningful image descriptions.
- WCAG 2.2 AA as the accessibility target.

Preserve existing indexed URLs where possible and establish redirects for migrated pages.

Target strong Core Web Vitals and verify performance using actual measurements.

## 16. Security and quality

- Never expose credentials or API keys.
- Validate external input on the server.
- Keep payment verification server-side or provider-managed.
- Protect private downloads.
- Minimize personal data collection.
- Document third-party integrations.
- Use dependency lockfiles.
- Test critical user journeys.
- Maintain rollback instructions.
- Do not deploy without approval.

## 17. Development sequence

Phase 0 — Repository audit and architecture decisions.

Phase 1 — Design tokens, navigation and shared components.

Phase 2 — Homepage, roadmap directory and roadmap detail.

Phase 3 — Book library, chapter reader and Quarto integration.

Phase 4 — Products, courses, consultation and service pages.

Phase 5 — Search, local progress and commercial integrations.

Phase 6 — Testing, accessibility, migration and deployment preparation.

Implement each phase as a small, reviewable increment.

## 18. MVP acceptance criteria

The MVP is ready when:

- Visitors can browse learning paths without registering.
- Published chapters are accessible on desktop and mobile.
- Roadmaps are generated from structured metadata.
- Learning progress persists locally.
- Published R examples execute successfully in the declared environment.
- Code can be copied and practical resources downloaded.
- Visitors can search published content.
- Customers can purchase at least one real digital product.
- Visitors can book consultations or submit service inquiries.
- Courses and workshops have a clear registration process.
- Existing content and important URLs are preserved.
- Required automated tests pass.
- No unfinished future features are presented as operational.

## 19. Agent operating instructions

Before implementation:

1. Inspect the existing codebase.
2. Read the product blueprint and visual reference.
3. Identify reusable content, assets and infrastructure.
4. Document architectural alternatives and trade-offs.
5. Produce an implementation backlog with acceptance criteria.
6. Identify decisions requiring founder approval.

During implementation:

- Work incrementally.
- Maintain product and architecture documentation.
- Record important decisions in architecture decision records.
- Avoid unnecessary dependencies.
- Run tests and report actual results.
- Preserve existing working features.
- Do not invent product content, customer reviews, prices or credentials.
- Ask for approval before destructive migrations or production deployment.

Start by producing the repository audit, architecture proposal, page inventory, component inventory and prioritized MVP implementation plan.

Do not begin a full rewrite before the proposed approach has been reviewed.