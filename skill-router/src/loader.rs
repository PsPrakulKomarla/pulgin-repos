use crate::json::{self, Value};
use crate::types::{Ecosystem, PolicyRule, RepoContext, ResourceInfo, SkillInfo, TechniqueInfo};
use std::collections::{BTreeMap, BTreeSet};
use std::env;
use std::fs;
use std::path::{Path, PathBuf};

pub const STOP_WORDS: &[&str] = &[
    "the", "and", "for", "with", "that", "this", "from", "into", "your", "when", "what", "which",
    "want", "need", "make", "help", "use", "using", "used", "can", "will", "should", "would",
    "have", "has", "are", "was", "were", "not", "but", "all", "any", "one", "two", "new", "our",
    "you", "about", "like", "how", "why", "its", "out", "get", "set", "run", "add", "app", "web",
    "site", "page", "file", "code", "task", "work", "just", "more", "some", "also", "very", "most",
];

pub fn home_dir() -> PathBuf {
    env::var_os("USERPROFILE")
        .or_else(|| env::var_os("HOME"))
        .map(PathBuf::from)
        .unwrap_or_else(|| PathBuf::from("."))
}

pub fn read_utf8_no_bom(path: &Path) -> Result<String, String> {
    let raw = fs::read_to_string(path).map_err(|e| format!("{}: {}", path.display(), e))?;
    Ok(raw.strip_prefix('\u{feff}').unwrap_or(&raw).to_string())
}

pub fn tokenize(text: &str) -> Vec<String> {
    text.to_lowercase()
        .split(|c: char| !c.is_alphanumeric() && c != '-' && c != '_')
        .filter(|w| w.len() >= 2)
        .filter(|w| !STOP_WORDS.contains(w))
        .map(|w| w.to_string())
        .collect()
}

pub fn truncate(s: &str, max: usize) -> String {
    if s.chars().count() <= max {
        s.to_string()
    } else {
        let mut out: String = s.chars().take(max.saturating_sub(1)).collect();
        out.push('…');
        out
    }
}

pub fn parse_frontmatter(md: &str) -> Option<(BTreeMap<String, String>, String)> {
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
        if depth > 1 {
            let next_parent = parent.unwrap_or(&name);
            collect_skills(&path, Some(next_parent), depth - 1, out);
        }
    }
}

pub fn parse_policy_table(path: &Path) -> Vec<PolicyRule> {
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
        let mut rest = cols[1];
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

pub fn detect_repo_context(cwd: &Path) -> RepoContext {
    let mut languages = Vec::new();
    let mut frameworks = Vec::new();
    if cwd.join("Cargo.toml").is_file() {
        languages.push("rust".to_string());
    }
    if cwd.join("pyproject.toml").is_file() || cwd.join("requirements.txt").is_file() {
        languages.push("python".to_string());
    }
    if cwd.join("go.mod").is_file() {
        languages.push("go".to_string());
    }
    let pkg = cwd.join("package.json");
    if pkg.is_file() {
        languages.push("javascript".to_string());
        if let Ok(txt) = read_utf8_no_bom(&pkg) {
            let lower = txt.to_lowercase();
            for fw in ["react", "next", "vue", "svelte", "three", "gsap", "remotion", "framer-motion", "motion", "sonner", "express"] {
                if lower.contains(fw) {
                    frameworks.push(fw.to_string());
                }
            }
        }
    }
    RepoContext {
        dir: cwd.display().to_string(),
        languages,
        frameworks,
    }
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

pub fn load_ecosystem(root: PathBuf, project_dir: Option<&Path>) -> Result<Ecosystem, String> {
    let home = home_dir();
    let shared_skills_dir = home.join(".agents").join("skills");

    let mut skills = Vec::new();
    collect_skills(&shared_skills_dir, None, 3, &mut skills);
    let mut skill_map = BTreeMap::new();
    for (idx, s) in skills.iter().enumerate() {
        skill_map.entry(s.id.clone()).or_insert(idx);
        skill_map.entry(s.name.clone()).or_insert(idx);
    }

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

    let policy_rules = parse_policy_table(&root.join("GLOBAL-AGENT-POLICY.md"));
    let cwd = project_dir
        .map(PathBuf::from)
        .or_else(|| env::current_dir().ok())
        .unwrap_or_else(|| root.clone());
    let repo_context = detect_repo_context(&cwd);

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
        repo_context,
    })
}
