# Tidy Labs — Visual Identity & Asset Integration

## Role

Act as a senior brand designer, UI/UX designer, design system engineer, and frontend developer.

Enhance the existing Tidy Labs platform using the supplied visual identity, mascot artwork, icon sheets, educational illustrations, commercial illustrations, and decorative assets.

Do not rebuild the platform or modify its fundamental product architecture unnecessarily.

## Objective

Create a distinctive, consistent, approachable and professional visual identity across the Tidy Labs website, learning roadmaps, Quarto books, products and services.

The visual identity should resemble a modern illustrated scientific notebook combined with a high-quality technical documentation platform.

## 1. Brand identity

Brand: Tidy Labs.

Tagline: Learn. Build. Prove. Grow.

Personality:
- Curious.
- Analytical.
- Friendly.
- Practical.
- Trustworthy.
- Human-centered.
- Scientifically rigorous.

Use the supplied three-bar brand symbol and wordmark as the logo design reference.

Reconstruct the final logo as clean vector artwork rather than embedding the entire raster brand sheet.

Create primary, stacked, monochrome, inverse and symbol-only variants.

Maintain consistent proportions and clear space.

## 2. Mascot identity

The mascot is named Tidy.

Tidy is a friendly green gecko with a warm yellow underside, subtle green spots, expressive eyes, round glasses and a curved tail.

Preserve the mascot's visual identity across illustrations.

Use colored-pencil and subtle watercolor textures, soft natural colors and graphite outlines.

The mascot represents curiosity, critical thinking, exploration and continuous learning.

Avoid making the mascot overly childish or using it in every interface component.

Create reusable mascot variants:
- Portrait.
- Reading.
- Coding.
- Thinking.
- Exploring.
- Validating.
- Collaborating with AI.
- Presenting.
- Celebrating.
- Resting.

## 3. Design tokens

Use the following visual palette:

- Forest green: #245B43
- Gecko green: #83A879
- Paper: #FAF7EF
- Graphite: #34332E
- Lavender: #B49AD7
- Sky blue: #8CB6D9
- Amber: #E5B76D
- Rose: #D99BAA

Use forest green for primary actions and brand identity.

Use pastel colors for learning categories, illustration accents and supporting visual elements.

Do not assume pastel colors provide sufficient text contrast. Verify accessibility and create darker semantic variants where necessary.

Implement centralized CSS design tokens compatible with the existing design system.

## 4. Typography

Use Inter for application interfaces.

Use Source Serif 4 for editorial headings and selected reading experiences.

Use JetBrains Mono for code.

Preserve comfortable reading widths and appropriate line heights.

Use responsive typography and avoid excessive font variations.

## 5. Asset preparation

Inspect all supplied asset sheets.

Extract individual artwork into separate files.

Do not display an entire asset sheet as a single website component.

For each extracted asset:
- Remove unwanted surrounding artwork.
- Preserve the original illustration quality.
- Verify whether the background is genuinely transparent.
- Remove checkerboard patterns if they are baked into the artwork.
- Preserve intentional paper textures.
- Trim unnecessary whitespace.
- Export appropriate responsive image sizes.
- Optimize file size.
- Use consistent descriptive filenames.

If an asset cannot be extracted cleanly, flag it for individual regeneration instead of shipping a damaged crop.

Maintain an asset manifest containing asset ID, category, path, dimensions, format, intended usage, accessibility description and version.

## 6. Icon system

Maintain two complementary icon systems.

Functional icons:
- Use Lucide SVG icons.
- Use consistent stroke widths.
- Support currentColor.
- Support light and dark themes.
- Use functional icons for navigation, buttons, search, copy, download, settings and accessibility controls.

Illustrated icons:
- Use the supplied colored-pencil artwork.
- Use for learning categories, competencies, feature cards, book collections and commercial offerings.
- Maintain consistent visual proportions.
- Use hexagonal badges for competency categories.

Do not use detailed raster illustrations as tiny functional controls.

## 7. Homepage integration

Use a prominent Tidy mascot illustration in the hero section.

The hero should communicate learning, statistics, analytics, reproducible code and AI collaboration.

Keep headline, description and primary actions as accessible HTML rather than embedding text into illustrations.

Use illustrated icons for the main learning paths:
- Data Analytics.
- Machine Learning.
- Data Products & Automation.

Use separate commercial illustrations for:
- Digital products.
- Courses and workshops.
- Consultation.
- Implementation services.

Add subtle botanical and pencil-stroke decorations around selected section boundaries.

Keep the homepage visually balanced and avoid decorative clutter.

## 8. Roadmap integration

Create a visual learning journey using the illustrated hiking mascot, milestone pins, winding paths and subtle landscape elements.

Render actual roadmap nodes and progress states using HTML, CSS or SVG.

