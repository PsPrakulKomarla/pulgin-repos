// skill-router — Fast, zero-dependency Rust skill & resource router + ecosystem validator.
//
// Reads live state directly from:
//   - <root>/RESOURCE-REGISTRY.json
//   - <root>/GLOBAL-AGENT-POLICY.md (Trigger -> skill ID table)
//   - <root>/game-animation-knowledge/metadata.json (verified engines/techniques)
//   - ~/.agents/skills/*/SKILL.md (and nested sub-skills)
//   - Per-agent skill mirrors (opencode, cursor, codex, cline, antigravity)
//
// Usage:
//   skill-router route "<task description>" [--json] [--root <dir>]
//   skill-router "<task description>" [--json]
//   skill-router list [--json]
//   skill-router validate [--json]
//   skill-router benchmark

mod json;

use json::{escape_json, Value};
use std::collections::{BTreeMap, BTreeSet};
use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::ExitCode;
use std::time::Instant;

const DEFAULT_ROOT: &str = r"C:\Users\prakul\Desktop\pulgin repos";
const MAX_SKILLS_PER_TASK: usize = 3;

const STOP_WORDS: &[&str] = &[
    "the", "and", "for", "with", "that", "this", "from", "into", "your", "when", "what", "which",
    "want", "need", "make", "help", "use", "using", "used", "can", "will", "should", "would",
    "have", "has", "are", "was", "were", "not", "but", "all", "any", "one", "two", "new", "our",
    "you", "about", "like", "how", "why", "its", "out", "get", "set", "run", "add", "app", "web",
    "site", "page", "file", "code", "task", "work", "just", "more", "some", "also", "very", "most",
];

// Engines explicitly checked for gap detection when a graphics/game task arrives.
const KNOWN_EXTERNAL_ENGINES: &[&str] = &[
    "defold", "unity", "unreal", "cryengine", "gamemaker", "rpg maker", "cocos", "construct",
    "phaser", "pixi", "babylon", "playcanvas", "raylib", "love2d", "monogame", "libgdx",
];

const GRAPHICS_SIGNALS: &[&str] = &[
    "game camera", "deadzone", "camera follow", "camera shake", "orbital camera", "orbit camera",
    "three.js", "threejs", "r3f", "webgl", "webgpu", "shader", "glsl", "gdshader", "pbr", "bloom",
    "dissolve", "particle", "environmental motion", "procedural terrain", "heightmap", "voxel",
    "gpu timestamp", "meshlet", "nanite", "virtualized geometry", "parallax", "sprite sheet",
    "sprite animation", "fresnel", "postprocessing", "post-processing", "frame loop",
];

const BACKEND_SIGNALS: &[&str] = &[
    "jwt", "auth", "oauth", "express", "fastify", "django", "flask", "spring", "rest api",
    "graphql", "sql", "postgres", "mysql", "sqlite", "mongodb", "redis", "migration", "endpoint",
    "webhook", "middleware", "token refresh", "api route", "backend", "microservice", "cron",
];

#[derive(Debug, Clone)]
struct SkillInfo {
    id: String,
    parent: Option<String>,
    skill_md: PathBuf,
    name: String,
    description: String,
    desc_lower: String,
}

#[derive(Debug, Clone)]
struct ResourceInfo {
    id: String,
    path: String,
    use_when: Vec<String>,
    do_not_use_when: Vec<String>,
    use_when_lower: Vec<String>,
    do_not_lower: Vec<String>,
}

#[derive(Debug, Clone)]
struct TechniqueInfo {
    id: String,
    name: String,
    category: String,
    source_path: String,
    frameworks: Vec<String>,
    confidence: String,
}

#[derive(Debug, Clone)]
struct PolicyRule {
    trigger: String,
    skills: Vec<String>,
}

#[derive(Debug, Clone)]
struct Recommendation {
    id: String,
    kind: &'static str, // "skill" | "resource" | "workflow"
    score: i32,
    path: String,
    when_to_use: String,
    do_not_use_when: Option<String>,
    reasons: Vec<String>,
}

#[derive(Debug, Clone)]
struct RouteResult {
    query: String,
    task_class: String,
    skills: Vec<Recommendation>,
    resources: Vec<Recommendation>,
    matched_techniques: Vec<TechniqueInfo>,
    gap_warning: Option<String>,
    bypass_note: Option<String>,
    elapsed_us: u128,
}

#[derive(Debug)]
struct Ecosystem {
    home: PathBuf,
    root: PathBuf,
    shared_skills_dir: PathBuf,
    skills: Vec<SkillInfo>,
    skill_map: BTreeMap<String, usize>,
    resources: Vec<ResourceInfo>,
    techniques: Vec<TechniqueInfo>,
    verified_engines: BTreeSet<String>,
    policy_rules: Vec<PolicyRule>,
}

#[derive(Debug, Clone)]
struct IntentRule {
    keywords: &'static [&'static str],
    phrases: &'static [&'static str],
    skills: &'static [&'static str],
    label: &'static str,
    boost: i32,
}

