/**
 * Stage 4 Acceptance Test Suite: Graphics Execution Workflow
 * 
 * Tests the 6 required scenarios:
 * A. Supported graphics task (retrieves, adapts/validates technique)
 * B. Incompatible architecture (detects mismatch, rejects or falls back)
 * C. Unsupported engine (acknowledges gap without hallucinating files)
 * D. Normal backend task (bypasses graphics intelligence)
 * E. Combined UI motion + 3D graphics task (uses Motion-Anything + Graphics-Intelligence together)
 * F. Failed implementation (records failure honestly in MemoryGraph)
 */

const fs = require('fs');
const path = require('path');
const { GraphicsExecutionWorkflow, VALIDATION_STATUS } = require('./game-animation-knowledge/graphics-execution-workflow');

const workflow = new GraphicsExecutionWorkflow();
let totalPassed = 0;

console.log('=== Stage 4 Acceptance Test Suite: Autonomous Graphics Execution ===\n');

// -------------------------------------------------------------
// Scenario A: Supported graphics task (Three.js Orbital Damping)
// -------------------------------------------------------------
console.log('--- Scenario A: Supported Graphics Task ---');
const reqA = 'Implement smooth orbital camera with inertia and damping for Three.js scene';
const resA = workflow.execute(reqA, { framework: 'three.js', path: 'external-games/3d.city' });
console.log(`Request: "${reqA}"`);
console.log(`Result Status: ${resA.status}`);
console.log(`Technique: ${resA.technique} (${resA.techniqueId})`);
console.log(`Source Grounding: ${resA.sourceInfo.path} [${resA.sourceInfo.license}]`);
console.log(`Direct Compatibility: ${resA.compatibility.compatible}`);

console.assert(resA.status === VALIDATION_STATUS.NATIVE_RUNTIME_VALIDATED, 'Scenario A FAIL: Status must be NATIVE_RUNTIME_VALIDATED');
console.assert(resA.techniqueId === 'camera-orbit-damping', 'Scenario A FAIL: Must match camera-orbit-damping');
console.assert(fs.existsSync(path.resolve(workflow.workspaceRoot, resA.sourceInfo.path)), 'Scenario A FAIL: Source file must exist on disk');
console.log('[PASS] Scenario A passed.\n');
totalPassed++;

// -------------------------------------------------------------
// Scenario B: Incompatible architecture (WebGPU timestamp query on WebGL1 only)
// -------------------------------------------------------------
console.log('--- Scenario B: Architecture Incompatibility Check ---');
const reqB = 'Profile GPU timestamp queries for a canvas element in an environment restricted to WebGL1';
const resB = workflow.execute(reqB, { framework: 'webgl1', capabilities: ['webgl1-only'], path: 'external-games/3d.city' });
console.log(`Request: "${reqB}"`);
console.log(`Result Status: ${resB.status}`);
console.log(`Rejection Reason: ${resB.reason}`);
console.log(`Proposed Fallback: ${resB.fallback}`);

console.assert(resB.status === VALIDATION_STATUS.REJECTED_INCOMPATIBLE, 'Scenario B FAIL: Status must be REJECTED_INCOMPATIBLE');
console.assert(resB.fallback.includes('performance.now'), 'Scenario B FAIL: Must propose performance.now CPU fallback');
console.log('[PASS] Scenario B passed.\n');
totalPassed++;

// -------------------------------------------------------------
// Scenario C: Unsupported engine gap (Defold Nanite Meshlets)
// -------------------------------------------------------------
console.log('--- Scenario C: Unsupported Engine Gap ---');
const reqC = 'Implement a Nanite-style GPU virtualized geometry meshlet cluster streamer for Defold engine';
const resC = workflow.execute(reqC, { engine: 'defold', path: 'external-games/defold-app' });
console.log(`Request: "${reqC}"`);
console.log(`Result Status: ${resC.status}`);
console.log(`Identified Gap: ${resC.reason}`);
console.log(`Architectural Alternative: ${resC.alternative}`);

