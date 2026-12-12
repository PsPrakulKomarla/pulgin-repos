# Bang Motion — OpenCode Integration

**Status:** integrated 2026-11-19 · **Skill ID:** `bang-motion` · **Upstream:** <https://github.com/bangtutorial/bang-motion> · **License:** MIT © 2026 Bang Tutorial

This document records how Bang Motion is installed, discovered, routed and validated inside OpenCode only. Cursor, Codex, Cline and Antigravity configurations were **not** touched.

---

## 1. Installation location

| Item | Path |
|---|---|
| Canonical clone (source of truth) | `C:\Users\prakul\Desktop\pulgin repos\bang-motion` |
| Remote | `https://github.com/bangtutorial/bang-motion.git` |
| Commit | `c1aa65e921c970d858705fcb4a53a8294d1a4131` (`main`, clean, 0 local changes) |
| Version | v1.19.0 (2026-09-15) |
| Installed skill | `C:\Users\prakul\.config\opencode\skills\bang-motion\` |
| **Entry point** | `C:\Users\prakul\.config\opencode\skills\bang-motion\SKILL.md` |
| Backup of pre-edit SKILL.md | `C:\Users\prakul\.config\opencode\skill-backups\SKILL.md.bak-20261119-073435` |

Installed as a **copy, not a junction/symlink**, because the description was locally augmented (see §2). A junction would have dirtied the upstream working tree.

**File parity:** 45/45 files SHA-256 identical to the clone at install time. `SKILL.md` is the single intentional delta (description only). All 22 supporting files referenced by `SKILL.md` — `references/`, `scripts/`, `assets/`, `docs/` — were copied and verified; the skill was **not** installed as a bare `SKILL.md`.

## 2. Skill identity and description

- **ID:** `bang-motion` (matches frontmatter `name`, directory name, registry key, routing rule — one ID everywhere, no duplicates across `~/.config/opencode/skills`, `~/.agents/skills`, `~/.claude/skills`).
- **Frontmatter:** `name`, `description`, `license: MIT`, `metadata` (author, author_url, version, homepage) — all present and valid.
- **Description augmentation:** upstream's description is Indonesian-only. The installed copy replaces just the `description:` scalar with an English `>-` folded block adding explicit **ACTIVATE** criteria (cinematic openers, promo/product-launch videos, SaaS demos, kinetic typography, brand bumpers, explainers, camera-driven graphics, browser video, "looks like a PPT" complaints) and **DO-NOT-ACTIVATE** criteria (React transitions, hover animations, UI micro-interactions, backend-only tasks, static graphics, pure 3D modelling), while **retaining the upstream Indonesian triggers** and pointing interface animation → `motion-anything`, 3D/rendering → Graphics-Intelligence, refinement → `unslop`/`taste-skill`/`impeccable`.
- **Workflow untouched:** the body — including the approval gate (**approved style brief + user-approved rundown before any code**) — is byte-identical to upstream.
- **Attribution preserved:** `author: Bang Tutorial`, `author_url`, `homepage`, `version: "1.19.0"`, `license: MIT`, and the root `LICENSE` file all carried over.

## 3. Native discovery configuration

**No `skills` key was added to `opencode.jsonc` — and none is needed.**

`~/.config/opencode/skills` is an OpenCode **built-in default skill source** (precedence 4 of 6). Evidence: `assemblyai` and `codebase-memory` exist *only* in that directory and are live in this session; after the bang-motion copy landed, a live system-update listed `bang-motion` with no restart and no config change. Adding a `skills` key pointing at that same directory would be redundant, and pointing it elsewhere would have changed source precedence and risked drift against the other five sources.

| Check | Result |
|---|---|
| `skills` key in `opencode.jsonc` | absent (correct — built-in default applies) |
| Skill sources found | 20 skill dirs in the default source at validation time |
| `permission` block restricting `skill` | none — the `skill` action is unrestricted |
| MCP servers | unchanged: `codebase-memory-mcp`, `assemblyai-docs` |
| Provider / API keys | unchanged: `omniroute` intact, key still `{env:OMNIROUTE_API_KEY}` |
| Packages installed | none |
| **`opencode.jsonc` modified?** | **No — file left byte-for-byte as found** |

Hot-reload: OpenCode hot-reloads skills; both the description edit and the new install surfaced via live system-update without restarting.

## 4. Routing conditions

Added to `C:\Users\prakul\.config\opencode\AGENTS.md` only (backup: `AGENTS.md.bak-20261114-221635`). Two additions:

1. **Table row** in `## Skill routing`:
   `| Cinematic motion graphics / promo videos / kinetic typography | `bang-motion` |`