// High-precision deterministic routing rules aligned with GLOBAL-AGENT-POLICY.md.
const INTENT_RULES: &[IntentRule] = &[
    IntentRule {
        keywords: &["pentest", "owasp", "vulnerability", "vuln", "exploit", "xss", "sqli", "csrf", "security"],
        phrases: &["security scan", "security review", "security audit", "api security", "find vulnerabilities", "penetration test"],
        skills: &["strix"],
        label: "Authorized security review / OWASP / pentest",
        boost: 55,
    },
    IntentRule {
        keywords: &["unslop", "slop", "vibecoded"],
        phrases: &["ai-generated", "ai generated", "looks ai", "generic ai", "polish ui", "clean up ui", "remove slop"],
        skills: &["unslop"],
        label: "UI polish / remove generic AI visual patterns",
        boost: 50,
    },
    IntentRule {
        keywords: &["impeccable", "critique"],
        phrases: &["ui audit", "audit ui", "design audit", "design critique", "contrast check", "anti-pattern"],
        skills: &["impeccable"],
        label: "UI audit / design critique / anti-pattern detection",
        boost: 48,
    },
    IntentRule {
        keywords: &["taste-skill"],
        phrases: &["landing page", "portfolio site", "new ui from", "marketing site", "hero section", "brand site"],
        skills: &["taste-skill", "impeccable"],
        label: "New UI direction from a brief",
        boost: 44,
    },
    IntentRule {
        keywords: &["redesign-skill"],
        phrases: &["redesign existing", "upgrade existing website", "modernize website", "refresh ui"],
        skills: &["redesign-skill"],
        label: "Redesign an existing website or app",
        boost: 46,
    },
    IntentRule {
        keywords: &["toast", "sonner", "toaster"],
        phrases: &["toast notification", "react toast", "sonner toast"],
        skills: &["ask-sonner"],
        label: "Sonner React toast notifications",
        boost: 60,
    },
    IntentRule {
        keywords: &["gesture", "swipe", "drag", "fling", "drawer", "vaul", "rubber-band"],
        phrases: &["bottom sheet", "drag to reorder", "swipe to dismiss", "pull to refresh", "hold to confirm"],
        skills: &["gestures"],
        label: "Gesture-driven drag, swipe, and sheet interactions",
        boost: 50,
    },
    IntentRule {
        keywords: &["choreograph", "stagger", "cascade", "sequence", "orchestrate"],
        phrases: &["hero entrance", "staggered list", "step transition", "one after another", "animate together"],
        skills: &["choreograph"],
        label: "Multi-element animation sequencing",
        boost: 46,
    },
    IntentRule {
        keywords: &["expo", "reanimated"],
        phrases: &["react native", "expo animation", "native gesture", "ios haptic"],
        skills: &["animate-expo"],
        label: "React Native / Expo animations",
        boost: 56,
    },
    IntentRule {
        keywords: &["jank", "stutter", "choppy", "will-change", "fps"],
        phrases: &["drop frames", "drops frames", "frame budget", "animation performance", "animation lag"],
        skills: &["animation-performance"],
        label: "Web animation performance and frame budget",
        boost: 52,
    },
    IntentRule {
        keywords: &["bang-motion", "bumper", "ident", "explainer", "opener"],
        phrases: &["promo video", "launch video", "motion graphic", "kinetic typography", "video promo", "render to mp4", "like a ppt", "intro animasi"],
        skills: &["bang-motion"],
        label: "Cinematic motion graphics / promo video / kinetic typography",
        boost: 54,
    },
    IntentRule {
        keywords: &["gsap", "scrolltrigger"],
        phrases: &["gsap timeline", "gsap scroll", "scroll trigger", "gsap tween", "gsap react"],
        skills: &["gsap-core"],
        label: "GSAP timeline / scroll animation",
        boost: 48,
    },
    IntentRule {
        keywords: &["img2threejs", "sculpt"],
        phrases: &["image to 3d", "image-to-3d", "photo to 3d", "rebuild object from image", "reference image to three.js"],
        skills: &["img2threejs"],
        label: "Procedural Three.js 3D model from a reference image",
        boost: 58,
    },
    IntentRule {
        keywords: &["serena", "lsp"],
        phrases: &["symbol search", "rename symbol", "find callers", "find references", "semantic refactor"],
        skills: &["serena"],
        label: "Semantic symbol discovery and refactoring",
        boost: 48,
    },
    IntentRule {
        keywords: &["codebase-memory", "cypher"],
        phrases: &["codebase architecture", "call chain", "dependency graph", "dead code", "impact analysis"],
        skills: &["codebase-memory"],
        label: "Codebase knowledge graph / architecture queries",
        boost: 46,
    },
    IntentRule {
        keywords: &["browserbase", "playwright"],
        phrases: &["browser test", "browser automation", "e2e browser", "capture screenshot"],
        skills: &["browserbase"],
        label: "Cloud browser automation and testing",
        boost: 46,
    },
    IntentRule {
        keywords: &["assemblyai", "diarization", "transcribe", "stt"],
        phrases: &["speech to text", "speech-to-text", "audio transcription", "voice agent", "pii redaction"],
        skills: &["assemblyai"],
        label: "Speech-to-text and audio intelligence",
        boost: 56,
    },
    IntentRule {
        keywords: &["web-clone", "clone"],
        phrases: &["clone website", "clone site", "reproduce site", "replicate site"],
        skills: &["web-clone"],
        label: "Website cloning and source reproduction",
        boost: 50,
    },
    IntentRule {
        keywords: &["web-shader-extractor"],
        phrases: &["extract shader", "port shader", "extract webgl", "capture shader"],
        skills: &["web-shader-extractor"],
        label: "Extract and port WebGL/GPU shader from a live site",
        boost: 56,
    },
    IntentRule {
        keywords: &["web-to-design-md"],
        phrases: &["design.md", "extract design tokens", "extract colors", "site tokens"],
        skills: &["web-to-design-md"],
        label: "Extract website design tokens into design.md",
        boost: 52,
    },
    IntentRule {
        keywords: &["mockup", "screenshot"],
        phrases: &["reverse engineer", "reference analysis", "make it look like", "match this design", "inspect reference"],
        skills: &["reference-analysis"],
        label: "Visual reverse engineering of a supplied reference",
        boost: 50,
    },
    IntentRule {
        keywords: &["worst-case", "break-ui", "overflow"],
        phrases: &["stress test ui", "stress-test ui", "edge cases in ui", "break the ui", "long names"],
        skills: &["break-ui"],
        label: "Stress-test UI with worst-case data",
        boost: 50,
    },
    IntentRule {
        keywords: &["mobile-native", "pwa", "notch", "100vh"],
        phrases: &["feels wrong on my phone", "native on mobile", "mobile web app", "tap highlight"],
        skills: &["mobile-native"],
        label: "Mobile web native-feel fixes",
        boost: 48,
    },
    IntentRule {
        keywords: &["apple-design", "translucent", "optical"],
        phrases: &["apple style", "apple-style", "fluid interface", "ios spring"],
        skills: &["apple-design"],
        label: "Apple-style fluid interface and motion",
        boost: 46,
    },
    IntentRule {
        keywords: &["motion-anything"],
        phrases: &["choose animation", "animation stack", "which animation library", "page transition", "hover animation", "modal animation", "scroll reveal", "fade in", "fade-in"],
        skills: &["motion-anything"],
        label: "Animation strategy and technology selection",
        boost: 44,
    },
    IntentRule {
        keywords: &["motion-ui"],
        phrases: &["animated react component", "animated component library", "next.js animated component"],
        skills: &["motion-ui"],
        label: "Ready-made animated React/Next.js components",
        boost: 46,
    },
    IntentRule {
        keywords: &["brag"],
        phrases: &["share what i built", "brag about"],
        skills: &["brag"],
        label: "Project launch/showcase video via Hyperframes",
        boost: 48,
    },
    IntentRule {
        keywords: &["find-skills"],
        phrases: &["find a skill", "install a skill", "is there a skill", "discover skill"],
        skills: &["find-skills"],
        label: "Discover installable skills",
        boost: 50,
    },
    IntentRule {
        keywords: &["webcmd", "sitemap"],
        phrases: &["webcmd adapter", "fix broken adapter", "scrape site"],
        skills: &["webcmd-usage"],
        label: "Webcmd CLI and adapter workflows",
        boost: 46,
    },
    IntentRule {
        keywords: &["ponytail", "yagni", "minimal", "over-engineered", "bloat"],
        phrases: &["simplest solution", "lazy mode", "reduce boilerplate", "simplify code", "do less"],
        skills: &["ponytail"],
        label: "Minimal/YAGNI coding discipline (always-on)",
        boost: 42,
    },
    IntentRule {
        keywords: &[],
        phrases: &["what is it called when", "what's it called when", "name of that animation", "motion vocabulary"],
        skills: &["animation-vocabulary"],
        label: "Name a motion or animation effect",
        boost: 54,
    },
    IntentRule {
        keywords: &[],
        phrases: &["review animation", "review my animation", "critique motion", "motion review"],
        skills: &["review-animations"],
        label: "Review animation code against craft bar",
        boost: 52,
    },
    IntentRule {
        keywords: &[],
        phrases: &["improve animations", "audit animations", "audit the motion", "motion audit"],
        skills: &["improve-animations"],
        label: "Codebase-wide animation audit and plan",
        boost: 52,
    },
    IntentRule {
        keywords: &[],
        phrases: &["what could be animated", "where to animate", "animation opportunities", "feel more alive"],
        skills: &["find-animation-opportunities"],
        label: "Find genuine motion opportunities (read-only)",
        boost: 52,
    },
    IntentRule {
        keywords: &[],
        phrases: &["pick a ui library", "which ui library", "choose ui library", "radix or base"],
        skills: &["pick-ui-library"],
        label: "Select UI component library",
        boost: 52,
    },
    IntentRule {
        keywords: &[],
        phrases: &["edit markdown", "write markdown", "update readme", ".md file", "documentation prose"],
        skills: &["unslop"],
        label: "Writing or editing Markdown docs",
        boost: 36,
    },
];