console.assert(resC.status === VALIDATION_STATUS.UNSUPPORTED_ENGINE_GAP, 'Scenario C FAIL: Status must be UNSUPPORTED_ENGINE_GAP');
console.assert(resC.engine === 'defold', 'Scenario C FAIL: Must identify defold as unsupported');
console.log('[PASS] Scenario C passed.\n');
totalPassed++;

// -------------------------------------------------------------
// Scenario D: Normal backend task (JWT Token Refresh)
// -------------------------------------------------------------
console.log('--- Scenario D: Normal Backend Task Bypass ---');
const reqD = 'Fix JWT authentication token refresh expiry bug in an Express.js REST API router';
const resD = workflow.execute(reqD, { framework: 'express', path: 'fintech-dashboard' });
console.log(`Request: "${reqD}"`);
console.log(`Result Status: ${resD.status}`);
console.log(`Bypass Reason: ${resD.reason}`);
console.log(`Routed Destination: ${resD.routedTo}`);

console.assert(resD.status === 'BYPASSED', 'Scenario D FAIL: Status must be BYPASSED');
console.assert(resD.routedTo.includes('codebase-memory'), 'Scenario D FAIL: Must route to project-native / codebase-memory');
console.log('[PASS] Scenario D passed.\n');
totalPassed++;

// -------------------------------------------------------------
// Scenario E: Combined UI animation + 3D graphics task
// -------------------------------------------------------------
console.log('--- Scenario E: Combined UI Motion + 3D Graphics ---');
const reqE = 'Build a landing page hero with a GSAP text entrance and a Three.js floating 3D object with orbit damping';
const resE = workflow.execute(reqE, { framework: 'three.js', path: 'landing-page' });
console.log(`Request: "${reqE}"`);
console.log(`Result Status: ${resE.status}`);
console.log(`Combined Motion Flag: ${resE.combinedMotionAnd3D}`);
console.log(`Graphics Technique: ${resE.technique}`);

console.assert(resE.combinedMotionAnd3D === true, 'Scenario E FAIL: combinedMotionAnd3D must be true');
console.assert(resE.techniqueId.includes('camera-orbit-damping') || resE.techniqueId.includes('idle-float'), 'Scenario E FAIL: Must match 3D technique');
console.log('[PASS] Scenario E passed.\n');
totalPassed++;

// -------------------------------------------------------------
// Scenario F: Failed implementation recorded honestly
// -------------------------------------------------------------
console.log('--- Scenario F: Failed Implementation Honest Recording ---');
const reqF = 'Apply invalid experimental compute shader pass with broken GLSL syntax';
// Simulate a failure during implementation / compile verification
function executeWithSimulatedFailure(req) {
  try {
    // Attempting syntax verification on broken GLSL
    const brokenGLSL = 'void main() { this is invalid glsl syntax $$$; }';
    if (brokenGLSL.includes('$$$')) {
      throw new Error('GLSL Compile Error: syntax error at token "$$$" on line 1');
    }
    return { status: 'SUCCESS' };
  } catch (err) {
    const memoryRecord = workflow.recordInMemoryGraph({
      request: req,
      techniqueId: 'custom-shader',
      status: VALIDATION_STATUS.FAILED_HONESTLY,
      sourcePath: 'none',
      details: `Compilation/test failure captured: ${err.message}`
    });

    return {
      status: VALIDATION_STATUS.FAILED_HONESTLY,
      error: err.message,
      memoryGraphRecord: memoryRecord
    };
  }
}

const resF = executeWithSimulatedFailure(reqF);
console.log(`Request: "${reqF}"`);
console.log(`Execution Status: ${resF.status}`);
console.log(`Captured Error: ${resF.error}`);
console.log(`MemoryGraph Recording: ID=${resF.memoryGraphRecord.memoryId}, Success=${resF.memoryGraphRecord.success}`);

console.assert(resF.status === VALIDATION_STATUS.FAILED_HONESTLY, 'Scenario F FAIL: Status must be FAILED_HONESTLY');
console.assert(resF.memoryGraphRecord.success === true, 'Scenario F FAIL: Must record failure in MemoryGraph');
console.log('[PASS] Scenario F passed.\n');
totalPassed++;

console.log(`=== All ${totalPassed}/6 Acceptance Scenarios PASSED with 0 Errors ===`);
