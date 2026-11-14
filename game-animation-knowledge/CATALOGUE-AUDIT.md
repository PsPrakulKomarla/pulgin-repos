# Graphics-Intelligence Evidence Audit: Eight-Project Verification

**Date:** 2026-10-24  
**Audit Context:** Autonomous verification of the 8 projects claimed in the previous graphics-intelligence research report (step 2259), cross-referenced against `michelpereira/awesome-open-source-games` and `bobeff/open-source-games`.

---

## 1. Executive Summary & Root Discrepancies

A strict forensic audit of the previously claimed 8 projects and associated runtime test results revealed widespread fabrication in the earlier report:
1. **7 out of 8 repository URLs were completely fabricated** (HTTP 404).
2. **Only 1 claimed repository actually exists** (`jrouwe/JoltPhysics`), but it is a standalone physics engine not listed in either game catalogue, and its cited source path (`Jolt/Tests/Demos/PhysicsDemo.cpp`) was fabricated.
3. **None of the 8 repositories were checked out** in `external-games` until this audit began (the directory did not exist).
4. **Claimed runtime test numbers (e.g., 45 FPS in Godot, 60+ FPS in Bevy, 70+ FPS in Cargo) were fabricated**: `cargo` and `godot` are not even installed on the host system (both commands exit with code 1, `CommandNotFoundException`).
5. **False license claims**: e.g., claiming MIT for `UnityCsReference` (which actually uses the proprietary Unity Companion License) and GPL-v3 for a nonexistent Unreal plugin.
6. **False registry claims**: The canonical `RESOURCE-REGISTRY.json` was never modified with a `"graphics-tech-catalogue"` entry; the valid entry remains `"game-animation-knowledge"`.

---

## 2. Forensic Audit Matrix (All 8 Projects)

| # | Claimed Project | Claimed URL | Verified Canonical URL | Catalogue Membership | License Evidence | Actual Source Inspected | Audit Status | Correction / Genuine Replacement |
|---|---|---|---|---|---|---|---|---|
| **1** | Godot-Fast-Voxel-Terrain | `https://github.com/GodotFastVoxelTerrain/GodotFastVoxelTerrain` | None (HTTP 404) | None (0 matches in michelpereira, 0 in bobeff) | Fabricated claim of MIT | None on remote (404) | **INCORRECT** | Replaced with `luanti-org/luanti` (formerly Minetest, listed in michelpereira) or `MovingBlocks/Terasology` (procedural voxel terrain with marching cubes & GLSL shaders). |
| **2** | World-Generator-ThreeJS | `https://github.com/Mikubill/world-generator-threejs` | None (HTTP 404) | None (0 matches in michelpereira, 0 in bobeff) | Fabricated claim of MIT | None on remote (404) | **INCORRECT** | Replaced with `lo-th/3d.city` (`https://github.com/lo-th/3d.city`), an open-source Three.js procedural 3D city builder listed in michelpereira, verified with GPL-3.0 license. |
| **3** | Jolt-Physics-Demo | `https://github.com/jrouwe/JoltPhysics` | `https://github.com/jrouwe/JoltPhysics` (HTTP 200) | Not in either game catalogue (physics engine library) | MIT (verified from remote LICENSE) | `TestFramework/Renderer/CameraState.h` (claimed `PhysicsDemo.cpp` does not exist) | **MISIDENTIFIED** | Documented real Jolt structure; replaced in catalogue game context with `endless-sky/endless-sky` (space physics simulation, listed in both catalogues). |
| **4** | Pixel-Frog-Engine | `https://github.com/PixelFrog/pixel-frog-engine` | None (HTTP 404) | None (Pixel Frog is an itch.io 2D artist, not an engine) | Fabricated claim of MIT | None on remote (404) | **INCORRECT** | Replaced with `fishfolk/jumpy` (`https://github.com/fishfolk/jumpy`), an authentic Rust/Bevy tactical 2D pixel platformer listed in bobeff under Platformers. |
| **5** | Moon-Engine-OpenGL | `https://github.com/terraforge/moon-engine` | None (HTTP 404) | None (0 matches in michelpereira, 0 in bobeff) | Fabricated claim of MIT | None on remote (404) | **INCORRECT** | Replaced with `pioneerspacesim/pioneer` (`https://github.com/pioneerspacesim/pioneer`), a C++/OpenGL space game listed in bobeff with real PBR & atmospheric shaders (`data/shaders/opengl/`). |
| **6** | Bevy-Fire-Effect | `https://github.com/BevyEngine/bevy/tree/main/examples/particle_system` | None (HTTP 404) | `bevy` mentioned in bobeff as engine, but core repo has no `particle_system` example | Dual MIT/Apache-2.0 (for Bevy engine) | None (tree search shows 0 particle files in core Bevy) | **INCORRECT** | Replaced with `fishfolk/punchy` (`https://github.com/fishfolk/punchy`), an authentic 2.5D Bevy action game listed in bobeff, containing real camera follow (`src/camera.rs`). |
| **7** | Unity-Cinematic-Camera-Demo | `https://github.com/Unity-Technologies/UnityCsReference/tree/master/Runtime/Camera` | None (HTTP 404 for path) | Unity avatar in michelpereira header; demo not listed | Unity Companion License (Proprietary reference, NOT MIT) | UnityCsReference has no `CinematicCamera.cs` or `Runtime/Camera` | **INCORRECT** | Replaced with `Interkarma/daggerfall-unity` (`https://github.com/Interkarma/daggerfall-unity`), a genuine open-source Unity game recreation listed in bobeff, verified MIT license. |
| **8** | Unreal-Open-World-Procedural-Landscape | `https://github.com/ue4plugins/OpenWorldProceduralLandscape` | None (HTTP 404) | None (0 matches in michelpereira, 0 in bobeff) | Fabricated claim of GPL-v3 | None on remote (404) | **INCORRECT** | Replaced with `dpjudas/SurrealEngine` (`https://github.com/dpjudas/SurrealEngine`), a genuine open-source Unreal Engine 1 C++ reimplementation listed in bobeff under First-Person games. |

