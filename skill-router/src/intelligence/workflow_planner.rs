use crate::intelligence::dependency_resolver::ResolvedBundle;
use crate::intelligence::semantic_router::SemanticAnalysis;
use crate::types::{Ecosystem, ExecutionPlan};

pub fn build_plan(
    _eco: &Ecosystem,
    analysis: &SemanticAnalysis,
    resolved: &ResolvedBundle,
) -> ExecutionPlan {
    let skill_chain: Vec<String> = resolved.skills.iter().map(|s| s.id.clone()).collect();

    if analysis.is_video_pipeline && analysis.is_publishing {
        return ExecutionPlan {
            task_type: "Video production + publishing".into(),
            skill_chain,
            steps: vec![
                "Establish visual direction (taste-skill).".into(),
                "Generate storyboard & scene timing (video-production).".into(),
                "Produce scenes and animations (gsap / motion / Three.js).".into(),
                "Assemble, mix audio, burn subtitles & render final video (video-editing / ffmpeg).".into(),
                "Validate aspect ratios (16:9 / 9:16) and stream quality via ffprobe.".into(),
                "Generate platform-specific titles, descriptions, thumbnails & hashtags (social-publisher).".into(),
                "Request explicit user publishing approval before making posts public.".into(),
                "Publish to approved platforms and verify live URLs/IDs.".into(),
            ],
            approval_gates: vec![
                "Mandatory user approval before publishing publicly to Instagram or YouTube.".into(),
            ],
            learning_step: "Run `skill-router record` and `skill-router learn` to store skill performance and outcome.".into(),
        };
    }

    if analysis.is_video_pipeline {
        return ExecutionPlan {
            task_type: "Video production & editing".into(),
            skill_chain,
            steps: vec![
                "Establish visual direction and target aspect ratio.".into(),
                "Generate storyboard and produce animated/3D scenes.".into(),
                "Render, normalize audio, add subtitles, and validate via ffprobe.".into(),
            ],
            approval_gates: Vec::new(),
            learning_step: "Record render outcome via `skill-router record`.".into(),
        };
    }

    if analysis.q_lower.contains("mcp") {
        return ExecutionPlan {
            task_type: "MCP protocol analysis & implementation".into(),
            skill_chain,
            steps: vec![
                "Confirm server/endpoint is authorized locally or open-source.".into(),
                "Inspect transport (stdio / SSE / Streamable HTTP), initialize handshake, and list tools/resources/prompts.".into(),
                "Document verified schemas and implement compatible Rust/TS server.".into(),
            ],
            approval_gates: Vec::new(),
            learning_step: "Record MCP inspection outcome via `skill-router record`.".into(),
        };
    }

    if analysis.is_graphics {
        return ExecutionPlan {
            task_type: "3D / game graphics implementation".into(),
            skill_chain,
            steps: vec![
                "Identify target engine and check verified sources in game-animation-knowledge.".into(),
                "Read cited source files and confirm upstream license compatibility.".into(),
                "Adapt mathematical technique conservatively and run invariant checks.".into(),
            ],
            approval_gates: Vec::new(),
            learning_step: "Record graphics outcome in MemoryGraph and `skill-router record`.".into(),
        };
    }

    if analysis.is_backend {
        return ExecutionPlan {
            task_type: "Backend / systems engineering".into(),
            skill_chain,
            steps: vec![
                "Inspect existing project architecture and dependencies first.".into(),
                "Apply minimal targeted fix (ponytail discipline; Rust/Blood for native tooling).".into(),
                "Run unit/integration tests to verify fix.".into(),
            ],
            approval_gates: Vec::new(),
            learning_step: "Record task outcome via `skill-router record`.".into(),
        };
    }

    ExecutionPlan {
        task_type: analysis.task_class.clone(),
        skill_chain,
        steps: vec![
            "Load the recommended skill(s) (max 3-5) before writing output.".into(),
            "Execute task following loaded skill constraints and repo conventions.".into(),
            "Verify result with tests or visual check.".into(),
        ],
        approval_gates: Vec::new(),
        learning_step: "Record task outcome via `skill-router record`.".into(),
    }
}