fn home_dir() -> PathBuf {
    env::var_os("USERPROFILE")
        .or_else(|| env::var_os("HOME"))
        .map(PathBuf::from)
        .unwrap_or_else(|| PathBuf::from("."))
}

fn read_utf8_no_bom(path: &Path) -> Result<String, String> {
    let raw = fs::read_to_string(path).map_err(|e| format!("{}: {}", path.display(), e))?;
    Ok(raw.strip_prefix('\u{feff}').unwrap_or(&raw).to_string())
}

fn tokenize(text: &str) -> Vec<String> {
    text.to_lowercase()
        .split(|c: char| !c.is_alphanumeric() && c != '-' && c != '_')
        .filter(|w| w.len() >= 2)
        .filter(|w| !STOP_WORDS.contains(w))
        .map(|w| w.to_string())
        .collect()
}

fn truncate(s: &str, max: usize) -> String {
    if s.chars().count() <= max {
        s.to_string()
    } else {
        let mut out: String = s.chars().take(max.saturating_sub(1)).collect();
        out.push('…');
        out
    }
}

fn parse_frontmatter(md: &str) -> Option<(BTreeMap<String, String>, String)> {
    let s = md.strip_prefix('\u{feff}').unwrap_or(md);
    let rest = s.strip_prefix("---\r\n").or_else(|| s.strip_prefix("---\n"))?;
    let (end, after_len) = if let Some(i) = rest.find("\n---\r\n") {
        (i, 6)
    } else if let Some(i) = rest.find("\n---\n") {
        (i, 5)
    } else if rest.ends_with("\n---") {
        (rest.len() - 4, 4)
    } else {
        return None;
    };
    let fm_text = &rest[..end];
    let body = &rest[end + after_len..];

    let mut map = BTreeMap::new();
    let mut cur_key: Option<String> = None;
    let mut block_buf: Vec<String> = Vec::new();
    let mut in_block = false;
    let mut fold = false;

    for line in fm_text.lines() {
        if in_block {
            if line.starts_with("  ") || line.starts_with('\t') || line.trim().is_empty() {
                let t = line.trim();
                if !t.is_empty() {
                    block_buf.push(t.to_string());
                }
                continue;
            } else if let Some(k) = cur_key.take() {
                map.insert(k, block_buf.join(if fold { " " } else { "\n" }));
                block_buf.clear();
                in_block = false;
            }
        }
        if line.starts_with(' ') || line.starts_with('\t') || line.trim().is_empty() {
            continue;
        }
        if let Some((k, v)) = line.split_once(':') {
            let key = k.trim().to_string();
            let val = v.trim();
            if val == ">" || val == ">-" || val == "|" || val == "|-" {
                cur_key = Some(key);
                in_block = true;
                fold = val.starts_with('>');
                block_buf.clear();
            } else {
                let cleaned = val.trim_matches('"').trim_matches('\'').to_string();
                map.insert(key, cleaned);
            }
        }
    }
    if in_block {
        if let Some(k) = cur_key {
            map.insert(k, block_buf.join(if fold { " " } else { "\n" }));
        }
    }
    Some((map, body.to_string()))
}

