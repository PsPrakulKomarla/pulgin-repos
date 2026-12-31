use crate::adaptive::memory::LearnedAdjustments;
use crate::loader::{tokenize, truncate};
use crate::types::Ecosystem;
use std::collections::BTreeMap;

pub const KNOWN_EXTERNAL_ENGINES: &[&str] = &[
    "defold", "unity", "unreal", "cryengine", "gamemaker", "rpg maker", "cocos", "construct",
    "phaser", "pixi", "babylon", "playcanvas", "raylib", "love2d", "monogame", "libgdx",
];

pub const GRAPHICS_SIGNALS: &[&str] = &[
    "game camera", "deadzone", "camera follow", "camera shake", "orbital camera", "orbit camera",
    "three.js", "threejs", "r3f", "webgl", "webgpu", "shader", "glsl", "gdshader", "pbr", "bloom",
    "dissolve", "particle", "environmental motion", "procedural terrain", "heightmap", "voxel",
    "gpu timestamp", "meshlet", "nanite", "virtualized geometry", "parallax", "sprite sheet",
    "sprite animation", "fresnel", "postprocessing", "post-processing", "frame loop",
];

pub const BACKEND_SIGNALS: &[&str] = &[
    "jwt", "auth", "oauth", "express", "fastify", "django", "flask", "spring", "rest api",
    "graphql", "sql", "postgres", "mysql", "sqlite", "mongodb", "redis", "migration", "endpoint",
    "webhook", "middleware", "token refresh", "api route", "backend", "microservice", "cron",
];

// Semantic concept clusters so natural-language requests match even without exact skill names.
const SEMANTIC_CONCEPTS: &[(&[&str], &[&str])] = &[
    (&["promotional video", "promo video", "commercial", "product video", "launch video", "60-second", "30-second", "video for my", "make a video", "create a video"], &["video-production", "taste-skill", "gsap-core"]),
    (&["trim", "cut video", "ffmpeg", "subtitles", "captions", "burn captions", "audio mix", "loudness", "aspect ratio", "render final video", "transcode", "1080x1920", "9:16"], &["video-editing"]),
    (&["upload", "publish", "instagram", "reels", "youtube", "shorts", "hashtags", "thumbnail", "schedule post", "social media"], &["social-publisher"]),
    (&["mcp server", "model context protocol", "tool schema", "json-rpc", "stdio transport", "streamable http", "reverse engineer mcp", "mcp protocol"], &["mcp-reverse-engineering"]),
    (&["agent audit", "optimize instructions", "evolution proposal", "evolve", "benchmark agents", "improve routing"], &["agent-evolution"]),
    (&["skill history", "learning loop", "record outcome", "skill performance", "workflow memory", "user preferences"], &["adaptive-skill-memory"]),
    (&["startup", "saas", "brand", "hero", "portfolio", "landing page"], &["taste-skill"]),
    (&["pentest", "owasp", "vulnerability", "security audit", "security scan", "xss", "sqli", "csrf"], &["strix"]),
    (&["slop", "vibecoded", "ai-generated", "generic ai", "polish ui", "clean up ui"], &["unslop"]),
    (&["ui audit", "design critique", "contrast check", "anti-pattern"], &["impeccable"]),
    (&["toast", "sonner", "toaster"], &["ask-sonner"]),
    (&["gesture", "swipe", "drag", "fling", "drawer", "bottom sheet", "pull to refresh"], &["gestures"]),
    (&["choreograph", "stagger", "cascade", "sequence", "hero entrance"], &["choreograph"]),
    (&["react native", "expo", "reanimated", "haptic"], &["animate-expo"]),
    (&["jank", "stutter", "choppy", "frame budget", "drop frames", "drops frames", "fps"], &["animation-performance"]),
    (&["cinematic", "motion graphic", "kinetic typography", "bumper", "ident", "explainer", "opener", "mp4"], &["bang-motion"]),
    (&["gsap", "scrolltrigger"], &["gsap-core"]),
    (&["image to 3d", "image-to-3d", "photo to 3d", "img2threejs", "reference image to three"], &["img2threejs"]),
    (&["symbol search", "rename symbol", "find callers", "find references", "semantic refactor", "lsp"], &["serena"]),
    (&["codebase architecture", "call chain", "dependency graph", "dead code", "impact analysis"], &["codebase-memory"]),
    (&["browser test", "browser automation", "e2e browser", "playwright", "browserbase"], &["browserbase"]),
    (&["speech to text", "speech-to-text", "audio transcription", "voice agent", "diarization", "assemblyai"], &["assemblyai"]),
    (&["clone website", "clone site", "reproduce site", "replicate site"], &["web-clone"]),
    (&["extract shader", "port shader", "extract webgl", "capture shader"], &["web-shader-extractor"]),
    (&["design.md", "extract design tokens", "extract colors", "site tokens"], &["web-to-design-md"]),
    (&["reverse engineer", "reference analysis", "mockup", "screenshot", "make it look like"], &["reference-analysis"]),
    (&["worst-case", "break-ui", "stress test ui", "stress-test ui", "overflow"], &["break-ui"]),
    (&["mobile-native", "pwa", "notch", "100vh", "feels wrong on my phone"], &["mobile-native"]),
    (&["apple-design", "apple style", "apple-style", "fluid interface", "ios spring"], &["apple-design"]),
    (&["choose animation", "animation stack", "page transition", "hover animation", "modal animation", "scroll reveal"], &["motion-anything"]),
    (&["animated react component", "animated component library", "motion-ui"], &["motion-ui"]),
    (&["what is it called when", "what's it called when", "motion vocabulary"], &["animation-vocabulary"]),
    (&["review animation", "review my animation", "critique motion"], &["review-animations"]),
    (&["improve animations", "audit animations", "audit the motion"], &["improve-animations"]),
    (&["what could be animated", "where to animate", "animation opportunities", "feel more alive"], &["find-animation-opportunities"]),
    (&["pick a ui library", "which ui library", "choose ui library"], &["pick-ui-library"]),
    (&["find a skill", "install a skill", "is there a skill", "discover skill"], &["find-skills"]),
    (&["webcmd", "sitemap", "scrape site"], &["webcmd-usage"]),
    (&["ponytail", "yagni", "simplest solution", "lazy mode", "over-engineered", "bloat"], &["ponytail"]),
];

