use crate::json::{self, escape_json};
use std::collections::BTreeMap;
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Debug, Default)]
pub struct LearnedAdjustments {
    pub skill_deltas: BTreeMap<String, i32>,
}

pub fn now_epoch_s() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

fn memory_dir(root: &Path) -> PathBuf {
    root.join("skill-router").join("memory")
}

pub fn load_learned_adjustments(root: &Path) -> LearnedAdjustments {
    let mut adj = LearnedAdjustments::default();
    let usage_path = memory_dir(root).join("skill-usage.jsonl");
    let Ok(raw) = fs::read_to_string(&usage_path) else {
        return adj;
    };
    let mut counts: BTreeMap<String, (i32, i32)> = BTreeMap::new(); // (success, fail)
    for line in raw.lines() {
        let t = line.trim();
        if t.is_empty() {
            continue;
        }
        if let Ok(v) = json::parse(t) {
            let skill = v.get("skill").and_then(|x| x.as_str()).unwrap_or("");
            let outcome = v.get("outcome").and_then(|x| x.as_str()).unwrap_or("");
            if !skill.is_empty() {
                let entry = counts.entry(skill.to_string()).or_insert((0, 0));
                if outcome == "success" {
                    entry.0 += 1;
                } else if outcome == "failure" || outcome == "fail" {
                    entry.1 += 1;
                }
            }
        }
    }
    for (skill, (ok, fail)) in counts {
        let net = (ok - fail * 2).clamp(-15, 12);
        if net != 0 {
            adj.skill_deltas.insert(skill, net);
        }
    }
    adj
}

pub fn record_outcome(
    root: &Path,
    task: &str,
    skills: &[String],
    agent: &str,
    outcome: &str,
    duration_ms: u64,
    notes: &str,
) -> Result<(), String> {
    let dir = memory_dir(root);
    fs::create_dir_all(&dir).map_err(|e| format!("mkdir {}: {}", dir.display(), e))?;
    let ts = now_epoch_s();

    let skills_json = skills.iter().map(|s| escape_json(s)).collect::<Vec<_>>().join(",");
    let task_line = format!(
        "{{\"ts\":{},\"task\":{},\"agent\":{},\"skills\":[{}],\"durationMs\":{},\"outcome\":{},\"notes\":{}}}\n",
        ts,
        escape_json(task),
        escape_json(agent),
        skills_json,
        duration_ms,
        escape_json(outcome),
        escape_json(notes)
    );
    let mut tf = OpenOptions::new()
        .create(true)
        .append(true)
        .open(dir.join("task-history.jsonl"))
        .map_err(|e| format!("open task-history.jsonl: {}", e))?;
    tf.write_all(task_line.as_bytes())
        .map_err(|e| format!("write task-history.jsonl: {}", e))?;

    let mut sf = OpenOptions::new()
        .create(true)
        .append(true)
        .open(dir.join("skill-usage.jsonl"))
        .map_err(|e| format!("open skill-usage.jsonl: {}", e))?;
    let relevant = outcome == "success";
    for s in skills {
        let line = format!(
            "{{\"ts\":{},\"skill\":{},\"agent\":{},\"relevant\":{},\"outcome\":{}}}\n",
            ts,
            escape_json(s),
            escape_json(agent),
            relevant,
            escape_json(outcome)
        );
        sf.write_all(line.as_bytes())
            .map_err(|e| format!("write skill-usage.jsonl: {}", e))?;
    }
    Ok(())
}

pub fn learn_from_history(root: &Path) -> Result<(usize, usize, usize), String> {
    let dir = memory_dir(root);
    fs::create_dir_all(&dir).map_err(|e| format!("mkdir {}: {}", dir.display(), e))?;
    let raw = fs::read_to_string(dir.join("task-history.jsonl")).unwrap_or_default();

    let mut ok_chains: BTreeMap<String, usize> = BTreeMap::new();
    let mut fail_chains: BTreeMap<String, usize> = BTreeMap::new();
    let mut agents: BTreeMap<String, (usize, usize, u64)> = BTreeMap::new(); // (ok, total, total_ms)
    let mut total_records = 0usize;

    for line in raw.lines() {
        let t = line.trim();
        if t.is_empty() {
            continue;
        }
        let Ok(v) = json::parse(t) else { continue };
        total_records += 1;
        let agent = v.get("agent").and_then(|x| x.as_str()).unwrap_or("unknown").to_string();
        let outcome = v.get("outcome").and_then(|x| x.as_str()).unwrap_or("unknown");
        let dur = v.get("durationMs").and_then(|x| match x {
            crate::json::Value::Number(n) => Some(*n as u64),
            _ => None,
        }).unwrap_or(0);
        let chain = v
            .get("skills")
            .and_then(|x| x.as_array())
            .map(|a| a.iter().filter_map(|i| i.as_str()).collect::<Vec<_>>().join(" -> "))
            .unwrap_or_default();

        let ag = agents.entry(agent).or_insert((0, 0, 0));
        ag.1 += 1;
        ag.2 += dur;
        if outcome == "success" {
            ag.0 += 1;
            if !chain.is_empty() {
                *ok_chains.entry(chain).or_insert(0) += 1;
            }
        } else if !chain.is_empty() {
            *fail_chains.entry(chain).or_insert(0) += 1;
        }
    }

    let ok_json = ok_chains
        .iter()
        .map(|(c, n)| format!("{{\"chain\":{},\"count\":{}}}", escape_json(c), n))
        .collect::<Vec<_>>()
        .join(",");
    fs::write(dir.join("successful-workflows.json"), format!("{{\"workflows\":[{}]}}\n", ok_json))
        .map_err(|e| format!("write successful-workflows.json: {}", e))?;

    let fail_json = fail_chains
        .iter()
        .map(|(c, n)| format!("{{\"chain\":{},\"count\":{}}}", escape_json(c), n))
        .collect::<Vec<_>>()
        .join(",");
    fs::write(dir.join("failed-workflows.json"), format!("{{\"workflows\":[{}]}}\n", fail_json))
        .map_err(|e| format!("write failed-workflows.json: {}", e))?;

    let ag_json = agents
        .iter()
        .map(|(a, (ok, tot, ms))| {
            let avg = if *tot > 0 { ms / (*tot as u64) } else { 0 };
            format!(
                "{}:{{\"successes\":{},\"total\":{},\"avgDurationMs\":{}}}",
                escape_json(a),
                ok,
                tot,
                avg
            )
        })
        .collect::<Vec<_>>()
        .join(",");
    fs::write(dir.join("agent-performance.json"), format!("{{\"agents\":{{{}}}}}\n", ag_json))
        .map_err(|e| format!("write agent-performance.json: {}", e))?;

    Ok((total_records, ok_chains.len(), fail_chains.len()))
}