fn collect_skills(dir: &Path, parent: Option<&str>, depth: usize, out: &mut Vec<SkillInfo>) {
    if depth == 0 || !dir.is_dir() {
        return;
    }
    let Ok(entries) = fs::read_dir(dir) else { return };
    let mut paths: Vec<(String, PathBuf)> = entries
        .filter_map(|e| e.ok())
        .map(|e| (e.file_name().to_string_lossy().into_owned(), e.path()))
        .filter(|(n, _)| !n.starts_with('.') && n != "node_modules" && n != "__pycache__")
        .collect();
    paths.sort_by(|a, b| a.0.cmp(&b.0));

    for (name, path) in paths {
        // fs::metadata follows Windows junctions/symlinks.
        let Ok(meta) = fs::metadata(&path) else { continue };
        if !meta.is_dir() {
            continue;
        }
        let skill_md = path.join("SKILL.md");
        if skill_md.is_file() {
            if let Ok(content) = read_utf8_no_bom(&skill_md) {
                if let Some((fm, _)) = parse_frontmatter(&content) {
                    let fm_name = fm.get("name").cloned().unwrap_or_else(|| name.clone());
                    let desc = fm.get("description").cloned().unwrap_or_default();
                    let desc_lower = desc.to_lowercase();
                    out.push(SkillInfo {
                        id: name.clone(),
                        parent: parent.map(|p| p.to_string()),
                        skill_md,
                        name: fm_name,
                        description: desc,
                        desc_lower,
                    });
                }
            }
        }
        // Recurse for nested skill packs (e.g. gsap/gsap-core, motion-anything/decision).
        if depth > 1 {
            let next_parent = parent.unwrap_or(&name);
            collect_skills(&path, Some(next_parent), depth - 1, out);
        }
    }
}

fn parse_policy_table(path: &Path) -> Vec<PolicyRule> {
    let Ok(text) = read_utf8_no_bom(path) else { return Vec::new() };
    let mut rules = Vec::new();
    for line in text.lines() {
        let trimmed = line.trim();
        if !trimmed.starts_with('|') {
            continue;
        }
        let cols: Vec<&str> = trimmed.trim_matches('|').split('|').map(|c| c.trim()).collect();
        if cols.len() < 2 {
            continue;
        }
        let trigger = cols[0];
        if trigger.is_empty()
            || trigger.starts_with("---")
            || trigger.to_lowercase().starts_with("task is about")
            || trigger.to_lowercase().starts_with("trigger")
        {
            continue;
        }
        let mut skills = Vec::new();
        let target = cols[1];
        let mut rest = target;
        while let Some(start) = rest.find('`') {
            let after = &rest[start + 1..];
            let Some(end) = after.find('`') else { break };
            let id = after[..end].trim();
            if !id.is_empty()
                && !id.ends_with('*')
                && id.chars().next().is_some_and(|c| c.is_ascii_alphabetic())
                && id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_' || c == '.')
            {
                skills.push(id.to_string());
            }
            rest = &after[end + 1..];
        }
        if !skills.is_empty() {
            rules.push(PolicyRule {
                trigger: trigger.to_string(),
                skills,
            });
        }
    }
    rules
}

fn str_vec(val: Option<&Value>) -> Vec<String> {
    val.and_then(|v| v.as_array())
        .map(|arr| {
            arr.iter()
                .filter_map(|x| x.as_str().map(|s| s.to_string()))
                .collect()
        })
        .unwrap_or_default()
}

fn load_ecosystem(root: PathBuf) -> Result<Ecosystem, String> {
    let home = home_dir();
    let shared_skills_dir = home.join(".agents").join("skills");

    // 1. Load skills (top-level + nested sub-skills up to depth 3).
    let mut skills = Vec::new();
    collect_skills(&shared_skills_dir, None, 3, &mut skills);
    let mut skill_map = BTreeMap::new();
    for (idx, s) in skills.iter().enumerate() {
        skill_map.entry(s.id.clone()).or_insert(idx);
        skill_map.entry(s.name.clone()).or_insert(idx);
    }

    // 2. Load RESOURCE-REGISTRY.json.
    let reg_path = root.join("RESOURCE-REGISTRY.json");
    let reg_text = read_utf8_no_bom(&reg_path)?;
    let reg_json = json::parse(&reg_text).map_err(|e| format!("RESOURCE-REGISTRY.json: {}", e))?;
    let mut resources = Vec::new();
    if let Some(obj) = reg_json.get("resources").and_then(|v| v.as_object()) {
        for (id, entry) in obj {
            let path = entry.get("path").and_then(|v| v.as_str()).unwrap_or("").to_string();
            let use_when = str_vec(entry.get("useWhen"));
            let do_not_use_when = str_vec(entry.get("doNotUseWhen"));
            let use_when_lower = use_when.iter().map(|s| s.to_lowercase()).collect();
            let do_not_lower = do_not_use_when.iter().map(|s| s.to_lowercase()).collect();
            resources.push(ResourceInfo {
                id: id.clone(),
                path,
                use_when,
                do_not_use_when,
                use_when_lower,
                do_not_lower,
            });
        }
    }

    // 3. Load game-animation-knowledge/metadata.json (optional if absent).
    let mut techniques = Vec::new();
    let mut verified_engines = BTreeSet::new();
    let meta_path = root.join("game-animation-knowledge").join("metadata.json");
    if meta_path.is_file() {
        if let Ok(mt) = read_utf8_no_bom(&meta_path) {
            if let Ok(mj) = json::parse(&mt) {
                if let Some(arr) = mj.get("techniques").and_then(|v| v.as_array()) {
                    for item in arr {
                        let frameworks = str_vec(item.get("frameworks"));
                        for fw in &frameworks {
                            verified_engines.insert(fw.to_lowercase());
                        }
                        if let Some(src) = item.get("source").and_then(|v| v.as_str()) {
                            let sl = src.to_lowercase();
                            for candidate in ["three", "r3f", "godot", "bevy", "3d.city", "punchy"] {
                                if sl.contains(candidate) {
                                    verified_engines.insert(candidate.to_string());
                                }
                            }
                        }
                        techniques.push(TechniqueInfo {
                            id: item.get("id").and_then(|v| v.as_str()).unwrap_or("").to_string(),
                            name: item.get("name").and_then(|v| v.as_str()).unwrap_or("").to_string(),
                            category: item.get("category").and_then(|v| v.as_str()).unwrap_or("").to_string(),
                            source_path: item.get("sourcePath").and_then(|v| v.as_str()).unwrap_or("").to_string(),
                            frameworks,
                            confidence: item.get("confidence").and_then(|v| v.as_str()).unwrap_or("").to_string(),
                        });
                    }
                }
            }
        }
    }

    // 4. Load deterministic trigger table from GLOBAL-AGENT-POLICY.md.
    let policy_rules = parse_policy_table(&root.join("GLOBAL-AGENT-POLICY.md"));

    Ok(Ecosystem {
        home,
        root,
        shared_skills_dir,
        skills,
        skill_map,
        resources,
        techniques,
        verified_engines,
        policy_rules,
    })
}

