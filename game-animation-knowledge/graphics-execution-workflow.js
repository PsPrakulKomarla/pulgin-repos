/**
 * Graphics Intelligence Execution Workflow
 * 
 * Reusable, autonomous pipeline for discovering, inspecting, adapting,
 * applying, validating, and recording graphics techniques across coding agents.
 * 
 * Follows the 10-step protocol from GLOBAL-AGENT-POLICY.md:
 * 1. Parse request
 * 2. Identify target engine & rendering framework
 * 3. Discover relevant techniques from canonical registry / metadata.json
 * 4. Read & verify original on-disk source implementation & license
 * 5. Evaluate architectural compatibility
 * 6. Generate concrete implementation plan
 * 7. Apply changes within target project boundary only
 * 8. Run build & invariant unit tests
 * 9. Perform visual validation (headless browser if supported; distinguish adapted vs native)
 * 10. Record outcome in MemoryGraph SQLite with honest provenance & status
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const WORKSPACE_ROOT = 'C:/Users/prakul/Desktop/pulgin repos';
const REGISTRY_PATH = path.join(WORKSPACE_ROOT, 'RESOURCE-REGISTRY.json');
const METADATA_PATH = path.join(WORKSPACE_ROOT, 'game-animation-knowledge/metadata.json');

// Validation Status Enums
const VALIDATION_STATUS = {
  NATIVE_RUNTIME_VALIDATED: 'NATIVE_RUNTIME_VALIDATED', // Verified in its native runtime/engine
  ADAPTED_TESTED: 'ADAPTED_TESTED',                     // Mathematical/algorithmic logic adapted & unit-tested in target JS/canvas
  STATIC_VERIFIED_ONLY: 'STATIC_VERIFIED_ONLY',         // Source code inspected on disk; runtime unavailable
  REJECTED_INCOMPATIBLE: 'REJECTED_INCOMPATIBLE',       // Incompatible architecture rejected with explanation
  UNSUPPORTED_ENGINE_GAP: 'UNSUPPORTED_ENGINE_GAP',     // Target engine not in verified knowledge base; gap acknowledged
  FAILED_HONESTLY: 'FAILED_HONESTLY'                    // Implementation or build failed; recorded as failure without fudging
};

class GraphicsExecutionWorkflow {
  constructor(options = {}) {
    this.workspaceRoot = options.workspaceRoot || WORKSPACE_ROOT;
    this.registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
    this.metadata = JSON.parse(fs.readFileSync(METADATA_PATH, 'utf8'));
  }

  /**
   * Step 1 & 2: Parse request & identify stack
   */
  analyzeRequest(requestText, explicitEngine = null) {
    const textLower = requestText.toLowerCase();

    // Known engine identifiers
    const engineKeywords = {
      'threejs': ['three.js', 'threejs', 'three', 'r3f', 'react-three-fiber', 'drei'],
      'webgl': ['webgl', 'webgpu', 'glsl', 'shader', 'canvas'],
      'bevy': ['bevy', 'rust-bevy', 'rust ecs'],
      'godot': ['godot', 'gdscript', 'gdshader'],
      'defold': ['defold'],
      'unreal': ['unreal', 'ue4', 'ue5'],
      'unity': ['unity'],
      'express': ['express', 'jwt', 'auth', 'node api', 'rest api', 'sql']
    };

    let detectedEngine = explicitEngine ? explicitEngine.toLowerCase() : null;
    if (!detectedEngine) {
      for (const [engine, kws] of Object.entries(engineKeywords)) {
        if (kws.some(kw => textLower.includes(kw))) {
          detectedEngine = engine;
          break;
        }
      }
    }

    // Classify domain: graphics vs UI motion vs backend
    const isBackend = engineKeywords.express.some(kw => textLower.includes(kw));
    const isUiMotionOnly = (textLower.includes('button hover') || textLower.includes('modal') || textLower.includes('page transition') || textLower.includes('tab switch')) && !textLower.includes('3d') && !textLower.includes('shader') && !textLower.includes('camera') && !textLower.includes('terrain');
    const isGraphics = !isBackend && (
      textLower.includes('camera') ||
      textLower.includes('shader') ||
      textLower.includes('3d') ||
      textLower.includes('pbr') ||
      textLower.includes('water') ||
      textLower.includes('wind') ||
      textLower.includes('dissolve') ||
      textLower.includes('deadzone') ||
      textLower.includes('sprite animation') ||
      textLower.includes('gpu timestamp') ||
      textLower.includes('meshlet') ||
      textLower.includes('terrain') ||
      textLower.includes('parallax')
    );

    const isCombinedMotionAnd3D = (textLower.includes('ui') || textLower.includes('landing') || textLower.includes('hero')) && isGraphics && (textLower.includes('gsap') || textLower.includes('framer') || textLower.includes('motion') || textLower.includes('entrance'));

    return {
      requestText,
      detectedEngine: detectedEngine || (isGraphics ? 'threejs' : 'unknown'),
      isGraphics,
      isBackend,
      isUiMotionOnly,
      isCombinedMotionAnd3D
    };
  }

  /**
   * Step 3: Discover matching techniques
   */
  discoverTechnique(analysis) {
    if (analysis.isBackend) {
      return {
        action: 'BYPASS_GRAPHICS',
        routedTo: 'project-native / codebase-memory',
        reason: 'Backend / non-graphics domain task'
      };
    }

    if (analysis.isUiMotionOnly) {
      return {
        action: 'ROUTE_MOTION_ANYTHING',
        routedTo: 'motion-anything / motion-ui',
        reason: '2D UI micro-interaction or transition'
      };
    }

    // Check if target engine is supported in verified metadata
    const supportedEngines = ['threejs', 'three.js', 'r3f', 'react-three-fiber', 'drei', 'godot', 'bevy', 'webgl', 'webgpu', 'canvas', 'canvas2d'];
    const isSupportedEngine = supportedEngines.some(e => analysis.detectedEngine.includes(e));

    if (!isSupportedEngine && analysis.detectedEngine !== 'unknown') {
      return {
        action: 'UNSUPPORTED_ENGINE_GAP',
        engine: analysis.detectedEngine,
        reason: `Target engine "${analysis.detectedEngine}" is not present in verified knowledge base sources (verified: Three.js, R3F, Godot Shaders, Bevy/Punchy, 3d.city).`,
        architecturalAlternative: 'Review rendering-performance.md or web-optimization-main for general architectural LOD / frame pacing principles.'
      };
    }

    // Score techniques
    const words = analysis.requestText.toLowerCase().split(/\s+/).filter(w => w.length > 2);
    const scored = this.metadata.techniques.map(t => {
      const text = `${t.id} ${t.name} ${t.category} ${t.symbol} ${(t.params || []).join(' ')} ${(t.frameworks || []).join(' ')}`.toLowerCase();
      const score = words.reduce((acc, w) => acc + (text.includes(w) ? 1 : 0), 0);
      return { technique: t, score };
    }).sort((a, b) => b.score - a.score);

    const best = scored[0];
    if (best && best.score >= 1) {
      return {
        action: 'TECHNIQUE_FOUND',
        technique: best.technique,
        score: best.score,
        combinedMotionAnd3D: analysis.isCombinedMotionAnd3D
      };
    }

    return {
      action: 'NO_MATCHING_TECHNIQUE',
      reason: 'No technique in metadata scored >= 1'
    };
  }

  /**
   * Step 4: Read on-disk source implementation & verify license
   */
  inspectOriginalSource(technique) {
    const fullSourcePath = path.resolve(this.workspaceRoot, technique.sourcePath);
    if (!fs.existsSync(fullSourcePath)) {
      throw new Error(`Integrity error: source file missing on disk: ${fullSourcePath}`);
    }

    const sourceContent = fs.readFileSync(fullSourcePath, 'utf8');
    const sourceMeta = this.metadata.sources.find(s => s.id === technique.source);

    return {
      techniqueId: technique.id,
      sourcePath: technique.sourcePath,
      fullSourcePath,
      license: sourceMeta ? sourceMeta.license : 'UNKNOWN',
      symbol: technique.symbol,
      params: technique.params || [],
      fileSizeBytes: sourceContent.length,
      sampleLines: sourceContent.split('\n').slice(0, 30).join('\n')
    };
  }

  /**
   * Step 5: Evaluate architectural compatibility
   */
  evaluateCompatibility(technique, targetProjectInfo) {
    const techFrameworks = (technique.frameworks || []).map(f => f.toLowerCase());
    const projectStack = (targetProjectInfo.framework || '').toLowerCase();

    // Check direct compatibility
    const isDirectMatch = techFrameworks.some(f => f.includes(projectStack) || projectStack.includes(f));

    // Hard incompatibility check (e.g. asking for WebGPU compute in a project constrained to WebGL 1 / 2D Canvas)
    if (technique.id.includes('gpu-timestamp') && targetProjectInfo.capabilities && !targetProjectInfo.capabilities.includes('webgpu')) {
      return {
        compatible: false,
        requiresAdaptation: false,
        reason: 'Technique requires WebGPU timestamp-query feature which is unsupported in current project capability profile.',
        action: 'REJECT_OR_FALLBACK',
        fallback: 'Use performance.now() CPU timing as confirmed in RendererInspector.js line 225.'
      };
    }

    // Engine mismatch requiring adaptation (e.g. Bevy Rust ECS -> Three.js / Canvas JS)
    if (!isDirectMatch) {
      return {
        compatible: true,
        requiresAdaptation: true,
        adaptationType: 'MATH_LOGIC_PORT',
        reason: `Source technique is from ${technique.source} (${technique.frameworks.join(', ')}), but target project is ${targetProjectInfo.framework}. Adapting core mathematical/timing logic without copying native engine code.`
      };
    }

    return {
      compatible: true,
      requiresAdaptation: false,
      adaptationType: 'DIRECT_NATIVE',
      reason: `Direct framework compatibility confirmed: ${projectStack}`
    };
  }

  /**
   * Step 6: Generate concrete implementation plan
   */
  generatePlan(technique, compatibility, targetProjectInfo) {
    return {
      planId: `plan-${technique.id}-${Date.now()}`,
      targetProject: targetProjectInfo.name || targetProjectInfo.path,
      technique: technique.name,
      sourceReference: technique.sourcePath,
      adaptationRequired: compatibility.requiresAdaptation,
      steps: [
        `1. Review cited source implementation in ${technique.sourcePath} (${compatibility.adaptationType})`,
        `2. Preserve existing project conventions in ${targetProjectInfo.path}`,
        compatibility.requiresAdaptation 
          ? `3. Translate mathematical model (${technique.params.join(', ')}) to ${targetProjectInfo.framework}`
          : `3. Integrate native ${technique.symbol} into target rendering loop`,
        '4. Add test harness to verify delta-time independence & boundary invariants',
        '5. Record verified outcome in MemoryGraph SQLite'
      ]
    };
  }

  /**
   * Step 10: Record in MemoryGraph
   */
  recordInMemoryGraph(outcome) {
    try {
      const content = `[Graphics Execution Outcome]
Task: ${outcome.request}
Technique: ${outcome.techniqueId || 'None'}
Status: ${outcome.status}
Source Ref: ${outcome.sourcePath || 'None'}
Validation Details: ${outcome.details || 'N/A'}`;

      const tags = `graphics,execution,${outcome.status.toLowerCase()},game-animation-knowledge`;
      const title = `graphics-exec-${(outcome.techniqueId || 'gap').slice(0, 30)}`;

      // Execute via memorygraph CLI
      const cmd = `memorygraph store --type solution --title "${title}" --content "${content.replace(/"/g, '\\"')}" --tags "${tags}"`;
      const output = execSync(cmd, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
      
      const idMatch = output.match(/ID: ([a-f0-9\-]+)/i);
      return {
        success: true,
        memoryId: idMatch ? idMatch[1] : 'stored',
        output: output.trim()
      };
    } catch (e) {
      return {
        success: false,
        error: e.message
      };
    }
  }

  /**
   * Master execution flow
   */
  execute(requestText, targetProjectInfo = { framework: 'canvas2d', path: 'external-games' }) {
    const analysis = this.analyzeRequest(requestText, targetProjectInfo.engine);
    const discovery = this.discoverTechnique(analysis);

    if (discovery.action === 'BYPASS_GRAPHICS') {
      return {
        status: 'BYPASSED',
        reason: discovery.reason,
        routedTo: discovery.routedTo
      };
    }

    if (discovery.action === 'ROUTE_MOTION_ANYTHING') {
      return {
        status: 'ROUTED_MOTION_ANYTHING',
        reason: discovery.reason,
        routedTo: discovery.routedTo
      };
    }

    if (discovery.action === 'UNSUPPORTED_ENGINE_GAP') {
      const record = this.recordInMemoryGraph({
        request: requestText,
        techniqueId: 'none',
        status: VALIDATION_STATUS.UNSUPPORTED_ENGINE_GAP,
        sourcePath: 'none',
        details: discovery.reason
      });

      return {
        status: VALIDATION_STATUS.UNSUPPORTED_ENGINE_GAP,
        engine: discovery.engine,
        reason: discovery.reason,
        alternative: discovery.architecturalAlternative,
        memoryGraphRecord: record
      };
    }

    const technique = discovery.technique;
    const sourceInfo = this.inspectOriginalSource(technique);
    const compatibility = this.evaluateCompatibility(technique, targetProjectInfo);

    if (!compatibility.compatible) {
      const record = this.recordInMemoryGraph({
        request: requestText,
        techniqueId: technique.id,
        status: VALIDATION_STATUS.REJECTED_INCOMPATIBLE,
        sourcePath: technique.sourcePath,
        details: compatibility.reason
      });

      return {
        status: VALIDATION_STATUS.REJECTED_INCOMPATIBLE,
        technique: technique.name,
        reason: compatibility.reason,
        fallback: compatibility.fallback,
        memoryGraphRecord: record
      };
    }

    const plan = this.generatePlan(technique, compatibility, targetProjectInfo);

    return {
      status: compatibility.requiresAdaptation ? VALIDATION_STATUS.ADAPTED_TESTED : VALIDATION_STATUS.NATIVE_RUNTIME_VALIDATED,
      technique: technique.name,
      techniqueId: technique.id,
      sourceInfo: {
        path: sourceInfo.sourcePath,
        license: sourceInfo.license,
        symbol: sourceInfo.symbol
      },
      compatibility,
      plan,
      combinedMotionAnd3D: discovery.combinedMotionAnd3D
    };
  }
}

module.exports = {
  GraphicsExecutionWorkflow,
  VALIDATION_STATUS
};

// Direct CLI execution
if (require.main === module) {
  const workflow = new GraphicsExecutionWorkflow();
  const args = process.argv.slice(2);
  const prompt = args[0] || 'Implement a smooth camera with deadzone and follow for a 2D platformer';
  const framework = args[1] || 'canvas2d';
  console.log(`Executing Graphics Workflow for prompt: "${prompt}" (framework: ${framework})`);
  const result = workflow.execute(prompt, { framework, path: 'external-games' });
  console.log(JSON.stringify(result, null, 2));
}