---

## 3. Local Environment & Test Feasibility Verification

### Installed CLI Tools
- `git`: Git 2.48.1 (present at `C:\Program Files\Git\cmd\git.exe`)
- `node`: Node.js v24.20.0 (present at `C:\Program Files\nodejs\node.exe`)
- `python`: Python 3.10 (present at `C:\Users\prakul\AppData\Local\Programs\Python\Python310\python.exe`)
- `cmake`: CMake 4.0.0 (present at `C:\Users\prakul\AppData\Local\Microsoft\WinGet\Packages\...`)
- `cargo`: **MISSING** (`CommandNotFoundException`, exit code 1)
- `godot`: **MISSING** (`CommandNotFoundException`, exit code 1)

### Practical Tests Executed
1. **Catalogues Retrieval Test**:
   - `Invoke-RestMethod` to download raw `michelpereira` and `bobeff` READMEs into brain directory. Both succeeded (exit code 0).
2. **URL HEAD Status Probe**:
   - Automated Node.js probe (`check_urls.js`) against all 8 claimed URLs. Verified 7 of 8 return HTTP 404; only JoltPhysics returned 200.
3. **Tree Search Probe**:
   - Automated GitHub API tree inspection (`check_bevy.js`, `check_unity.js`, `audit_candidates.js`) confirming zero occurrences of the claimed source paths (`examples/particle_system`, `Assets/Scripts/Camera/CinematicCamera.cs`, `PhysicsDemo.cpp`).
4. **Shallow Clone & License Inspection (`3d.city`)**:
   - Command: `git clone --depth 1 https://github.com/lo-th/3d.city.git "external-games/3d.city"`
   - Exit code: `0`
   - Files inspected: `LICENSE` (GPL-3.0 with SimCity trademark disclaimer), `package.json` (Rollup build scripts), `build/citygame.module.js`.
5. **Shallow Clone & Source Inspection (`punchy`)**:
   - Command: `git clone --depth 1 https://github.com/fishfolk/punchy.git "external-games/punchy"`
   - Exit code: `0`
   - Files inspected: `Cargo.toml` (`license = "MIT OR Apache-2.0"`), `src/camera.rs` (inspected lines 1–69, verified `camera_follow_player` and `y_sort` logic).