fn route(eco: &Ecosystem, query: &str) -> RouteResult {
    let start = Instant::now();
    let q_lower = query.to_lowercase();
    let q_tokens = tokenize(query);

    let graphics_hits: Vec<&str> = GRAPHICS_SIGNALS
        .iter()
        .copied()
        .filter(|k| q_lower.contains(k))
        .collect();
    let backend_hits: Vec<&str> = BACKEND_SIGNALS
        .iter()
        .copied()
        .filter(|k| q_lower.contains(k))
        .collect();

    let is_graphics = !graphics_hits.is_empty();
    let is_backend = !backend_hits.is_empty() && !is_graphics;

    // 1. Score skills.
    let mut skill_scores: BTreeMap<String, (i32, Vec<String>)> = BTreeMap::new();
    let add_score = |map: &mut BTreeMap<String, (i32, Vec<String>)>, id: &str, pts: i32, reason: String| {
        let entry = map.entry(id.to_string()).or_insert((0, Vec::new()));
        entry.0 += pts;
        if !entry.1.contains(&reason) {
            entry.1.push(reason);
        }
    };

    // High-precision intent rules.
    for rule in INTENT_RULES {
        let mut matched = Vec::new();
        for p in rule.phrases {
            if q_lower.contains(p) {
                matched.push(*p);
            }
        }
        for kw in rule.keywords {
            if q_lower.contains(kw) {
                matched.push(*kw);
            }
        }
        if !matched.is_empty() {
            let reason = format!("{} [{}]", rule.label, matched.join(", "));
            for &sid in rule.skills {
                let resolved = if eco.skill_map.contains_key(sid) { sid } else { continue };
                let bonus = if matched.len() > 1 { 12 } else { 0 };
                add_score(&mut skill_scores, resolved, rule.boost + bonus, reason.clone());
            }
        }
    }

    // Refine GSAP sub-skill selection when `gsap` appears.
    if q_lower.contains("gsap") {
        if q_lower.contains("react") || q_lower.contains("next") || q_lower.contains("usegsap") {
            add_score(&mut skill_scores, "gsap-react", 56, "GSAP used inside React/Next.js".into());
        }
        if q_lower.contains("scroll") {
            add_score(&mut skill_scores, "gsap-scrolltrigger", 56, "GSAP ScrollTrigger scroll/pin/scrub".into());
        }
        if q_lower.contains("timeline") {
            add_score(&mut skill_scores, "gsap-timeline", 54, "GSAP timeline sequencing".into());
        }
        if q_lower.contains("vue") || q_lower.contains("svelte") {
            add_score(&mut skill_scores, "gsap-frameworks", 54, "GSAP in Vue/Svelte".into());
        }
    }

    // Policy trigger table fallback matching.
    for pr in &eco.policy_rules {
        let t_tokens = tokenize(&pr.trigger);
        let overlap: Vec<&String> = t_tokens
            .iter()
            .filter(|t| q_tokens.iter().any(|qt| qt == *t))
            .collect();
        if overlap.len() >= 2 {
            let reason = format!("policy trigger \"{}\" ({} hits)", truncate(&pr.trigger, 52), overlap.len());
            for sid in &pr.skills {
                if eco.skill_map.contains_key(sid) {
                    add_score(&mut skill_scores, sid, (overlap.len() as i32) * 8, reason.clone());
                }
            }
        }
    }

    // Token match against every skill id + SKILL.md description.
    for s in &eco.skills {
        let mut pts = 0;
        let mut hits = Vec::new();
        let id_l = s.id.to_lowercase();
        if q_lower.contains(&id_l) && id_l.len() >= 4 {
            pts += 40;
            hits.push(format!("exact id '{}'", s.id));
        }
        let mut desc_hits = 0;
        for tok in &q_tokens {
            if tok.len() >= 4 && s.desc_lower.contains(tok.as_str()) {
                desc_hits += 1;
                if hits.len() < 4 {
                    hits.push(tok.clone());
                }
            }
        }
        pts += (desc_hits * 5).min(25);
        if pts >= 15 {
            add_score(&mut skill_scores, &s.id, pts, format!("description match [{}]", hits.join(", ")));
        }
    }

    // Never force UI-only motion skills into pure backend tasks unless explicitly named.
    if is_backend && !q_lower.contains("security") && !q_lower.contains("owasp") && !q_lower.contains("pentest") {
        skill_scores.retain(|id, _| {
            matches!(id.as_str(), "ponytail" | "codebase-memory" | "serena" | "strix" | "find-skills")
                || q_lower.contains(&id.to_lowercase())
        });
    }

    let mut ranked_skills: Vec<Recommendation> = skill_scores
        .into_iter()
        .filter_map(|(id, (score, reasons))| {
            if score < 20 {
                return None;
            }
            let &idx = eco.skill_map.get(&id)?;
            let s = &eco.skills[idx];
            Some(Recommendation {
                id: s.id.clone(),
                kind: "skill",
                score,
                path: s.skill_md.display().to_string(),
                when_to_use: truncate(&s.description, 150),
                do_not_use_when: None,
                reasons,
            })
        })
        .collect();
    ranked_skills.sort_by(|a, b| b.score.cmp(&a.score).then_with(|| a.id.cmp(&b.id)));
    ranked_skills.truncate(MAX_SKILLS_PER_TASK);

    // 2. Score registry resources.
    let mut ranked_resources: Vec<Recommendation> = Vec::new();
    for r in &eco.resources {
        let mut score = 0;
        let mut reasons = Vec::new();
        let mut excluded = false;

        for excl in &r.do_not_lower {
            if is_backend && excl.contains("backend") {
                excluded = true;
            }
            if !is_graphics && r.id == "game-animation-knowledge" && excl.contains("ordinary 2d ui") {
                // Only exclude when user explicitly asks for ordinary UI transitions.
                if q_lower.contains("button hover") || q_lower.contains("modal reveal") || q_lower.contains("page transition") {
                    excluded = true;
                }
            }
        }
        if excluded {
            continue;
        }

        if r.id == "game-animation-knowledge" && is_graphics {
            score += 65;
            reasons.push(format!("matched graphics signals [{}]", graphics_hits.join(", ")));
        }

        for (i, uw) in r.use_when_lower.iter().enumerate() {
            if uw.len() >= 4 && q_lower.contains(uw.as_str()) {
                score += 28;
                reasons.push(format!("useWhen: \"{}\"", truncate(&r.use_when[i], 64)));
            } else {
                let ut = tokenize(uw);
                let hits = ut.iter().filter(|t| t.len() >= 4 && q_tokens.contains(*t)).count();
                if hits >= 2 {
                    score += (hits as i32) * 8;
                    reasons.push(format!("useWhen ({} hits): \"{}\"", hits, truncate(&r.use_when[i], 52)));
                }
            }
        }

        if is_backend && matches!(r.id.as_str(), "game-animation-knowledge" | "ui-ux-motion" | "motion-intelligence" | "animated-components" | "3d-charts" | "3d-analytics" | "3d-globe" | "glass-ui" | "ui-reference") {
            continue;
        }

        if score >= 20 {
            let full_path = if r.path.starts_with("EXTERNAL:") || r.path.starts_with("MODEL-HUB") {
                r.path.clone()
            } else {
                eco.root.join(&r.path).display().to_string()
            };
            ranked_resources.push(Recommendation {
                id: r.id.clone(),
                kind: "resource",
                score,
                path: full_path,
                when_to_use: r.use_when.first().cloned().unwrap_or_default(),
                do_not_use_when: r.do_not_use_when.first().cloned(),
                reasons,
            });
        }
    }
    ranked_resources.sort_by(|a, b| b.score.cmp(&a.score).then_with(|| a.id.cmp(&b.id)));
    ranked_resources.truncate(4);

    // 3. Engine gap detection & technique lookup for graphics tasks.
    let mut matched_techniques = Vec::new();
    let mut gap_warning = None;
    if is_graphics {
        let unsupported: Option<&&str> = KNOWN_EXTERNAL_ENGINES
            .iter()
            .find(|eng| q_lower.contains(**eng) && !eco.verified_engines.iter().any(|v| v.contains(**eng)));

        if let Some(eng) = unsupported {
            let mut avail: Vec<&str> = eco.verified_engines.iter().map(|s| s.as_str()).collect();
            avail.sort();
            gap_warning = Some(format!(
                "Target engine '{}' is NOT present in verified game-animation-knowledge sources (verified: {}). Do not invent engine-specific APIs or source files; use general math/architecture patterns only.",
                eng,
                avail.join(", ")
            ));
        } else {
            let mut scored: Vec<(usize, &TechniqueInfo)> = eco
                .techniques
                .iter()
                .map(|t| {
                    let hay = format!("{} {} {} {}", t.id, t.name, t.category, t.frameworks.join(" ")).to_lowercase();
                    let s = q_tokens.iter().filter(|tok| tok.len() >= 3 && hay.contains(tok.as_str())).count();
                    (s, t)
                })
                .filter(|(s, _)| *s >= 2)
                .collect();
            scored.sort_by(|a, b| b.0.cmp(&a.0).then_with(|| a.1.id.cmp(&b.1.id)));
            matched_techniques = scored.into_iter().take(3).map(|(_, t)| t.clone()).collect();
        }
    }

    // 4. Classify overall task.
    let has_ui_motion = ranked_skills.iter().any(|s| {
        matches!(s.id.as_str(), "motion-anything" | "motion-ui" | "animate" | "choreograph" | "gestures" | "bang-motion")
            || s.id.starts_with("gsap-")
    });
    let task_class = if is_graphics && has_ui_motion {
        "combined-ui-motion-and-3d-graphics".to_string()
    } else if is_graphics {
        if gap_warning.is_some() {
            "graphics-unsupported-engine-gap".to_string()
        } else {
            "graphics-3d-or-game".to_string()
        }
    } else if is_backend {
        "backend-non-graphics".to_string()
    } else if !ranked_skills.is_empty() {
        "skill-matched".to_string()
    } else {
        "general-coding".to_string()
    };

    let bypass_note = if is_backend {
        Some(format!(
            "Bypassed UI/graphics resources (matched backend signals: [{}]). Use project-native code + ponytail/codebase-memory.",
            backend_hits.join(", ")
        ))
    } else if ranked_skills.is_empty() && ranked_resources.is_empty() {
        Some("No specialized skill matched. Proceed with default ponytail (minimal change) + codebase-memory/memorygraph when helpful.".to_string())
    } else {
        None
    };

    RouteResult {
        query: query.to_string(),
        task_class,
        skills: ranked_skills,
        resources: ranked_resources,
        matched_techniques,
        gap_warning,
        bypass_note,
        elapsed_us: start.elapsed().as_micros(),
    }
}

