// skill-router 2.0 — Adaptive, zero-dependency Rust skill & resource router,
// workflow planner, ecosystem validator, and learning loop CLI.
//
// Backward-compatible commands:
//   skill-router route "<task>" [--agent <name>] [--project <dir>] [--json] [--root <dir>]
//   skill-router "<task>" [--json]
//   skill-router list [--json]
//   skill-router validate [--json]
//   skill-router benchmark
//
// Skill Router 2.0 commands:
//   skill-router duplicates [--min-sim 0.35] [--json]
//   skill-router gaps [--json]
//   skill-router record --task "<t>" --skills "a,b" --agent <ag> --outcome <success|failure> [--duration-ms N] [--notes "..."]
//   skill-router learn
//   skill-router evolve list
//   skill-router evolve propose --title "<t>" --rationale "<r>" --change "<c>"
//   skill-router evolve approve <proposal-file>

mod adaptive;
mod intelligence;
mod json;
mod loader;
mod types;

use json::escape_json;
use loader::{load_ecosystem, parse_frontmatter, parse_policy_table, read_utf8_no_bom, truncate};
use std::collections::BTreeSet;
use std::env;
use std::fs;
use std::path::PathBuf;
use std::process::ExitCode;
use types::{Ecosystem, Recommendation, RouteResult};

const DEFAULT_ROOT: &str = r"C:\Users\prakul\Desktop\pulgin repos";

fn print_route_text(r: &RouteResult) {
    println!("TASK ANALYSIS");
    println!("  Query: {}", r.query);
    println!("  Type:  {}  ({} us)", r.plan.task_type, r.elapsed_us);
    if let Some(ag) = &r.agent {
        println!("  Agent: {}", ag);
    }
    if !r.repo_context.languages.is_empty() || !r.repo_context.frameworks.is_empty() {
        println!(
            "  Repo:  langs=[{}] frameworks=[{}]",
            r.repo_context.languages.join(", "),
            r.repo_context.frameworks.join(", ")
        );
    }

    if let Some(gap) = &r.gap_warning {
        println!();
        println!("GAP WARNING");
        println!("  {}", gap);
    }
    if let Some(note) = &r.bypass_note {
        println!();
        println!("NOTE: {}", note);
    }

    println!();
    println!("SKILL CHAIN");
    if r.skills.is_empty() {
        println!("  (none)");
    } else {
        for (i, s) in r.skills.iter().enumerate() {
            println!(
                "  {}. {}  [conf {:.2}, score {}]",
                i + 1,
                s.id,
                s.confidence,
                s.score
            );
            println!("     path: {}", s.path);
            if let Some(why) = s.reasons.first() {
                println!("     why:  {}", why);
            }
            if let Some(fb) = &s.fallback {
                println!("     fallback: {}", fb);
            }
        }
    }

    if !r.resources.is_empty() {
        println!();
        println!("REGISTRY RESOURCES");
        for (i, res) in r.resources.iter().enumerate() {
            println!(
                "  {}. {}  [conf {:.2}, score {}]",
                i + 1,
                res.id,
                res.confidence,
                res.score
            );
            println!("     path: {}", res.path);
            if let Some(why) = res.reasons.first() {
                println!("     why:  {}", why);
            }
        }
    }

    if !r.matched_techniques.is_empty() {
        println!();
        println!("VERIFIED GRAPHICS TECHNIQUES");
        for t in &r.matched_techniques {
            println!("  - {} ({}) [{}]", t.id, t.name, t.confidence);
            println!("    source: {}", t.source_path);
        }
    }

    println!();
    println!("EXECUTION");
    for (i, st) in r.plan.steps.iter().enumerate() {
        println!("  {}. {}", i + 1, st);
    }
    if !r.plan.approval_gates.is_empty() {
        println!();
        println!("APPROVAL GATES");
        for g in &r.plan.approval_gates {
            println!("  - {}", g);
        }
    }

    println!();
    println!("LEARNING");
    println!("  {}", r.plan.learning_step);
}

