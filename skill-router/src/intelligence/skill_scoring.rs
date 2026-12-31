use crate::adaptive::memory::LearnedAdjustments;
use crate::intelligence::semantic_router::SemanticAnalysis;
use crate::intelligence::{MAX_SKILLS_CHAIN, MAX_SKILLS_DEFAULT};
use crate::loader::{tokenize, truncate};
use crate::types::{DuplicatePair, Ecosystem, Recommendation};
use std::collections::BTreeSet;

fn fallback_for(id: &str) -> Option<String> {
    match id {
        "video-production" => Some("bang-motion".into()),
        "bang-motion" => Some("video-production".into()),
        "taste-skill" => Some("unslop".into()),
        "unslop" => Some("impeccable".into()),
        "impeccable" => Some("unslop".into()),
        "gsap-core" | "gsap-react" => Some("motion-anything".into()),
        "motion-anything" => Some("animate".into()),
        "serena" => Some("codebase-memory".into()),
        "codebase-memory" => Some("serena".into()),
        "browserbase" => Some("webcmd-browser".into()),
        "webcmd-browser" => Some("browserbase".into()),
        _ => None,
    }
}

pub fn score_and_rank(
    eco: &Ecosystem,
    analysis: &SemanticAnalysis,
    _learned: &LearnedAdjustments,
) -> Vec<Recommendation> {
    let cap = if analysis.is_video_pipeline || analysis.is_publishing {
        MAX_SKILLS_CHAIN
    } else {
        MAX_SKILLS_DEFAULT
    };

    let mut ranked: Vec<Recommendation> = analysis
        .candidate_scores
        .iter()
        .filter_map(|(id, (score, reasons))| {
            if *score < 20 {
                return None;
            }
            let &idx = eco.skill_map.get(id)?;
            let s = &eco.skills[idx];
            let conf = ((*score as f32) / 100.0).clamp(0.20, 0.99);
            Some(Recommendation {
                id: s.id.clone(),
                kind: "skill",
                score: *score,
                confidence: (conf * 100.0).round() / 100.0,
                path: s.skill_md.display().to_string(),
                when_to_use: truncate(&s.description, 150),
                do_not_use_when: None,
                reasons: reasons.clone(),
                fallback: fallback_for(&s.id),
            })
        })
        .collect();

    ranked.sort_by(|a, b| b.score.cmp(&a.score).then_with(|| a.id.cmp(&b.id)));
    ranked.truncate(cap);
    ranked
}

pub fn detect_duplicates(eco: &Ecosystem, min_similarity: f32) -> Vec<DuplicatePair> {
    let mut token_sets: Vec<(&str, BTreeSet<String>)> = Vec::new();
    for s in &eco.skills {
        if s.parent.is_some() {
            continue;
        }
        let toks: BTreeSet<String> = tokenize(&s.description).into_iter().filter(|t| t.len() >= 4).collect();
        token_sets.push((s.id.as_str(), toks));
    }

    let mut pairs = Vec::new();
    for i in 0..token_sets.len() {
        for j in (i + 1)..token_sets.len() {
            let (id_a, set_a) = &token_sets[i];
            let (id_b, set_b) = &token_sets[j];
            if set_a.is_empty() || set_b.is_empty() {
                continue;
            }
            let shared: Vec<String> = set_a.intersection(set_b).cloned().collect();
            let union_len = set_a.union(set_b).count();
            if union_len == 0 {
                continue;
            }
            let sim = (shared.len() as f32) / (union_len as f32);
            if sim >= min_similarity {
                pairs.push(DuplicatePair {
                    skill_a: (*id_a).to_string(),
                    skill_b: (*id_b).to_string(),
                    similarity: (sim * 100.0).round() / 100.0,
                    shared_terms: shared.into_iter().take(8).collect(),
                });
            }
        }
    }
    pairs.sort_by(|a, b| b.similarity.partial_cmp(&a.similarity).unwrap_or(std::cmp::Ordering::Equal));
    pairs
}

pub fn discover_gaps(eco: &Ecosystem) -> Vec<String> {
    let mut gaps = Vec::new();
    let expected_areas = [
        ("video-production", "AI/Remotion/Three.js video production"),
        ("video-editing", "FFmpeg post-production pipeline"),
        ("social-publisher", "YouTube & Instagram publishing"),
        ("mcp-reverse-engineering", "MCP & tool schema inspection"),
        ("agent-evolution", "Agent audits & approval-gated evolution"),
        ("adaptive-skill-memory", "Persistent skill learning memory"),
        ("ponytail", "Minimal/YAGNI coding discipline"),
        ("strix", "Authorized security testing"),
        ("unslop", "Anti-slop UI refinement"),
    ];
    for (id, desc) in expected_areas {
        if !eco.skill_map.contains_key(id) {
            gaps.push(format!("Missing skill '{}': {}", id, desc));
        }
    }
    gaps
}
