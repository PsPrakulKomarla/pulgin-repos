pub mod dependency_resolver;
pub mod semantic_router;
pub mod skill_scoring;
pub mod workflow_planner;

use crate::adaptive;
use crate::types::{Ecosystem, RouteResult};
use std::time::Instant;

pub const MAX_SKILLS_DEFAULT: usize = 3;
pub const MAX_SKILLS_CHAIN: usize = 5;

pub fn route(eco: &Ecosystem, query: &str, agent: Option<&str>) -> RouteResult {
    let start = Instant::now();
    let learned = adaptive::memory::load_learned_adjustments(&eco.root);
    let analysis = semantic_router::analyze(eco, query, agent, &learned);
    let scored = skill_scoring::score_and_rank(eco, &analysis, &learned);
    let resolved = dependency_resolver::resolve(eco, &analysis, scored);
    let plan = workflow_planner::build_plan(eco, &analysis, &resolved);

    RouteResult {
        query: query.to_string(),
        task_class: analysis.task_class,
        agent: agent.map(|s| s.to_string()),
        repo_context: eco.repo_context.clone(),
        skills: resolved.skills,
        resources: resolved.resources,
        matched_techniques: resolved.techniques,
        plan,
        gap_warning: resolved.gap_warning,
        bypass_note: analysis.bypass_note,
        elapsed_us: start.elapsed().as_micros(),
    }
}
