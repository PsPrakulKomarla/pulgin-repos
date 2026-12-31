use crate::adaptive::memory::now_epoch_s;
use crate::json::escape_json;
use std::fs;
use std::path::{Path, PathBuf};

fn evo_dir(root: &Path) -> PathBuf {
    root.join("skill-router").join("evolution")
}

pub fn create_proposal(root: &Path, title: &str, rationale: &str, diff_summary: &str) -> Result<PathBuf, String> {
    let dir = evo_dir(root).join("proposals");
    fs::create_dir_all(&dir).map_err(|e| format!("mkdir {}: {}", dir.display(), e))?;
    let ts = now_epoch_s();
    let slug: String = title
        .to_lowercase()
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() { c } else { '-' })
        .take(40)
        .collect();
    let file = dir.join(format!("{}-{}.json", ts, slug.trim_matches('-')));
    let body = format!(
        "{{\n  \"ts\": {},\n  \"status\": \"pending_approval\",\n  \"title\": {},\n  \"rationale\": {},\n  \"proposedChange\": {},\n  \"autoApplied\": false\n}}\n",
        ts,
        escape_json(title),
        escape_json(rationale),
        escape_json(diff_summary)
    );
    fs::write(&file, body).map_err(|e| format!("write {}: {}", file.display(), e))?;
    Ok(file)
}

pub fn list_proposals(root: &Path) -> Vec<String> {
    let dir = evo_dir(root).join("proposals");
    let Ok(entries) = fs::read_dir(dir) else { return Vec::new() };
    let mut out: Vec<String> = entries
        .filter_map(|e| e.ok())
        .map(|e| e.file_name().to_string_lossy().into_owned())
        .filter(|n| n.ends_with(".json"))
        .collect();
    out.sort();
    out
}

pub fn approve_proposal(root: &Path, proposal_filename: &str) -> Result<PathBuf, String> {
    let base = evo_dir(root);
    let src = base.join("proposals").join(proposal_filename);
    if !src.is_file() {
        return Err(format!("proposal not found: {}", src.display()));
    }
    let approved_dir = base.join("approved-changes");
    let rollback_dir = base.join("rollback-history");
    fs::create_dir_all(&approved_dir).map_err(|e| format!("mkdir: {}", e))?;
    fs::create_dir_all(&rollback_dir).map_err(|e| format!("mkdir: {}", e))?;

    // Snapshot GLOBAL-AGENT-POLICY.md before recording approval.
    let policy = root.join("GLOBAL-AGENT-POLICY.md");
    if policy.is_file() {
        let snap = rollback_dir.join(format!("{}-GLOBAL-AGENT-POLICY.md.bak", now_epoch_s()));
        fs::copy(&policy, &snap).map_err(|e| format!("snapshot failed: {}", e))?;
    }

    let dst = approved_dir.join(proposal_filename);
    fs::copy(&src, &dst).map_err(|e| format!("approve copy failed: {}", e))?;
    Ok(dst)
}