2. **Section `### Cinematic motion graphics (bang-motion)`**: load `bang-motion` for cinematic motion graphics, animated promo content, product videos, kinetic typography or browser-based video experiences and follow its complete (approval-gated) workflow; prefer `motion-anything` for ordinary interface animation; Graphics-Intelligence for 3D/rendering architecture; `unslop`/`taste-skill`/`impeccable` for visual refinement; **do not load all skills unnecessarily**.

**Activate:** cinematic openers · promotional/product-launch videos · SaaS product demos · kinetic typography · brand bumpers/idents · animated explainers (16:9/9:16) · continuous camera-driven motion graphics · browser-based video experiences · MP4 rendering · "looks like a PPT" complaints.

**Do not activate:** ordinary React/component transitions · simple hover animations · basic UI micro-interactions · backend-only tasks · static graphics · pure 3D modelling with no video objective.

Per the task's strict rule, **no other agent instruction file was modified.**

## 5. Dependencies

- **Runtime:** a modern browser only. GSAP/fonts load from CDN; deliverables must be single-file, double-click runnable.
- **Optional tooling** (never required to *watch* a deliverable): Python (`scripts/serve.py`), Node (`scripts/export-frames.mjs`, `snap.mjs`), ffmpeg, puppeteer.
- **No npm packages installed. No provider, API-key or MCP changes.**
- **Overlapping/companion skills:** `motion-anything` (interface animation — preferred there), `ai-ui-ux-motion-engine` (cinematic landing pages), Graphics-Intelligence / `game-animation-knowledge` (3D & rendering architecture — resource, not a skill), `unslop`/`taste-skill`/`impeccable` (visual refinement), GSAP family (`gsap-*`) for library-specific questions.

## 6. Resource registry integration

Both registries updated **in place** — no new registry created, no entries deleted:

| File | Before | After | Lines removed |
|---|---|---|---|
| `C:\Users\prakul\Desktop\pulgin repos\RESOURCE-REGISTRY.json` | 35 entries | **36** | 0 |
| `C:\Users\prakul\.ai-global\RESOURCE-REGISTRY.json` | 35 entries | **36** | 0 |

The new `bang-motion` entry carries: name/path, repository URL, canonical source path, OpenCode skill path, skill entry point + ID, dependencies, license (MIT + attribution note), activation conditions (`useWhen`), exclusion conditions (`doNotUseWhen`), `overlaps` (related skills), and `verification` (evidence). Both files remain valid JSON, byte-identical to each other, 2-space indent, CRLF, no BOM. Backups: `RESOURCE-REGISTRY.json.bak-20261119-073930` (both locations).

## 7. Runtime test results

Static checks are produced by `validate_opencode_bang_motion.js`. The tests below are runtime observations; **nothing here is inferred from static state.**

