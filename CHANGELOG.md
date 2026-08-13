# Changelog

All notable changes to this project are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-08-13
### Added
- Initial production release of the Personalized Home & Room Interior Design Agent Skill.
- Chain-of-thought router with 11 specialized sub-advisors: personalization, style,
  color-palette, space-planning, lighting, material, budget, accessibility,
  sustainability, evidence-based-design, biophilic-design.
- Deterministic Node.js handlers (zero external dependencies) for every advisor.
- JSON Schema Draft 7 subset validator (`scripts/lib/validate.js`) covering every
  config file and every advisor input/output.
- 10-event hook lifecycle with dispatcher (`hooks/lib/dispatcher.js`).
- `tools/registry.json` binding every advisor to its handler, schema, and references.
- `references/` with 12 domain knowledge files (design-principles, color-theory,
  space-planning, lighting-design, material-and-finishes, accessibility-and-ergonomics,
  sustainable-design, personalization-decision-framework, style-catalog,
  evidence-based-design, biophilic-design, agent-architecture).
- `scripts/lib/citations.js` with 40+ peer-reviewed citations attached to every
  advisor output as `citations` and `citationsBibliography`.
- `RESEARCH-PAPER-KNOWLEDGE-BRAIN.md` mapping 28+ papers to advisor usage.
- 89-test suite across four runners (scripts, hooks, research, benchmark), all green.
- Open-source artifacts: LICENSE (MIT), CHANGELOG.md, CONTRIBUTING.md, .gitignore,
  package.json.

### Operationalized methodologies
- 60-30-10 color rule with LRV estimation and 5 color schemes.
- Layered ambient + task + accent lighting with Kelvin/lumens/CRI matrix.
- Anthropometric space planning with focal-point orientation and clearance checks.
- Tiered budget allocation (essentials / upgrades / splurge) with affordability flag.
- Weighted-sum MCDA with deterministic tie-breaking.
- Universal-design checklists for aging-in-place, wheelchair user, low-vision,
  sensory-friendly, multi-gen.
- Sustainability overlay with low-VOC, FSC, OEKO-TEX, Energy Star, FloorScore.
- Room audit scoring observations against the seven design elements and principles.
- Evidence-based design interventions (Ulrich 1984, Kaplan 1995, Allen 2016).
- Biophilic patterns (Browning 2014, Kellert 2008) with budget/exposure filters.

## [Unreleased]
Nothing yet.