pub struct SemanticAnalysis {
    pub q_lower: String,
    pub q_tokens: Vec<String>,
    pub is_graphics: bool,
    pub is_backend: bool,
    pub is_video_pipeline: bool,
    pub is_publishing: bool,
    pub graphics_hits: Vec<&'static str>,
    pub backend_hits: Vec<&'static str>,
    pub candidate_scores: BTreeMap<String, (i32, Vec<String>)>,
    pub task_class: String,
    pub bypass_note: Option<String>,
}

pub fn analyze(
    eco: &Ecosystem,
    query: &str,
    agent: Option<&str>,
    learned: &LearnedAdjustments,
) -> SemanticAnalysis {
    let q_lower = query.to_lowercase();
    let q_tokens = tokenize(query);

    let graphics_hits: Vec<&str> = GRAPHICS_SIGNALS.iter().copied().filter(|k| q_lower.contains(k)).collect();
    let backend_hits: Vec<&str> = BACKEND_SIGNALS.iter().copied().filter(|k| q_lower.contains(k)).collect();
    let is_graphics = !graphics_hits.is_empty();
    let is_backend = !backend_hits.is_empty() && !is_graphics;

    let is_video_pipeline = q_lower.contains("video") || q_lower.contains("reel") || q_lower.contains("remotion") || q_lower.contains("ffmpeg") || q_lower.contains("promotional");
    let is_publishing = q_lower.contains("youtube") || q_lower.contains("instagram") || q_lower.contains("publish") || q_lower.contains("upload");

    let mut scores: BTreeMap<String, (i32, Vec<String>)> = BTreeMap::new();
    let add = |map: &mut BTreeMap<String, (i32, Vec<String>)>, id: &str, pts: i32, reason: String| {
        let entry = map.entry(id.to_string()).or_insert((0, Vec::new()));
        entry.0 += pts;
        if !entry.1.contains(&reason) {
            entry.1.push(reason);
        }
    };

    // 1. Semantic concept matching.
    for (phrases, targets) in SEMANTIC_CONCEPTS {
        let hits: Vec<&str> = phrases.iter().copied().filter(|p| q_lower.contains(p)).collect();
        if !hits.is_empty() {
            let reason = format!("semantic concept [{}]", hits.join(", "));
            let bonus = if hits.len() > 1 { 12 } else { 0 };
            for &tid in *targets {
                if eco.skill_map.contains_key(tid) {
                    add(&mut scores, tid, 48 + bonus, reason.clone());
                }
            }
        }
    }

    // 2. GSAP sub-skill refinement.
    if q_lower.contains("gsap") || scores.contains_key("gsap-core") {
        if q_lower.contains("react") || q_lower.contains("next") || eco.repo_context.frameworks.iter().any(|f| f == "react" || f == "next") {
            if eco.skill_map.contains_key("gsap-react") {
                add(&mut scores, "gsap-react", 56, "GSAP in React/Next.js context".into());
            }
        }
        if q_lower.contains("scroll") {
            if eco.skill_map.contains_key("gsap-scrolltrigger") {
                add(&mut scores, "gsap-scrolltrigger", 56, "GSAP ScrollTrigger".into());
            }
        }
        if q_lower.contains("timeline") || is_video_pipeline {
            if eco.skill_map.contains_key("gsap-timeline") {
                add(&mut scores, "gsap-timeline", 52, "GSAP timeline sequencing".into());
            }
        }
        if q_lower.contains("vue") || q_lower.contains("svelte") {
            if eco.skill_map.contains_key("gsap-frameworks") {
                add(&mut scores, "gsap-frameworks", 54, "GSAP in Vue/Svelte".into());
            }
        }
    }

    // 3. Policy table fallback.
    for pr in &eco.policy_rules {
        let t_tokens = tokenize(&pr.trigger);
        let overlap: Vec<&String> = t_tokens.iter().filter(|t| q_tokens.contains(*t)).collect();
        if overlap.len() >= 2 {
            let reason = format!("policy trigger \"{}\" ({} hits)", truncate(&pr.trigger, 48), overlap.len());
            for sid in &pr.skills {
                if eco.skill_map.contains_key(sid) {
                    add(&mut scores, sid, (overlap.len() as i32) * 8, reason.clone());
                }
            }
        }
    }

    // 4. Token match against SKILL.md description & id.
    for s in &eco.skills {
        let mut pts = 0;
        let mut hits = Vec::new();
        let id_l = s.id.to_lowercase();
        if q_lower.contains(&id_l) && id_l.len() >= 4 {
            pts += 42;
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
            add(&mut scores, &s.id, pts, format!("description match [{}]", hits.join(", ")));
        }
    }

    // 5. Repo-context boost (languages/frameworks detected in workspace).
    if eco.repo_context.frameworks.iter().any(|f| f == "three") && is_graphics {
        if eco.skill_map.contains_key("img2threejs") && q_lower.contains("model") {
            add(&mut scores, "img2threejs", 12, "repo uses three.js".into());
        }
    }

    // 6. Agent-specific adaptation note.
    if let Some(ag) = agent {
        if ag == "opencode" && scores.contains_key("bang-motion") {
            add(&mut scores, "bang-motion", 4, "opencode native bang-motion support".into());
        }
    }

    // 7. Apply learned memory adjustments (positive or negative).
    for (sid, delta) in &learned.skill_deltas {
        if let Some(entry) = scores.get_mut(sid) {
            entry.0 += *delta;
            entry.1.push(format!("learned history ({:+})", delta));
        }
    }

    // 8. Guard: keep UI/video skills out of pure backend tasks unless explicitly requested.
    if is_backend && !q_lower.contains("security") && !q_lower.contains("owasp") && !q_lower.contains("pentest") {
        scores.retain(|id, _| {
            matches!(id.as_str(), "ponytail" | "codebase-memory" | "serena" | "strix" | "find-skills" | "mcp-reverse-engineering")
                || q_lower.contains(&id.to_lowercase())
        });
    }

    let has_ui_motion = scores.keys().any(|id| {
        matches!(id.as_str(), "motion-anything" | "motion-ui" | "animate" | "choreograph" | "gestures" | "bang-motion")
            || id.starts_with("gsap-")
    });

    let task_class = if is_video_pipeline && is_publishing {
        "video-production-and-publishing".to_string()
    } else if is_video_pipeline {
        "video-production-pipeline".to_string()
    } else if is_publishing {
        "social-publishing".to_string()
    } else if is_graphics && has_ui_motion {
        "combined-ui-motion-and-3d-graphics".to_string()
    } else if is_graphics {
        "graphics-3d-or-game".to_string()
    } else if is_backend {
        "backend-non-graphics".to_string()
    } else if !scores.is_empty() {
        "skill-matched".to_string()
    } else {
        "general-coding".to_string()
    };

    let bypass_note = if is_backend {
        Some(format!(
            "Bypassed UI/graphics/video skills (matched backend signals: [{}]). Use project-native code + ponytail/codebase-memory.",
            backend_hits.join(", ")
        ))
    } else if scores.is_empty() {
        Some("No specialized skill matched. Proceed with default ponytail (minimal change) + codebase-memory/memorygraph when helpful.".to_string())
    } else {
        None
    };

    SemanticAnalysis {
        q_lower,
        q_tokens,
        is_graphics,
        is_backend,
        is_video_pipeline,
        is_publishing,
        graphics_hits,
        backend_hits,
        candidate_scores: scores,
        task_class,
        bypass_note,
    }
}
