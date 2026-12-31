# skill-router

Zero-dependency Rust CLI that tells coding agents which skill(s) and registry resources to load for a task, enforces the max-3-skills rule, detects unsupported game-engine gaps, and validates the five-agent skill mirrors.

## Usage

```powershell
# Route a task (human-readable or JSON)
skill-router route "Build a landing page hero with GSAP text entrance and Three.js floating object"
skill-router "Check my UI for generic AI-generated patterns" --json

# List all installed skills (including nested sub-skills) and registry resources
skill-router list

# Validate registry parity, skill frontmatter, 5-agent junctions, and routing tables
skill-router validate

# Run the built-in 16-case routing benchmark
skill-router benchmark
```

## Build & test

```powershell
cargo +stable test --target x86_64-pc-windows-gnu
cargo +stable build --release --target x86_64-pc-windows-gnu
Copy-Item -Force target\x86_64-pc-windows-gnu\release\skill-router.exe "$env:USERPROFILE\.local\bin\skill-router.exe"
```

## Live data sources

- `RESOURCE-REGISTRY.json` (workspace root; checked for parity with `~/.ai-global/RESOURCE-REGISTRY.json`)
- `GLOBAL-AGENT-POLICY.md` (`Trigger -> skill ID` table)
- `game-animation-knowledge/metadata.json` (verified engine/technique list for gap detection)
- `~/.agents/skills/*/SKILL.md` (including nested sub-skills)
- Agent skill mirrors: OpenCode, Cursor, Codex, Cline, Antigravity