fn print_route_text(r: &RouteResult) {
    println!("Task:  {}", r.query);
    println!("Class: {}  ({} us)", r.task_class, r.elapsed_us);
    println!();

    if let Some(gap) = &r.gap_warning {
        println!("GAP WARNING:");
        println!("  {}", gap);
        println!();
    }

    if let Some(note) = &r.bypass_note {
        println!("NOTE: {}", note);
        println!();
    }

    println!("SKILLS TO LOAD (max {}):", MAX_SKILLS_PER_TASK);
    if r.skills.is_empty() {
        println!("  (none)");
    } else {
        for (i, s) in r.skills.iter().enumerate() {
            println!("  {}. {}  [score {}]", i + 1, s.id, s.score);
            println!("     path: {}", s.path);
            println!("     when: {}", s.when_to_use);
            for reason in s.reasons.iter().take(2) {
                println!("     why:  {}", reason);
            }
        }
    }

    if !r.resources.is_empty() {
        println!();
        println!("REGISTRY RESOURCES:");
        for (i, res) in r.resources.iter().enumerate() {
            println!("  {}. {}  [score {}]", i + 1, res.id, res.score);
            println!("     path: {}", res.path);
            if let Some(r0) = res.reasons.first() {
                println!("     why:  {}", r0);
            }
            if let Some(dnu) = &res.do_not_use_when {
                println!("     skip: {}", truncate(dnu, 120));
            }
        }
    }

    if !r.matched_techniques.is_empty() {
        println!();
        println!("VERIFIED GRAPHICS TECHNIQUES:");
        for t in &r.matched_techniques {
            println!("  - {} ({}) [{}]", t.id, t.name, t.confidence);
            println!("    source: {}", t.source_path);
        }
    }
}

