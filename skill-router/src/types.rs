use std::collections::{BTreeMap, BTreeSet};
use std::path::PathBuf;

#[derive(Debug, Clone)]
pub struct SkillInfo {
    pub id: String,
    pub parent: Option<String>,
    pub skill_md: PathBuf,
    pub name: String,
    pub description: String,
    pub desc_lower: String,
}

#[derive(Debug, Clone)]
pub struct ResourceInfo {
    pub id: String,
    pub path: String,
    pub use_when: Vec<String>,
    pub do_not_use_when: Vec<String>,
    pub use_when_lower: Vec<String>,
    pub do_not_lower: Vec<String>,
}

#[derive(Debug, Clone)]
pub struct TechniqueInfo {
    pub id: String,
    pub name: String,
    pub category: String,
    pub source_path: String,
    pub frameworks: Vec<String>,
    pub confidence: String,
}

#[derive(Debug, Clone)]
pub struct PolicyRule {
    pub trigger: String,
    pub skills: Vec<String>,
}

#[derive(Debug, Clone, Default)]
pub struct RepoContext {
    pub dir: String,
    pub languages: Vec<String>,
    pub frameworks: Vec<String>,
}

#[derive(Debug, Clone)]
pub struct Recommendation {
    pub id: String,
    pub kind: &'static str, // "skill" | "resource"
    pub score: i32,
    pub confidence: f32,
    pub path: String,
    pub when_to_use: String,
    pub do_not_use_when: Option<String>,
    pub reasons: Vec<String>,
    pub fallback: Option<String>,
}

#[derive(Debug, Clone)]
pub struct ExecutionPlan {
    pub task_type: String,
    pub skill_chain: Vec<String>,
    pub steps: Vec<String>,
    pub approval_gates: Vec<String>,
    pub learning_step: String,
}

#[derive(Debug, Clone)]
pub struct RouteResult {
    pub query: String,
    pub task_class: String,
    pub agent: Option<String>,
    pub repo_context: RepoContext,
    pub skills: Vec<Recommendation>,
    pub resources: Vec<Recommendation>,
    pub matched_techniques: Vec<TechniqueInfo>,
    pub plan: ExecutionPlan,
    pub gap_warning: Option<String>,
    pub bypass_note: Option<String>,
    pub elapsed_us: u128,
}

#[derive(Debug, Clone)]
pub struct DuplicatePair {
    pub skill_a: String,
    pub skill_b: String,
    pub similarity: f32,
    pub shared_terms: Vec<String>,
}

#[derive(Debug)]
pub struct Ecosystem {
    pub home: PathBuf,
    pub root: PathBuf,
    pub shared_skills_dir: PathBuf,
    pub skills: Vec<SkillInfo>,
    pub skill_map: BTreeMap<String, usize>,
    pub resources: Vec<ResourceInfo>,
    pub techniques: Vec<TechniqueInfo>,
    pub verified_engines: BTreeSet<String>,
    pub policy_rules: Vec<PolicyRule>,
    pub repo_context: RepoContext,
}