fn print_route_json(r: &RouteResult) {
    let rec_json = |items: &[Recommendation]| -> String {
        items
            .iter()
            .map(|x| {
                let reasons = x.reasons.iter().map(|s| escape_json(s)).collect::<Vec<_>>().join(",");
                let dnu = x.do_not_use_when.as_ref().map(|s| escape_json(s)).unwrap_or_else(|| "null".into());
                let fb = x.fallback.as_ref().map(|s| escape_json(s)).unwrap_or_else(|| "null".into());
                format!(
                    "{{\"id\":{},\"kind\":{},\"score\":{},\"confidence\":{:.2},\"path\":{},\"whenToUse\":{},\"doNotUseWhen\":{},\"fallback\":{},\"reasons\":[{}]}}",
                    escape_json(&x.id), escape_json(x.kind), x.score, x.confidence, escape_json(&x.path),
                    escape_json(&x.when_to_use), dnu, fb, reasons
                )
            })
            .collect::<Vec<_>>()
            .join(",")
    };
    let techs = r
        .matched_techniques
        .iter()
        .map(|t| {
            format!(
                "{{\"id\":{},\"name\":{},\"category\":{},\"sourcePath\":{},\"confidence\":{}}}",
                escape_json(&t.id), escape_json(&t.name), escape_json(&t.category),
                escape_json(&t.source_path), escape_json(&t.confidence)
            )
        })
        .collect::<Vec<_>>()
        .join(",");
    let chain = r.plan.skill_chain.iter().map(|s| escape_json(s)).collect::<Vec<_>>().join(",");
    let steps = r.plan.steps.iter().map(|s| escape_json(s)).collect::<Vec<_>>().join(",");
    let gates = r.plan.approval_gates.iter().map(|s| escape_json(s)).collect::<Vec<_>>().join(",");
    let gap = r.gap_warning.as_ref().map(|s| escape_json(s)).unwrap_or_else(|| "null".into());
    let bypass = r.bypass_note.as_ref().map(|s| escape_json(s)).unwrap_or_else(|| "null".into());
    let langs = r.repo_context.languages.iter().map(|s| escape_json(s)).collect::<Vec<_>>().join(",");
    let fws = r.repo_context.frameworks.iter().map(|s| escape_json(s)).collect::<Vec<_>>().join(",");
    println!(
        "{{\"query\":{},\"taskClass\":{},\"elapsedUs\":{},\"repoContext\":{{\"languages\":[{}],\"frameworks\":[{}]}},\"skills\":[{}],\"resources\":[{}],\"techniques\":[{}],\"plan\":{{\"taskType\":{},\"skillChain\":[{}],\"steps\":[{}],\"approvalGates\":[{}],\"learningStep\":{}}},\"gapWarning\":{},\"bypassNote\":{}}}",
        escape_json(&r.query), escape_json(&r.task_class), r.elapsed_us,
        langs, fws,
        rec_json(&r.skills), rec_json(&r.resources), techs,
        escape_json(&r.plan.task_type), chain, steps, gates, escape_json(&r.plan.learning_step),
        gap, bypass
    );
}