fn print_route_json(r: &RouteResult) {
    let rec_json = |items: &[Recommendation]| -> String {
        items
            .iter()
            .map(|x| {
                let reasons = x.reasons.iter().map(|s| escape_json(s)).collect::<Vec<_>>().join(",");
                let dnu = x.do_not_use_when.as_ref().map(|s| escape_json(s)).unwrap_or_else(|| "null".into());
                format!(
                    "{{\"id\":{},\"kind\":{},\"score\":{},\"path\":{},\"whenToUse\":{},\"doNotUseWhen\":{},\"reasons\":[{}]}}",
                    escape_json(&x.id), escape_json(x.kind), x.score, escape_json(&x.path),
                    escape_json(&x.when_to_use), dnu, reasons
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
    let gap = r.gap_warning.as_ref().map(|s| escape_json(s)).unwrap_or_else(|| "null".into());
    let bypass = r.bypass_note.as_ref().map(|s| escape_json(s)).unwrap_or_else(|| "null".into());
    println!(
        "{{\"query\":{},\"taskClass\":{},\"elapsedUs\":{},\"skills\":[{}],\"resources\":[{}],\"techniques\":[{}],\"gapWarning\":{},\"bypassNote\":{}}}",
        escape_json(&r.query), escape_json(&r.task_class), r.elapsed_us,
        rec_json(&r.skills), rec_json(&r.resources), techs, gap, bypass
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

    // 1. Registry parity check.
    let ws_reg = eco.root.join("RESOURCE-REGISTRY.json");
    let gl_reg = eco.home.join(".ai-global").join("RESOURCE-REGISTRY.json");
    match (fs::read(&ws_reg), fs::read(&gl_reg)) {
        (Ok(a), Ok(b)) if a == b => checks_passed += 1,
        (Ok(_), Ok(_)) => errors.push("RESOURCE-REGISTRY.json differs from ~/.ai-global/RESOURCE-REGISTRY.json".into()),
        _ => errors.push("missing workspace or global RESOURCE-REGISTRY.json".into()),
    }

    // 2. Registry path resolution.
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

    // 3. Shared skills integrity (frontmatter + name == dir + live link).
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
                    // Container dir like `gsap/` must contain nested SKILL.md files.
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

    // 4. Five-agent mirror parity.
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

    // 5. Routing tables across all instruction files resolve in shared skills.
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
        println!("SKILL-ROUTER VALIDATION");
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
    }
    let cases = [
        Case { prompt: "I need a toast notification component with Sonner in React", expect_skill: Some("ask-sonner"), expect_resource: None, expect_gap: false, expect_backend_bypass: false },
        Case { prompt: "Check my UI for generic AI-generated design patterns and unslop it", expect_skill: Some("unslop"), expect_resource: None, expect_gap: false, expect_backend_bypass: false },
        Case { prompt: "Run a design audit and contrast check on my dashboard UI", expect_skill: Some("impeccable"), expect_resource: None, expect_gap: false, expect_backend_bypass: false },
        Case { prompt: "Build a new landing page portfolio site from a brief", expect_skill: Some("taste-skill"), expect_resource: None, expect_gap: false, expect_backend_bypass: false },
        Case { prompt: "Create a cinematic promo video opener with kinetic typography and render to MP4", expect_skill: Some("bang-motion"), expect_resource: None, expect_gap: false, expect_backend_bypass: false },
        Case { prompt: "Reverse engineer this screenshot mockup before implementing", expect_skill: Some("reference-analysis"), expect_resource: None, expect_gap: false, expect_backend_bypass: false },
        Case { prompt: "Add a swipe to dismiss bottom sheet gesture", expect_skill: Some("gestures"), expect_resource: None, expect_gap: false, expect_backend_bypass: false },
        Case { prompt: "My React animation drops frames and stutters with jank", expect_skill: Some("animation-performance"), expect_resource: None, expect_gap: false, expect_backend_bypass: false },
        Case { prompt: "Build a GSAP ScrollTrigger pinned section in React", expect_skill: Some("gsap-react"), expect_resource: None, expect_gap: false, expect_backend_bypass: false },
        Case { prompt: "Rebuild this reference image as a procedural Three.js model with img2threejs", expect_skill: Some("img2threejs"), expect_resource: None, expect_gap: false, expect_backend_bypass: false },
        Case { prompt: "Run an authorized OWASP security review and find vulnerabilities", expect_skill: Some("strix"), expect_resource: None, expect_gap: false, expect_backend_bypass: false },
        Case { prompt: "Add real-time speech-to-text audio transcription with AssemblyAI", expect_skill: Some("assemblyai"), expect_resource: None, expect_gap: false, expect_backend_bypass: false },
        Case { prompt: "Implement a 2D game camera with deadzone and horizontal follow", expect_skill: None, expect_resource: Some("game-animation-knowledge"), expect_gap: false, expect_backend_bypass: false },
        Case { prompt: "Build a Nanite-style meshlet streamer for Defold engine", expect_skill: None, expect_resource: Some("game-animation-knowledge"), expect_gap: true, expect_backend_bypass: false },
        Case { prompt: "Fix JWT authentication token refresh expiry bug in an Express.js REST API", expect_skill: None, expect_resource: None, expect_gap: false, expect_backend_bypass: true },
        Case { prompt: "Build a landing page hero with a GSAP text entrance and a Three.js floating 3D object", expect_skill: Some("gsap-core"), expect_resource: Some("game-animation-knowledge"), expect_gap: false, expect_backend_bypass: false },
    ];

    let mut passed = 0usize;
    let mut total_us = 0u128;
    for (i, c) in cases.iter().enumerate() {
        let r = route(eco, c.prompt);
        total_us += r.elapsed_us;
        let skill_ok = c.expect_skill.map(|s| r.skills.iter().any(|x| x.id == s)).unwrap_or(true);
        let res_ok = c.expect_resource.map(|x| r.resources.iter().any(|y| y.id == x)).unwrap_or(true);
        let gap_ok = if c.expect_gap { r.gap_warning.is_some() } else { r.gap_warning.is_none() };
        let bypass_ok = if c.expect_backend_bypass {
            r.task_class == "backend-non-graphics" && r.resources.is_empty()
        } else {
            true
        };
        let cap_ok = r.skills.len() <= MAX_SKILLS_PER_TASK;
        let ok = skill_ok && res_ok && gap_ok && bypass_ok && cap_ok;
        if ok {
            passed += 1;
            println!("  [PASS {:02}] ({:>4} us) {} -> skills=[{}] res=[{}]",
                i + 1, r.elapsed_us, truncate(c.prompt, 46),
                r.skills.iter().map(|s| s.id.as_str()).collect::<Vec<_>>().join(","),
                r.resources.iter().map(|s| s.id.as_str()).collect::<Vec<_>>().join(","));
        } else {
            println!("  [FAIL {:02}] {} -> class={} skills=[{}] res=[{}] gap={}",
                i + 1, c.prompt, r.task_class,
                r.skills.iter().map(|s| s.id.as_str()).collect::<Vec<_>>().join(","),
                r.resources.iter().map(|s| s.id.as_str()).collect::<Vec<_>>().join(","),
                r.gap_warning.is_some());
        }
    }
    let avg = total_us / (cases.len() as u128);
    println!();
    println!("BENCHMARK: {}/{} passed | avg {} us/route | total {} us", passed, cases.len(), avg, total_us);
    if passed == cases.len() { ExitCode::SUCCESS } else { ExitCode::FAILURE }
}

fn print_help() {
    println!(
        "skill-router 0.1.0 — zero-dependency Rust skill & resource router\n\n\
         USAGE:\n\
           skill-router route \"<task description>\" [--json] [--root <dir>]\n\
           skill-router \"<task description>\" [--json]\n\
           skill-router list [--json] [--root <dir>]\n\
           skill-router validate [--json] [--root <dir>]\n\
           skill-router benchmark [--root <dir>]"
    );
}

fn main() -> ExitCode {
    let args: Vec<String> = env::args().skip(1).collect();
    if args.is_empty() || args.iter().any(|a| a == "-h" || a == "--help") {
        print_help();
        return ExitCode::SUCCESS;
    }

    let mut as_json = false;
    let mut root = PathBuf::from(DEFAULT_ROOT);
    let mut positional = Vec::new();
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--json" => { as_json = true; i += 1; }
            "--root" => {
                if let Some(p) = args.get(i + 1) {
                    root = PathBuf::from(p);
                    i += 2;
                } else {
                    eprintln!("error: --root requires a directory path");
                    return ExitCode::FAILURE;
                }
            }
            _ => { positional.push(args[i].clone()); i += 1; }
        }
    }

    if !root.join("RESOURCE-REGISTRY.json").is_file() {
        if let Ok(cwd) = env::current_dir() {
            if cwd.join("RESOURCE-REGISTRY.json").is_file() {
                root = cwd;
            }
        }
    }

    let eco = match load_ecosystem(root) {
        Ok(e) => e,
        Err(err) => {
            eprintln!("error loading ecosystem: {}", err);
            return ExitCode::FAILURE;
        }
    };

    match positional.first().map(|s| s.as_str()) {
        Some("list") => { cmd_list(&eco, as_json); ExitCode::SUCCESS }
        Some("validate") => cmd_validate(&eco, as_json),
        Some("benchmark") => cmd_benchmark(&eco),
        Some("route") => {
            let query = positional[1..].join(" ");
            if query.trim().is_empty() {
                eprintln!("error: route requires a task description");
                return ExitCode::FAILURE;
            }
            let r = route(&eco, &query);
            if as_json { print_route_json(&r); } else { print_route_text(&r); }
            ExitCode::SUCCESS
        }
        Some(_) => {
            let query = positional.join(" ");
            let r = route(&eco, &query);
            if as_json { print_route_json(&r); } else { print_route_text(&r); }
            ExitCode::SUCCESS
        }
        None => { print_help(); ExitCode::SUCCESS }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn json_parser_handles_bom_escapes_and_nested() {
        let v = json::parse("\u{feff}{\"a\":[1,true,null,\"hi\\n\\\"x\\\"\"],\"b\":{\"c\":3.5}}").unwrap();
        assert_eq!(v.get("b").unwrap().get("c"), Some(&Value::Number(3.5)));
        let arr = v.get("a").unwrap().as_array().unwrap();
        assert_eq!(arr[3].as_str(), Some("hi\n\"x\""));
    }

    #[test]
    fn frontmatter_handles_folded_description() {
        let md = "---\nname: demo-skill\ndescription: >\n  First line\n  second line\nlicense: MIT\n---\n# Body\n";
        let (fm, _) = parse_frontmatter(md).unwrap();
        assert_eq!(fm.get("name").map(String::as_str), Some("demo-skill"));
        assert_eq!(fm.get("description").map(String::as_str), Some("First line second line"));
        assert_eq!(fm.get("license").map(String::as_str), Some("MIT"));
    }

    #[test]
    fn live_ecosystem_routes_and_respects_max_three() {
        let eco = load_ecosystem(PathBuf::from(DEFAULT_ROOT)).unwrap();
        let r = route(&eco, "Fix JWT auth token refresh expiry in Express REST API");
        assert_eq!(r.task_class, "backend-non-graphics");
        assert!(r.resources.is_empty());

        let g = route(&eco, "Implement a Nanite meshlet streamer for Defold engine");
        assert!(g.gap_warning.is_some());

        let ui = route(&eco, "Create a cinematic promo video opener with kinetic typography and render to MP4");
        assert!(ui.skills.iter().any(|s| s.id == "bang-motion"));
        assert!(ui.skills.len() <= MAX_SKILLS_PER_TASK);
    }
}
