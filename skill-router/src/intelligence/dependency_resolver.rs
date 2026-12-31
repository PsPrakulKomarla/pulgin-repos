use crate::intelligence::semantic_router::{SemanticAnalysis, KNOWN_EXTERNAL_ENGINES};
use crate::loader::{tokenize, truncate};
use crate::types::{Ecosystem, Recommendation, TechniqueInfo};

pub struct ResolvedBundle {
    pub skills: Vec<Recommendation>,
    pub resources: Vec<Recommendation>,
    pub techniques: Vec<TechniqueInfo>,
    pub gap_warning: Option<String>,
}

pub fn resolve(
    eco: &Ecosystem,
    analysis: &SemanticAnalysis,
    mut skills: Vec<Recommendation>,
) -> ResolvedBundle {
    // Ensure video-production + video-editing + social-publisher chain resolves cleanly for video+publish tasks.
    if analysis.is_video_pipeline && analysis.is_publishing {
        for req in ["taste-skill", "video-production", "gsap-core", "video-editing", "social-publisher"] {
            if !skills.iter().any(|s| s.id == req) {
                if let Some(&idx) = eco.skill_map.get(req) {
                    let s = &eco.skills[idx];
                    skills.push(Recommendation {
                        id: s.id.clone(),
                        kind: "skill",
                        score: 40,
                        confidence: 0.72,
                        path: s.skill_md.display().to_string(),
                        when_to_use: truncate(&s.description, 150),
                        do_not_use_when: None,
                        reasons: vec!["chained workflow dependency".into()],
                        fallback: None,
                    });
                }
            }
        }
        // Keep deterministic workflow order for video+publish.
        let order = |id: &str| match id {
            "taste-skill" => 0,
            "video-production" => 1,
            "gsap-core" | "gsap-timeline" => 2,
            "video-editing" => 3,
            "social-publisher" => 4,
            _ => 5,
        };
        skills.sort_by_key(|s| order(&s.id));
        skills.truncate(5);
    }

    // Resolve matching registry resources.
    let mut resources = Vec::new();
    for r in &eco.resources {
        let mut score = 0;
        let mut reasons = Vec::new();
        let mut excluded = false;

        for excl in &r.do_not_lower {
            if analysis.is_backend && excl.contains("backend") {
                excluded = true;
            }
            if !analysis.is_graphics && r.id == "game-animation-knowledge" && excl.contains("ordinary 2d ui") {
                if analysis.q_lower.contains("button hover")
                    || analysis.q_lower.contains("modal reveal")
                    || analysis.q_lower.contains("page transition")
                {
                    excluded = true;
                }
            }
        }
        if excluded {
            continue;
        }
        if analysis.is_backend
            && matches!(
                r.id.as_str(),
                "game-animation-knowledge"
                    | "ui-ux-motion"
                    | "motion-intelligence"
                    | "animated-components"
                    | "3d-charts"
                    | "3d-analytics"
                    | "3d-globe"
                    | "glass-ui"
                    | "ui-reference"
            )
        {
            continue;
        }

        if r.id == "game-animation-knowledge" && analysis.is_graphics {
            score += 65;
            reasons.push(format!("matched graphics signals [{}]", analysis.graphics_hits.join(", ")));
        }

        for (i, uw) in r.use_when_lower.iter().enumerate() {
            if uw.len() >= 4 && analysis.q_lower.contains(uw.as_str()) {
                score += 28;
                reasons.push(format!("useWhen: \"{}\"", truncate(&r.use_when[i], 64)));
            } else {
                let ut = tokenize(uw);
                let hits = ut.iter().filter(|t| t.len() >= 4 && analysis.q_tokens.contains(*t)).count();
                if hits >= 2 {
                    score += (hits as i32) * 8;
                    reasons.push(format!("useWhen ({} hits): \"{}\"", hits, truncate(&r.use_when[i], 52)));
                }
            }
        }

        if score >= 20 {
            let full_path = if r.path.starts_with("EXTERNAL:") || r.path.starts_with("MODEL-HUB") {
                r.path.clone()
            } else {
                eco.root.join(&r.path).display().to_string()
            };
            let conf = ((score as f32) / 100.0).clamp(0.25, 0.99);
            resources.push(Recommendation {
                id: r.id.clone(),
                kind: "resource",
                score,
                confidence: (conf * 100.0).round() / 100.0,
                path: full_path,
                when_to_use: r.use_when.first().cloned().unwrap_or_default(),
                do_not_use_when: r.do_not_use_when.first().cloned(),
                reasons,
                fallback: None,
            });
        }
    }
    resources.sort_by(|a, b| b.score.cmp(&a.score).then_with(|| a.id.cmp(&b.id)));
    resources.truncate(4);

    // Engine gap detection & graphics technique lookup.
    let mut techniques = Vec::new();
    let mut gap_warning = None;
    if analysis.is_graphics {
        let unsupported: Option<&&str> = KNOWN_EXTERNAL_ENGINES
            .iter()
            .find(|eng| analysis.q_lower.contains(**eng) && !eco.verified_engines.iter().any(|v| v.contains(**eng)));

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
                    let s = analysis
                        .q_tokens
                        .iter()
                        .filter(|tok| tok.len() >= 3 && hay.contains(tok.as_str()))
                        .count();
                    (s, t)
                })
                .filter(|(s, _)| *s >= 2)
                .collect();
            scored.sort_by(|a, b| b.0.cmp(&a.0).then_with(|| a.1.id.cmp(&b.1.id)));
            techniques = scored.into_iter().take(3).map(|(_, t)| t.clone()).collect();
        }
    }

    ResolvedBundle {
        skills,
        resources,
        techniques,
        gap_warning,
    }
}