| Test | Scope | Result | Evidence |
|---|---|---|---|
| **A — Discovery** | runtime | **PASSED** | Live system-update after install listed `bang-motion` in the available skills; no restart required. |
| **B — Loading** | runtime | **PASSED** | `skill(bang-motion)` returned the actual SKILL.md body; base dir `C:\Users\prakul\.config\opencode\skills\bang-motion`; `skill_files` sample returned. |
| **C — Supporting files** | runtime (filesystem via Node) | **PASSED** | 22/22 referenced files accessible and non-empty in the *installed* copy; `references/architecture.md` (7,707 chars), `scripts/serve.py` (878 chars), `assets/starter-opener.html` (30,992 chars) actually read; 0 absolute paths, 0 `../` escapes. |
| **D — Activation** | runtime (fresh session) | **PASSED** | Task: *"Create a 15-second cinematic promotional opener for an AI technology product."* Fresh session reported `bang-motion` present in its skill catalog (`id="bang-motion"`), then **called the `skill` tool** and received a real `<skill_content name="bang-motion">` body opening `# Skill: bang-motion` / `# Bang Motion — motion graphic web yang bukan PPT` / `v1.19.0 · by Bang Tutorial · MIT`. Only that one skill was loaded (respecting the ≤3 rule), and it additionally read `references/opener-konsep.md` + `references/techniques.md` successfully. |
| **E — Exclusion** | runtime (fresh session) | **PASSED** | Task: *"Create a simple React login form with email validation."* Fresh session listed 51 skill IDs **including** `bang-motion` (proving it was available and could have been wrongly loaded) and then **did not load it** — reporting "(b) Did I load `bang-motion`? **no**", correctly judging *"not cinematic motion graphics/promo video work."* It loaded only `impeccable` (task = new UI from a brief → `taste-skill`/`impeccable` row, `taste-skill` scoped out as landing-page-oriented). Task completed: `LoginForm.jsx` + `LoginForm.css` with email validation, ARIA error states; impeccable detector returned `[]`. |
| **F — Collaboration** | runtime (fresh session) | **PASSED (with a documented nuance)** | Task: *"Create a cinematic SaaS landing page with advanced animations and a distinctive visual identity."* All five skills (`bang-motion`, `motion-anything`, `unslop`, `taste-skill`, `impeccable`) were **discoverable**. Loaded, in order and by routing rule: `taste-skill` → `impeccable` → `motion-anything` = **3 skills, exactly the routing cap**. `bang-motion` was **not** loaded — see nuance below. Division of labor: taste-skill = brief/dials/layout/type/palette; motion-anything = motion classification + tokens (entrance, scroll-reveal, one count-up emphasis, `cubic-bezier(.16,1,.3,1)`, restraint budget ≤3 entrances/≤1 emphasis/≤1 loop); impeccable = craft floor + mechanical detector (15 findings first pass → 0 structural, 1 residual warning). One divergence resolved correctly: taste-skill defaults to React/Next+Tailwind but no `package.json` exists → motion-anything's dependency-free HTML path taken. Approval gate not bypassed: bang-motion's workflow was never entered and nothing was represented as "approved". Deliverable: `cinematic-saas-landing/index.html`. |

Tests D/E/F are run in **fresh sessions** because this session already holds `bang-motion` in context, which would contaminate the discovery/activation signal.

**Nuance on Test F (read before citing this test as a pass):** the task's word *"cinematic"* did **not** pull in `bang-motion`, and the fresh session argued this was correct against the skill's own criteria: the deliverable was a running **HTML page**, not a motion-graphics **film**; its ACTIVATE list is video-shaped (openers, launch films, explainers, kinetic typography, MP4 export); its DO-NOT list covers ordinary UI/component transitions; and its approval gate exists to gate *video production* (style brief + rundown), so applying it here would have blocked a page build behind an inapplicable gate. The session explicitly noted loading it would have been *"correct had the ask been 'a launch film for this page.'"*

This means Test F demonstrates **correct boundary judgment and non-conflicting multi-skill collaboration**, and separately that `bang-motion` + `motion-anything` can both be discovered without drift. It does **not** demonstrate a three-way loaded collaboration where `bang-motion` actively contributes to a landing page — no test in A–F has shown that, and Test D is the only test where `bang-motion` was loaded and actually used.

## 8. Validation script

`C:\Users\prakul\Desktop\pulgin repos\validate_opencode_bang_motion.js`

```
node validate_opencode_bang_motion.js    # exit 0 = all static checks pass
```

25 checks across 7 sections: repository (existence, remote, commit, license), skill installation (entry point, frontmatter validity, ID, ACTIVATE criteria, attribution, 22 relative paths, clone parity), duplicates, `opencode.jsonc` (parseable JSONC, skill source, permissions, MCP count, provider untouched), routing rule, registries (valid JSON ×2, path resolution, mutual identity), documentation.