fn cmd_list(eco: &Ecosystem, as_json: bool) {
    if as_json {
        let sk = eco
            .skills
            .iter()
            .map(|s| {
                let parent = s.parent.as_ref().map(|p| escape_json(p)).unwrap_or_else(|| "null".into());
                format!(
                    "{{\"id\":{},\"parent\":{},\"path\":{},\"description\":{}}}",
                    escape_json(&s.id), parent, escape_json(&s.skill_md.display().to_string()),
                    escape_json(&truncate(&s.description, 160))
                )
            })
            .collect::<Vec<_>>()
            .join(",");
        let rs = eco
            .resources
            .iter()
            .map(|r| {
                format!(
                    "{{\"id\":{},\"path\":{},\"triggers\":{}}}",
                    escape_json(&r.id), escape_json(&r.path), r.use_when.len()
                )
            })
            .collect::<Vec<_>>()
            .join(",");
        println!("{{\"skills\":[{}],\"resources\":[{}]}}", sk, rs);
        return;
    }
    println!("INSTALLED SKILLS ({} incl. nested sub-skills):", eco.skills.len());
    for s in &eco.skills {
        let prefix = if s.parent.is_some() { "  └─ " } else { "- " };
        println!("{}{:<30} {}", prefix, s.id, truncate(&s.description, 88));
    }
    println!();
    println!("REGISTRY RESOURCES ({}):", eco.resources.len());
    for r in &eco.resources {
        let first = r.use_when.first().map(|s| s.as_str()).unwrap_or("");
        println!("- {:<28} {}", r.id, truncate(first, 76));
    }
}

