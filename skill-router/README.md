# Skill Router 2.0

Adaptive, zero-dependency Rust skill & resource router, workflow planner, ecosystem validator, and learning loop CLI.

## Commands

```powershell
# Semantic routing + skill chaining + execution plan
skill-router route "Create a cinematic 60-second promotional video for my AI startup and upload it to Instagram and YouTube" --agent antigravity

# List all 74 skills (51 top-level + nested) and 45 registry resources
skill-router list

# Validate registry parity, frontmatter, 5-agent junctions, and routing tables
skill-router validate

# Run the 20-case routing & chaining benchmark
skill-router benchmark

# Detect overlapping skills and missing capability areas
skill-router duplicates
skill-router gaps

# Adaptive learning loop (Observe -> Evaluate -> Learn)
skill-router record --task "Promo video" --skills "taste-skill,video-production,video-editing,social-publisher" --agent antigravity --outcome success --duration-ms 4200
skill-router learn

# Approval-gated evolution
skill-router evolve propose --title "Boost ffmpeg pipeline" --rationale "Observed 3 successes" --change "Increase video-editing weight"
skill-router evolve list
skill-router evolve approve <proposal-file>
```

## Build & Test

```powershell
cargo +stable test
cargo +stable build --release
Copy-Item -Force target\x86_64-pc-windows-gnu\release\skill-router.exe "$env:USERPROFILE\.local\bin\skill-router.exe"
```