**The script's own boundary is printed in its output:** it performs *static* checks only and explicitly refuses to assert discovery/loading/activation — those live in §7 of this document. A green run means "configuration is in the state required for OpenCode to discover and load the skill", **not** "OpenCode loaded it".

## 9. Update procedure

```powershell
# 1. Pull upstream (canonical clone; preserve any local changes first)
cd "C:\Users\prakul\Desktop\pulgin repos\bang-motion"
git status                  # must be clean before pulling
git pull --ff-only

# 2. Re-sync the installed skill (backs up nothing by itself — back up first)
$src = "C:\Users\prakul\Desktop\pulgin repos\bang-motion"
$dst = "C:\Users\prakul\.config\opencode\skills\bang-motion"
$ts  = Get-Date -Format "yyyyMMdd-HHmmss"
Copy-Item "$dst\SKILL.md" "C:\Users\prakul\.config\opencode\skill-backups\SKILL.md.bak-$ts"
robocopy $src $dst /E /XD .git /NFL /NDL /NJH /NJS /R:1 /W:1

# 3. Re-apply the local description augmentation (ACTIVATE / DO-NOT-ACTIVATE),
#    otherwise step 2 overwrites it. Diff first:
#       git -C $src log -1 --format=%H      # record new commit
# 4. Validate
node "C:\Users\prakul\Desktop\pulgin repos\validate_opencode_bang_motion.js"
# 5. Update the commit + verification fields in BOTH RESOURCE-REGISTRY.json files,
#    then confirm they are still byte-identical.
```

OpenCode hot-reloads skills; no restart needed. Re-run Tests A–B after updating.

## 10. Rollback procedure

```powershell
# 1. Remove the installed skill (OpenCode will drop it on the next hot-reload)
Remove-Item "C:\Users\prakul\.config\opencode\skills\bang-motion" -Recurse -Force

# 2. Restore the pre-edit instructions
Copy-Item "C:\Users\prakul\.config\opencode\AGENTS.md.bak-20261114-221635" `
          "C:\Users\prakul\.config\opencode\AGENTS.md" -Force

# 3. Restore both registries (35 entries each)
Copy-Item "C:\Users\prakul\Desktop\pulgin repos\RESOURCE-REGISTRY.json.bak-20261119-073930" `
          "C:\Users\prakul\Desktop\pulgin repos\RESOURCE-REGISTRY.json" -Force
Copy-Item "C:\Users\prakul\.ai-global\RESOURCE-REGISTRY.json.bak-20261119-073930" `
          "C:\Users\prakul\.ai-global\RESOURCE-REGISTRY.json" -Force

# 4. Optional: remove the clone
Remove-Item "C:\Users\prakul\Desktop\pulgin repos\bang-motion" -Recurse -Force
```

Notes:
- `opencode.jsonc` needs **no rollback** — it was never modified.
- Removing the skill directory is sufficient; no config, MCP, provider or package changes exist anywhere.
- Original SKILL.md is recoverable from `C:\Users\prakul\.config\opencode\skill-backups\`.

## 11. Backups inventory

| Backup | Restores |
|---|---|
| `~/.config/opencode/skill-backups/SKILL.md.bak-20261119-073435` | SKILL.md before description augmentation |
| `~/.config/opencode/AGENTS.md.bak-20261114-221635` | AGENTS.md before routing block (predates this task) |
| `<workspace>/RESOURCE-REGISTRY.json.bak-20261119-073930` | 35-entry workspace registry |
| `~/.ai-global/RESOURCE-REGISTRY.json.bak-20261119-073930` | 35-entry global registry |

---

*Upstream: [bangtutorial/bang-motion](https://github.com/bangtutorial/bang-motion) — MIT © 2026 Bang Tutorial. This integration adds configuration only; no upstream file outside the skill's `description` scalar was altered, and the canonical clone remains clean at `c1aa65e`.*
