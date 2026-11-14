const { execSync } = require('child_process');
const fs = require('fs');

console.log('=== 1. Deadzone Camera Tests ===');
execSync('node "external-games/test_camera_deadzone.js"', { stdio: 'inherit' });

console.log('\n=== 2. Sprite Animation Tests ===');
execSync('node "external-games/test_sprite_animation.js"', { stdio: 'inherit' });

console.log('\n=== 3. Smooth Target Tracker Tests ===');
execSync('node "external-games/test_smooth_target_tracker.js"', { stdio: 'inherit' });

console.log('\n=== 4. Retrieval Ranking Tests ===');
execSync('node "C:/Users/prakul/.gemini/antigravity/brain/f3632197-5cd8-43db-bb21-abcd0de1a0e7/verify_retrieval2.js"', { stdio: 'inherit' });

console.log('\n=== 5. Agent Automatic Routing & Gap Detection Tests ===');
execSync('node "test_agent_routing.js"', { stdio: 'inherit' });

console.log('\n=== 6. JSON Syntax Validation ===');
JSON.parse(fs.readFileSync('RESOURCE-REGISTRY.json', 'utf8'));
console.log('RESOURCE-REGISTRY.json: VALID JSON');

JSON.parse(fs.readFileSync('game-animation-knowledge/metadata.json', 'utf8'));
console.log('metadata.json: VALID JSON');

console.log('\n=== 7. Phase 3 Graphics Autonomous Execution Acceptance Tests ===');
execSync('node "test_graphics_acceptance.js"', { stdio: 'inherit' });

console.log('\n=== 8. 3D.City Real Project Camera Effects Implementation Tests ===');
execSync('node "external-games/3d.city/test_camera_effects.js"', { stdio: 'inherit' });

console.log('\nALL VALIDATIONS PASSED.');