fn cmd_validate(eco: &Ecosystem, as_json: bool) -> ExitCode {
    let mut checks_passed = 0usize;
    let mut errors: Vec<String> = Vec::new();

    let ws_reg = eco.root.join("RESOURCE-REGISTRY.json");
    let gl_reg = eco.home.join(".ai-global").join("RESOURCE-REGISTRY.json");
    match (fs::read(&ws_reg), fs::read(&gl_reg)) {
        (Ok(a), Ok(b)) if a == b => checks_passed += 1,
        (Ok(_), Ok(_)) => errors.push("RESOURCE-REGISTRY.json differs from ~/.ai-global/RESOURCE-REGISTRY.json".into()),
        _ => errors.push("missing workspace or global RESOURCE-REGISTRY.json".into()),
    }

    for r in &eco.resources {
        if r.path.starts_with("MODEL-HUB") || r.path.starts_with("EXTERNAL:") {
            checks_passed += 1;
            continue;
        }
        let target = eco.root.join(&r.path);
        if target.exists() {
            checks_passed += 1;
        } else {
            errors.push(format!("registry '{}' path missing: {}", r.id, target.display()));
        }
    }

    let mut top_level: BTreeSet<String> = BTreeSet::new();
    if let Ok(entries) = fs::read_dir(&eco.shared_skills_dir) {
        for e in entries.filter_map(|x| x.ok()) {
            let name = e.file_name().to_string_lossy().into_owned();
            if name.starts_with('.') {
                continue;
            }
            let p = e.path();
            if fs::metadata(&p).map(|m| m.is_dir()).unwrap_or(false) {
                top_level.insert(name.clone());
                let md = p.join("SKILL.md");
                if md.is_file() {
                    match read_utf8_no_bom(&md).ok().and_then(|t| parse_frontmatter(&t)) {
                        Some((fm, _)) => {
                            let fm_name = fm.get("name").map(|s| s.as_str()).unwrap_or("");
                            let has_desc = fm.get("description").map(|s| !s.is_empty()).unwrap_or(false);
                            if fm_name != name {
                                errors.push(format!("skill '{}': frontmatter name '{}' != dir", name, fm_name));
                            } else if !has_desc {
                                errors.push(format!("skill '{}': missing frontmatter description", name));
                            } else {
                                checks_passed += 1;
                            }
                        }
                        None => errors.push(format!("skill '{}': invalid/missing YAML frontmatter", name)),
                    }
                } else {
                    let has_nested = eco.skills.iter().any(|s| s.parent.as_deref() == Some(name.as_str()));
                    if has_nested {
                        checks_passed += 1;
                    } else {
                        errors.push(format!("skill '{}': missing SKILL.md and no nested sub-skills", name));
                    }
                }
            } else {
                errors.push(format!("shared skill entry '{}' is broken or not a directory", name));
            }
        }
    } else {
        errors.push(format!("cannot read shared skills dir: {}", eco.shared_skills_dir.display()));
    }

    let agent_dirs = [
        ("opencode", eco.home.join(".config").join("opencode").join("skills")),
        ("cursor", eco.home.join(".cursor").join("skills")),
        ("codex", eco.home.join(".codex").join("skills")),
        ("cline", eco.home.join(".cline").join("skills")),
        ("antigravity", eco.home.join(".gemini").join("config").join("skills")),
    ];
    for (agent, dir) in &agent_dirs {
        let mut present = BTreeSet::new();
        match fs::read_dir(dir) {
            Ok(entries) => {
                for e in entries.filter_map(|x| x.ok()) {
                    let n = e.file_name().to_string_lossy().into_owned();
                    if n.starts_with('.') {
                        continue;
                    }
                    if fs::metadata(e.path()).map(|m| m.is_dir()).unwrap_or(false) {
                        present.insert(n);
                    } else {
                        errors.push(format!("agent '{}' has broken skill entry '{}'", agent, n));
                    }
                }
                let missing: Vec<&String> = top_level.iter().filter(|n| !present.contains(*n)).collect();
                if missing.is_empty() {
                    checks_passed += 1;
                } else {
                    errors.push(format!(
                        "agent '{}' missing {} shared skill(s): {}",
                        agent,
                        missing.len(),
                        missing.iter().map(|s| s.as_str()).collect::<Vec<_>>().join(", ")
                    ));
                }
            }
            Err(_) => errors.push(format!("agent '{}' skills dir missing: {}", agent, dir.display())),
        }
    }

    let instruction_files = [
        eco.root.join("GLOBAL-AGENT-POLICY.md"),
        eco.home.join(".config").join("opencode").join("AGENTS.md"),
        eco.home.join(".codex").join("AGENTS.md"),
        eco.home.join(".gemini").join("GEMINI.md"),
        eco.home.join(".cursor").join("rules").join("skill-routing.mdc"),
        eco.home.join(".cline").join("rules").join("skill-routing.md"),
    ];
    let mut routed_ids = BTreeSet::new();
    for f in &instruction_files {
        if !f.is_file() {
            errors.push(format!("instruction file missing: {}", f.display()));
            continue;
        }
        let rules = parse_policy_table(f);
        let mut missing_in_file = Vec::new();
        for pr in rules {
            for sid in pr.skills {
                routed_ids.insert(sid.clone());
                if !eco.skill_map.contains_key(&sid) {
                    missing_in_file.push(sid);
                }
            }
        }
        if missing_in_file.is_empty() {
            checks_passed += 1;
        } else {
            errors.push(format!(
                "{} has unresolvable skill id(s): {}",
                f.display(),
                missing_in_file.join(", ")
            ));
        }
    }

    let ok = errors.is_empty();
    if as_json {
        let errs = errors.iter().map(|e| escape_json(e)).collect::<Vec<_>>().join(",");
        println!(
            "{{\"ok\":{},\"passed\":{},\"failed\":{},\"topLevelSkills\":{},\"totalSkillsWithNested\":{},\"registryResources\":{},\"routedIds\":{},\"errors\":[{}]}}",
            ok, checks_passed, errors.len(), top_level.len(), eco.skills.len(),
            eco.resources.len(), routed_ids.len(), errs
        );
    } else {
        println!("SKILL-ROUTER 2.0 VALIDATION");
        println!("  Shared top-level skills: {} ({} incl. nested)", top_level.len(), eco.skills.len());
        println!("  Registry resources:      {}", eco.resources.len());
        println!("  Distinct routed IDs:     {}", routed_ids.len());
        println!("  Checks passed:           {}", checks_passed);
        println!("  Errors:                  {}", errors.len());
        for e in &errors {
            println!("  [FAIL] {}", e);
        }
        println!("RESULT: {}", if ok { "PASS" } else { "FAIL" });
    }
    if ok { ExitCode::SUCCESS } else { ExitCode::FAILURE }
}