Do not use a static roadmap image as the interactive navigation.

All milestone labels, relationships and progress states must be generated from actual curriculum metadata.

Support:
- Published.
- Planned.
- In development.
- Not started.
- In progress.
- Completed.

Separate content publication status from individual learner progress.

Use text labels and symbols in addition to color.

Provide an accessible list alternative.

## 9. Book and chapter integration

Use the supplied educational illustrations selectively for book covers, chapter introductions and conceptual explanations.

Create reusable learning callout components:
- Business Ask.
- AI Copilot.
- Fundamental Check.
- Manual R Execution.
- Business Memo.
- Common Mistake.
- Practice.
- Key Takeaway.

Assign an appropriate icon and semantic visual style to each component.

Use the mascot for occasional guidance, encouragement and explanation.

Do not add large decorative images to every subsection.

Keep the Quarto reading experience focused, accessible and performant.

Unify typography, brand colors and navigation between the main website and Quarto books.

## 10. Statistical visualizations

Decorative illustrations may contain symbolic charts.

However, all charts used to teach statistical concepts or support numerical claims must be generated from actual data using reproducible R code.

Never substitute AI-generated illustrations for statistically accurate plots.

Preserve axes, scales, distributions, quartiles, sample sizes, labels and numerical accuracy.

Use the brand palette where appropriate without sacrificing scientific clarity or accessibility.

## 11. Commercial pages

Use illustrations to communicate the purpose of each offering.

Digital products:
- Source code package.
- Dashboard starter kit.
- Automated reporting workflow.

Services:
- One-on-one consultation.
- Group consultation.
- Workshop.
- Custom implementation.

Decorative artwork must not imply that an unfinished product is available for purchase.

Do not fabricate product screenshots, testimonials, customer logos or certifications.

Use actual screenshots for real product demonstrations.

## 12. System states

Create consistent illustrated states for:
- Empty search results.
- Page not found.
- Coming soon.
- No learning progress.
- Chapter completion.
- Successful inquiry submission.

Use concise, helpful text and a clear next action.

Never display a success state before an action has actually succeeded.

## 13. Decorative system

Use small reusable assets:
- Botanical leaves.
- Pencil underlines.
- Hand-drawn arrows.
- Sparkles.
- Gecko footprints.
- Abstract pastel shapes.
- Paper textures.
- Notebook-style dividers.

Decorations should establish atmosphere without competing with content.

Avoid large background images behind technical text.

Mark purely decorative images with empty alternative text.

Prevent decorative elements from blocking pointer events or keyboard navigation.

## 14. Reusable components

Create or enhance reusable components for:
- BrandLogo.
- MascotIllustration.
- IllustratedIcon.
- CompetencyBadge.
- RoadmapNode.
- LearningCallout.
- BookCover.
- ProductIllustration.
- ServiceIllustration.
- DecorativeAccent.
- EmptyState.

Use the existing framework and component conventions.

Do not introduce an additional frontend framework solely for asset integration.

## 15. Performance and accessibility

Use SVG for logos and simple icons.

Use optimized WebP or AVIF for detailed illustrations, with appropriate fallbacks where necessary.

Provide image dimensions to prevent layout shifts.

Use responsive image sources.

Prioritize the main hero image when it is the largest contentful element.

Lazy-load noncritical illustrations.

Do not load all mascot poses on every page.

Ensure meaningful alternative text for informative artwork.

Support dark mode and reduced motion.

Target WCAG 2.2 AA.

Measure actual performance before and after integration.

## 16. Implementation sequence

Phase 1:
- Audit existing assets and components.
- Prepare the logo and design tokens.
- Establish the asset manifest.

Phase 2:
- Prepare individual mascot illustrations.
- Integrate the homepage hero and learning cards.
- Establish the functional icon system.

Phase 3:
- Integrate competency badges and roadmap illustrations.
- Enhance book covers and chapter callouts.

Phase 4:
- Integrate commercial illustrations.
- Implement system states and decorative elements.

Phase 5:
- Optimize images.
- Test desktop, tablet and mobile layouts.
- Test dark mode and accessibility.
- Verify performance and broken asset references.

## 17. Acceptance criteria

- Consistent logo usage across the platform.
- Consistent mascot identity.
- No visible checkerboard backgrounds or damaged asset crops.
- No broken image references.
- Clear distinction between functional and illustrated icons.
- Responsive artwork without clipping or distortion.
- Accurate statistical learning graphics.
- Accessible interactive controls.
- Consistent main website and Quarto styling.
- No unnecessary infrastructure or dependencies.
- Documented asset inventory.
- Before-and-after screenshots.
- Actual accessibility and performance test results.

Begin by auditing the existing repository and supplied artwork.

Present an asset-to-component mapping before making major visual changes.

Preserve existing working functionality, published educational content and URLs.