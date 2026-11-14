/*
  audit_plugin_skills.js
  Recursive read‑only audit of the plugin repository ecosystem.
  Generates a machine‑readable JSON inventory at ./audit_inventory.json
  and a human‑readable summary at ./audit_summary.txt.
  Excludes common generated directories.
*/

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve('C:/Users/prakul/Desktop/pulgin repos');
const EXCLUDE = new Set(['.git','node_modules','dist','build','.next','__pycache__','venv','.cache']);

function isFile(p){
  try {return fs.statSync(p).isFile();} catch(e){return false;}
}
function isDir(p){
  try {return fs.statSync(p).isDirectory();} catch(e){return false;}
}

function readFirstLines(file, maxLines=20){
  try {
    const data = fs.readFileSync(file, 'utf8');
    return data.split(/\r?\n/).slice(0,maxLines).join('\n');
  } catch(e){return null;}
}

function detectRepoType(dir){
  if(isDir(path.join(dir,'.git'))) return 'git';
  // could add other VCS checks later
  return 'unknown';
}

function detectLicense(dir){
  const licences = ['LICENSE','LICENSE.md','LICENSE.txt'];
  for(const f of licences){
    const fp = path.join(dir,f);
    if(isFile(fp)) return f;
  }
  return null;
}

function detectReadme(dir){
  const readmes = ['README','README.md','README.txt'];
  for(const f of readmes){
    const fp = path.join(dir,f);
    if(isFile(fp)) return f;
  }
  return null;
}

function findSkillManifests(dir){
  const manifests = [];
  const candidates = ['SKILL.md','skill.md','AGENTS.md','CLAUDE.md'];
  for(const name of candidates){
    const fp = path.join(dir,name);
    if(isFile(fp)) manifests.push(name);
  }
  return manifests;
}

function findMcpTools(dir){
  // look for *.json in a mcp server folder
  const tools = [];
  if(isDir(path.join(dir,'mcp'))){
    const serverDirs = fs.readdirSync(path.join(dir,'mcp'));
    for(const srv of serverDirs){
      const srvPath = path.join(dir,'mcp',srv);
      if(isDir(srvPath)){
        const files = fs.readdirSync(srvPath);
        for(const f of files){
          if(f.endsWith('.json')) tools.push({server:srv,tool:f});
        }
      }
    }
  }
  return tools;
}

function findWorkflows(dir){
  // simple detection of *.workflow or *.yml under a workflows folder
  const workflows = [];
  const wfDir = path.join(dir,'workflows');
  if(isDir(wfDir)){
    const files = fs.readdirSync(wfDir);
    for(const f of files){
      if(f.endsWith('.yml')||f.endsWith('.yaml')||f.endsWith('.json')) workflows.push(f);
    }
  }
  return workflows;
}

function inspectDirectory(dir){
  const repo = {};
  repo.path = dir;
  repo.name = path.basename(dir);
  repo.type = detectRepoType(dir);
  repo.readme = detectReadme(dir);
  repo.license = detectLicense(dir);
  repo.skillManifests = findSkillManifests(dir);
  repo.mcpTools = findMcpTools(dir);
  repo.workflows = findWorkflows(dir);
  return repo;
}

function walk(dir, results){
  const entries = fs.readdirSync(dir, {withFileTypes:true});
  for(const entry of entries){
    if(EXCLUDE.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if(entry.isDirectory()){
      // treat each top‑level folder that contains a .git as a repository
      const repoInfo = inspectDirectory(full);
      results.repositories.push(repoInfo);
      // continue walking for nested skills/repositories
      walk(full, results);
    }
  }
}

function main(){
  const inventory = {repositories:[], generatedAt:new Date().toISOString()};
  // root itself may be a repo
  inventory.repositories.push(inspectDirectory(ROOT));
  walk(ROOT, inventory);
  const outPath = path.join(ROOT,'audit_inventory.json');
  fs.writeFileSync(outPath, JSON.stringify(inventory, null, 2), 'utf8');
  // also produce a tiny summary for quick human reading
  const summaryLines = [];
  summaryLines.push(`Audit generated ${new Date().toISOString()}`);
  summaryLines.push(`Root: ${ROOT}`);
  summaryLines.push(`Repositories discovered: ${inventory.repositories.length}`);
  const skillCount = inventory.repositories.reduce((c,r)=>c+ r.skillManifests.length,0);
  summaryLines.push(`Skill manifests found: ${skillCount}`);
  fs.writeFileSync(path.join(ROOT,'audit_summary.txt'), summaryLines.join('\n'), 'utf8');
  console.log('Audit completed. Inventory written to', outPath);
}

if(require.main===module){
  main();
}