fn cmd_benchmark(eco: &Ecosystem) -> ExitCode {
    struct Case<'a> {
        prompt: &'a str,
        expect_skill: Option<&'a str>,
        expect_resource: Option<&'a str>,
        expect_gap: bool,
        expect_backend_bypass: bool,
        min_chain: usize,
    }
    let cases = [
        Case { prompt: "I need a toast notification component with Sonner in React", expect_skill: Some("ask-sonner"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "Check my UI for generic AI-generated design patterns and unslop it", expect_skill: Some("unslop"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "Run a design audit and contrast check on my dashboard UI", expect_skill: Some("impeccable"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "Build a new landing page portfolio site from a brief", expect_skill: Some("taste-skill"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "Create a cinematic promo video opener with kinetic typography and render to MP4", expect_skill: Some("bang-motion"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "Reverse engineer this screenshot mockup before implementing", expect_skill: Some("reference-analysis"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "Add a swipe to dismiss bottom sheet gesture", expect_skill: Some("gestures"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "My React animation drops frames and stutters with jank", expect_skill: Some("animation-performance"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "Build a GSAP ScrollTrigger pinned section in React", expect_skill: Some("gsap-scrolltrigger"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "Rebuild this reference image as a procedural Three.js model with img2threejs", expect_skill: Some("img2threejs"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "Run an authorized OWASP security review and find vulnerabilities", expect_skill: Some("strix"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "Add real-time speech-to-text audio transcription with AssemblyAI", expect_skill: Some("assemblyai"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "Implement a 2D game camera with deadzone and horizontal follow", expect_skill: None, expect_resource: Some("game-animation-knowledge"), expect_gap: false, expect_backend_bypass: false, min_chain: 0 },
        Case { prompt: "Build a Nanite-style meshlet streamer for Defold engine", expect_skill: None, expect_resource: Some("game-animation-knowledge"), expect_gap: true, expect_backend_bypass: false, min_chain: 0 },
        Case { prompt: "Fix JWT authentication token refresh expiry bug in an Express.js REST API", expect_skill: None, expect_resource: None, expect_gap: false, expect_backend_bypass: true, min_chain: 0 },
        Case { prompt: "Build a landing page hero with a GSAP text entrance and a Three.js floating 3D object", expect_skill: Some("gsap-core"), expect_resource: Some("game-animation-knowledge"), expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        // Skill Router 2.0 cases:
        Case { prompt: "Create a cinematic 60-second promotional video for my AI startup and upload it to Instagram and YouTube", expect_skill: Some("video-production"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 4 },
        Case { prompt: "Cut this video with ffmpeg, normalize audio, and burn subtitles", expect_skill: Some("video-editing"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "Inspect this local stdio MCP server tool schema and build a compatible Rust implementation", expect_skill: Some("mcp-reverse-engineering"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
        Case { prompt: "Audit agent routing accuracy across all five agents and propose an instruction improvement", expect_skill: Some("agent-evolution"), expect_resource: None, expect_gap: false, expect_backend_bypass: false, min_chain: 1 },
    ];

    let mut passed = 0usize;
    let mut total_us = 0u128;
    for (i, c) in cases.iter().enumerate() {
        let r = intelligence::route(eco, c.prompt, None);
        total_us += r.elapsed_us;
        let skill_ok = c.expect_skill.map(|s| r.skills.iter().any(|x| x.id == s)).unwrap_or(true);
        let res_ok = c.expect_resource.map(|x| r.resources.iter().any(|y| y.id == x)).unwrap_or(true);
        let gap_ok = if c.expect_gap { r.gap_warning.is_some() } else { r.gap_warning.is_none() };
        let bypass_ok = if c.expect_backend_bypass {
            r.task_class == "backend-non-graphics" && r.resources.is_empty()
        } else {
            true
        };
        let chain_ok = r.skills.len() >= c.min_chain;
        let ok = skill_ok && res_ok && gap_ok && bypass_ok && chain_ok;
        if ok {
            passed += 1;
            println!(
                "  [PASS {:02}] ({:>4} us) {} -> skills=[{}] res=[{}]",
                i + 1,
                r.elapsed_us,
                truncate(c.prompt, 44),
                r.skills.iter().map(|s| s.id.as_str()).collect::<Vec<_>>().join(","),
                r.resources.iter().map(|s| s.id.as_str()).collect::<Vec<_>>().join(",")
            );
        } else {
            println!(
                "  [FAIL {:02}] {} -> class={} skills=[{}] res=[{}] gap={}",
                i + 1,
                c.prompt,
                r.task_class,
                r.skills.iter().map(|s| s.id.as_str()).collect::<Vec<_>>().join(","),
                r.resources.iter().map(|s| s.id.as_str()).collect::<Vec<_>>().join(","),
                r.gap_warning.is_some()
            );
        }
    }
    let avg = total_us / (cases.len() as u128);
    println!();
    println!("BENCHMARK: {}/{} passed | avg {} us/route | total {} us", passed, cases.len(), avg, total_us);
    if passed == cases.len() { ExitCode::SUCCESS } else { ExitCode::FAILURE }
}

fn print_help() {
    println!(
        "skill-router 2.0.0 — Adaptive Rust skill & resource router\n\n\
         USAGE:\n\
           skill-router route \"<task>\" [--agent <name>] [--project <dir>] [--json] [--root <dir>]\n\
           skill-router \"<task>\" [--json]\n\
           skill-router list [--json] [--root <dir>]\n\
           skill-router validate [--json] [--root <dir>]\n\
           skill-router benchmark [--root <dir>]\n\
           skill-router duplicates [--min-sim 0.30] [--json]\n\
           skill-router gaps [--json]\n\
           skill-router record --task \"<t>\" --skills \"a,b\" --agent <ag> --outcome <success|failure> [--duration-ms N] [--notes \"...\"]\n\
           skill-router learn\n\
           skill-router evolve <list|propose|approve> ..."
    );
}

fn flag_val<'a>(args: &'a [String], key: &str) -> Option<&'a str> {
    args.windows(2).find(|w| w[0] == key).map(|w| w[1].as_str())
}

fn main() -> ExitCode {
    let args: Vec<String> = env::args().skip(1).collect();
    if args.is_empty() || args.iter().any(|a| a == "-h" || a == "--help") {
        print_help();
        return ExitCode::SUCCESS;
    }

    let as_json = args.iter().any(|a| a == "--json");
    let mut root = flag_val(&args, "--root")
        .map(PathBuf::from)
        .unwrap_or_else(|| PathBuf::from(DEFAULT_ROOT));
    if !root.join("RESOURCE-REGISTRY.json").is_file() {
        if let Ok(cwd) = env::current_dir() {
            if cwd.join("RESOURCE-REGISTRY.json").is_file() {
                root = cwd;
            }
        }
    }

    let agent = flag_val(&args, "--agent");
    let project_dir = flag_val(&args, "--project").map(PathBuf::from);

    let eco = match load_ecosystem(root.clone(), project_dir.as_deref()) {
        Ok(e) => e,
        Err(err) => {
            eprintln!("error loading ecosystem: {}", err);
            return ExitCode::FAILURE;
        }
    };

    // Strip known flag/value pairs to extract positional arguments.
    let mut positional = Vec::new();
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--json" => i += 1,
            "--root" | "--agent" | "--project" | "--min-sim" | "--task" | "--skills"
            | "--outcome" | "--duration-ms" | "--notes" | "--title" | "--rationale" | "--change" => {
                i += 2;
            }
            _ => {
                positional.push(args[i].clone());
                i += 1;
            }
        }
    }

    match positional.first().map(|s| s.as_str()) {
        Some("list") => { cmd_list(&eco, as_json); ExitCode::SUCCESS }
        Some("validate") => cmd_validate(&eco, as_json),
        Some("benchmark") => cmd_benchmark(&eco),
        Some("duplicates") => {
            let min_sim: f32 = flag_val(&args, "--min-sim").and_then(|s| s.parse().ok()).unwrap_or(0.25);
            let pairs = intelligence::skill_scoring::detect_duplicates(&eco, min_sim);
            if as_json {
                let items = pairs
                    .iter()
                    .map(|p| {
                        let terms = p.shared_terms.iter().map(|t| escape_json(t)).collect::<Vec<_>>().join(",");
                        format!("{{\"a\":{},\"b\":{},\"similarity\":{:.2},\"shared\":[{}]}}",
                            escape_json(&p.skill_a), escape_json(&p.skill_b), p.similarity, terms)
                    })
                    .collect::<Vec<_>>()
                    .join(",");
                println!("{{\"pairs\":[{}]}}", items);
            } else {
                println!("OVERLAPPING / SIMILAR SKILLS (similarity >= {:.2}): {}", min_sim, pairs.len());
                for p in &pairs {
                    println!("  - {} <-> {} ({:.2}) shared=[{}]", p.skill_a, p.skill_b, p.similarity, p.shared_terms.join(", "));
                }
            }
            ExitCode::SUCCESS
        }
        Some("gaps") => {
            let gaps = intelligence::skill_scoring::discover_gaps(&eco);
            if as_json {
                let items = gaps.iter().map(|g| escape_json(g)).collect::<Vec<_>>().join(",");
                println!("{{\"gaps\":[{}]}}", items);
            } else if gaps.is_empty() {
                println!("No missing capability areas detected.");
            } else {
                for g in &gaps {
                    println!("- {}", g);
                }
            }
            ExitCode::SUCCESS
        }
        Some("record") => {
            let task = flag_val(&args, "--task").unwrap_or("");
            let skills_raw = flag_val(&args, "--skills").unwrap_or("");
            let ag = agent.unwrap_or("unknown");
            let outcome = flag_val(&args, "--outcome").unwrap_or("success");
            let dur: u64 = flag_val(&args, "--duration-ms").and_then(|s| s.parse().ok()).unwrap_or(0);
            let notes = flag_val(&args, "--notes").unwrap_or("");
            if task.is_empty() {
                eprintln!("error: record requires --task \"...\"");
                return ExitCode::FAILURE;
            }
            let skills: Vec<String> = skills_raw
                .split(',')
                .map(|s| s.trim().to_string())
                .filter(|s| !s.is_empty())
                .collect();
            match adaptive::memory::record_outcome(&eco.root, task, &skills, ag, outcome, dur, notes) {
                Ok(()) => {
                    println!("Recorded outcome ({}) for task \"{}\" [skills: {}]", outcome, task, skills.join(", "));
                    ExitCode::SUCCESS
                }
                Err(e) => {
                    eprintln!("error: {}", e);
                    ExitCode::FAILURE
                }
            }
        }
        Some("learn") => match adaptive::memory::learn_from_history(&eco.root) {
            Ok((total, ok_cnt, fail_cnt)) => {
                println!("Learned from {} task record(s): {} successful workflow(s), {} failed workflow(s).", total, ok_cnt, fail_cnt);
                ExitCode::SUCCESS
            }
            Err(e) => {
                eprintln!("error: {}", e);
                ExitCode::FAILURE
            }
        },
        Some("evolve") => match positional.get(1).map(|s| s.as_str()) {
            Some("list") | None => {
                let props = adaptive::evolution::list_proposals(&eco.root);
                if props.is_empty() {
                    println!("No evolution proposals yet.");
                } else {
                    for p in props {
                        println!("- {}", p);
                    }
                }
                ExitCode::SUCCESS
            }
            Some("propose") => {
                let title = flag_val(&args, "--title").unwrap_or("untitled-proposal");
                let rationale = flag_val(&args, "--rationale").unwrap_or("");
                let change = flag_val(&args, "--change").unwrap_or("");
                match adaptive::evolution::create_proposal(&eco.root, title, rationale, change) {
                    Ok(p) => {
                        println!("Created pending proposal (approval required): {}", p.display());
                        ExitCode::SUCCESS
                    }
                    Err(e) => {
                        eprintln!("error: {}", e);
                        ExitCode::FAILURE
                    }
                }
            }
            Some("approve") => {
                let Some(file) = positional.get(2) else {
                    eprintln!("error: evolve approve <proposal-filename>");
                    return ExitCode::FAILURE;
                };
                match adaptive::evolution::approve_proposal(&eco.root, file) {
                    Ok(dst) => {
                        println!("Approved proposal (policy snapshot saved to rollback-history/): {}", dst.display());
                        ExitCode::SUCCESS
                    }
                    Err(e) => {
                        eprintln!("error: {}", e);
                        ExitCode::FAILURE
                    }
                }
            }
            Some(other) => {
                eprintln!("unknown evolve subcommand: {}", other);
                ExitCode::FAILURE
            }
        },
        Some("route") => {
            let query = positional[1..].join(" ");
            if query.trim().is_empty() {
                eprintln!("error: route requires a task description");
                return ExitCode::FAILURE;
            }
            let r = intelligence::route(&eco, &query, agent);
            if as_json { print_route_json(&r); } else { print_route_text(&r); }
            ExitCode::SUCCESS
        }
        Some(_) => {
            let query = positional.join(" ");
            let r = intelligence::route(&eco, &query, agent);
            if as_json { print_route_json(&r); } else { print_route_text(&r); }
            ExitCode::SUCCESS
        }
        None => { print_help(); ExitCode::SUCCESS }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use json::Value;

    #[test]
    fn json_parser_handles_bom_escapes_and_nested() {
        let v = json::parse("\u{feff}{\"a\":[1,true,null,\"hi\\n\\\"x\\\"\"],\"b\":{\"c\":3.5}}").unwrap();
        assert_eq!(v.get("b").unwrap().get("c"), Some(&Value::Number(3.5)));
        let arr = v.get("a").unwrap().as_array().unwrap();
        assert_eq!(arr[3].as_str(), Some("hi\n\"x\""));
    }

    #[test]
    fn frontmatter_handles_eof_without_trailing_newline() {
        let md = "---\nname: motion-intent\ndescription: >\n  Map natural language\n  animation requests.\n---";
        let (fm, _) = parse_frontmatter(md).unwrap();
        assert_eq!(fm.get("name").map(String::as_str), Some("motion-intent"));
        assert_eq!(fm.get("description").map(String::as_str), Some("Map natural language animation requests."));
    }

    #[test]
    fn router_2_chains_video_production_and_publishing() {
        let eco = load_ecosystem(PathBuf::from(DEFAULT_ROOT), None).unwrap();
        let r = intelligence::route(
            &eco,
            "Create a cinematic 60-second promotional video for my AI startup and upload it to Instagram and YouTube",
            Some("antigravity"),
        );
        assert_eq!(r.task_class, "video-production-and-publishing");
        let ids: Vec<&str> = r.skills.iter().map(|s| s.id.as_str()).collect();
        assert!(ids.contains(&"taste-skill"));
        assert!(ids.contains(&"video-production"));
        assert!(ids.contains(&"video-editing"));
        assert!(ids.contains(&"social-publisher"));
        assert!(!r.plan.approval_gates.is_empty());
    }

    #[test]
    fn router_2_bypasses_backend_and_flags_unsupported_engine() {
        let eco = load_ecosystem(PathBuf::from(DEFAULT_ROOT), None).unwrap();
        let backend = intelligence::route(&eco, "Fix JWT auth token refresh expiry in Express REST API", None);
        assert_eq!(backend.task_class, "backend-non-graphics");
        assert!(backend.resources.is_empty());

        let gap = intelligence::route(&eco, "Implement a Nanite meshlet streamer for Defold engine", None);
        assert!(gap.gap_warning.is_some());
    }
}
