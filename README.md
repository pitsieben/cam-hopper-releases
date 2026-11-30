# CamGh

CamGh (with CAM Hopper, its Rhino panel) is a CAM plug-in for Rhino 8 that plans toolpaths for subtractive milling on 3-axis CNC machines and 6-axis robots. Two front ends, **Part 1: Rhino panel** (CAM Hopper, no Grasshopper) and **Part 2: Grasshopper components**, are thin clients: they describe the job, and a separate local engine on your computer (`CamGh.Engine`, loopback only, port 47831) plans the toolpaths, keeps a shared 3D stock model and serves a browser dashboard with simulation, statistics and a collision preview.

> **Research prototype, not machine-ready.** Generated toolpaths are candidates for review. Always simulate a job and check the code in your machine's own software before you run it. There is no cutter load model, and the collision check only covers the tool body against the stock.

![Dashboard overview after a roughing and a finishing operation on the bowl example](docs/images/dashboard-overview.png)

## Contents

1. [What it does](#what-it-does)
2. [Requirements](#requirements) and [Install on Windows](#install-on-windows) / [macOS](#install-on-macos), [How the engine starts](#how-the-engine-starts)
3. **[Part 1: CAM Hopper in Rhino](#part-1-cam-hopper-in-rhino-no-grasshopper-needed)**: install, commands, tutorials R1-R4
4. **[Part 2: CamGh in Grasshopper](#part-2-camgh-in-grasshopper)**: quick start, Tutorials A (3-axis), B (2.5D), C (6-axis), E (export, feeds, tools), component reference
5. **[Part 3: The dashboard](#part-3-the-dashboard-both-front-ends)**: simulation, collisions, tools
6. [Troubleshooting](#troubleshooting), [FAQ](#faq), [How the planners work](#how-the-planners-work), [For contributors](#for-contributors), [Licence](#licence)

## What it does

The operations below are available in Grasshopper (Part 2); the Rhino panel (Part 1) has the 2.5D, 3-axis roughing and finishing and drilling operations.

| Area | Operations and features |
|---|---|
| Rhino panel (Part 1) | CAM Hopper: job editor with setups, tools and operations docked in Rhino, toolpaths in the viewport, drilling, posts (built-in and local programs), tool import. No Grasshopper needed. |
| 3-axis roughing | Horizontal Roughing: flat levels one stepdown apart, with Offset (stay-down chained rings), Offset Spiral, Linear, Spiral, Radial and High Speed patterns per contour. |
| 3-axis finishing | Parallel Finishing: drop-cutter passes with Linear, Spiral, Radial or Waterline (ball tool) patterns, linked along the surface where safe. |
| 2.5D | Machining Region, Pocketing (Offset or Linear, helix/ramp/plunge entry) and Profiling (inside/outside/on, lead-in/out, tabs, spring passes, dogbones). |
| 3+2 (fixed tilted axes) | Multi-Axis Roughing (automatic or given tool directions, Z-level or surface-offset strategy) and Region Finishing (the part is split into patches, each finished from one direction). |
| Continuous 6-axis | Surface Roughing and Surface Finishing of one ring-shaped surface, with a tool axis that follows the surface and tilts to clear the part, holder and fixture. |
| Shared stock | One tri-dexel 3D stock model; every operation cuts what the previous ones left, so undercuts and holes are tracked. |
| Analysis and export | Small analysis components in Grasshopper (Deconstruct Toolpath, CAM Analysis, Toolpath Moves, Toolpath Curves, Stock Preview, Region Patches, Roughing Material); Post Export to generic G-code, CNC-STEP or ShopBot for 3-axis jobs; calculated feed rates; tool library files. |
| Dashboard | Overview, playback in machine time with live statistics and graphs, material removal, collision preview (shank, holder and spindle against the stock) with what-if sizes, a tool editor, and playback in the Rhino viewport. |

## Requirements

| | Windows | macOS |
|---|---|---|
| Rhino | Rhino 8 for Windows, installed at `C:\Program Files\Rhino 8` | Rhino 8 for Mac |
| Build tools | .NET 8 SDK, or Visual Studio 2022 17.8+ with the .NET desktop workload | .NET SDK 8 or newer (SDK 10 also builds the package) |
| Processor | x64 | Apple Silicon (`osx-arm64`) or Intel (`osx-x64`) |
| At run time | Only Rhino 8: the engine is published self-contained | Only Rhino 8: the engine is published self-contained |

If Rhino lives elsewhere on Windows, edit the `HintPath` entries in `src/CamGh.Grasshopper/CamGh.Grasshopper.csproj`.

## Install on Windows

### Tester package (compiled files only, no build tools)

1. Download `CamGh-<version>-win-x64.zip` (GitHub Releases, or built with `tools/make-release.sh`) and unzip it completely.
2. Close Rhino and run `Install-CamGh.bat`. It stops an old engine, copies the `CamGh` folder to `%APPDATA%\Grasshopper\Libraries\CamGh` and unblocks the files (Rhino will not load blocked downloads).
3. Start Rhino. **Grasshopper**: run `Grasshopper` and look for the **CamGh** tab. **Rhino panel**: see [Install the Rhino plug-in](#install-the-rhino-plug-in).
4. Remove with `Uninstall-CamGh.bat`. The files are not code-signed, so SmartScreen may warn (More info, Run anyway). This package uses the net7.0 plug-in build (see the implementation log); it has not been checked in Rhino for Windows yet.

### Build from source

1. Close Rhino. If a `CamGh.Engine.exe` is still running, end it in Task Manager (Grasshopper locks a loaded `.gha`, and an old engine would be reused).
2. Clone and build the package:
   ```
   git clone https://github.com/pitsieben/CAM-Hopper.git
   cd CAM-Hopper
   dotnet publish src/CamGh.Engine -p:PublishProfile=CamGhPackage
   ```
   This publishes the engine self-contained for win-x64, builds the plug-in and fills `publish\package` with `CamGh.gha`, `CamGh.Engine.exe`, the dashboard (`wwwroot`) and the support DLLs. The output ends with `CamGh: package ready in ...`.
   In Visual Studio the same step is: open `CamGh.sln`, right-click **CamGh.Engine**, **Publish...**, choose the **CamGhPackage** profile, **Publish**.
3. Run `Install-CamGh.bat`. It copies `publish\package` to `%APPDATA%\Grasshopper\Libraries\CamGh`.
4. Start Rhino, run `Grasshopper`, and look for the **CamGh** tab.


## Install on macOS

macOS support is new: the plug-in loads and CAM Core runs jobs in Rhino 8 for Mac (user report), but several parts have not been checked there yet (see [Troubleshooting](#troubleshooting)).

1. Quit Rhino (Cmd+Q).
2. Clone the repository and run the installer:
   ```
   git clone https://github.com/pitsieben/CAM-Hopper.git
   cd CAM-Hopper
   ./Install-CamGh.command
   ```
   You can also double-click `Install-CamGh.command` in Finder. The first time, macOS may block it: right-click the file and choose **Open**, or run `chmod +x Install-CamGh.command`.
3. The installer:
   - picks the package for your processor (`publish/package-osx-arm64` or `publish/package-osx-x64`) and, if the .NET SDK is installed, rebuilds it with `dotnet publish src/CamGh.Engine -p:PublishProfile=CamGhPackageMacArm` (Intel: `CamGhPackageMacIntel`);
   - copies it to `~/Library/Application Support/McNeel/Rhinoceros/8.0/Plug-ins/Grasshopper (b45a29b1-4343-4035-989e-044e8580d9cf)/Libraries/CamGh` (with `rsync --delete`, so files of an older install are removed);
   - makes `engine/CamGh.Engine` executable, removes the download quarantine flag and signs the engine ad hoc (Apple Silicon only runs signed programs).
4. Start Rhino, open Grasshopper and look for the **CamGh** tab.

Without the SDK on the Mac, build the package on another computer with the command above and copy the `publish` folder next to the installer.

On the Mac, `CamGh.gha` runs on Rhino's .NET 7 and the engine on its own .NET 8, so the engine sits in an `engine/` subfolder with its own `CamGh.Core.dll`.

## How the engine starts

- Placing **CAM Core** on the canvas starts the engine. The message under the component reads *Engine autostarted. Awaiting data.*, then *Computing...* while a job runs and *Engine online · job ready* when it is done.
- The engine listens on `http://127.0.0.1:47831` (loopback only). Check it with `curl http://127.0.0.1:47831/health`, which answers `{"service":"CamGh.Engine","version":"0.2.0"}`.
- If a CamGh engine already answers on that port, the plug-in uses it instead of starting a new one.
- The engine keeps running if you delete CAM Core and stops when Rhino exits.
- The **Settings** button under CAM Core opens the dashboard in a window. It is also served at <http://127.0.0.1:47831/> in any browser while Rhino runs.


# Part 1: CAM Hopper in Rhino (no Grasshopper needed)

CAM Hopper (`CamHopper.rhp`, source `src/CamGh.Rhino`) is a Rhino 8 plug-in that does CAM from a docked panel. The job is a form: pick the part, add tools, add operations, and the toolpaths appear in the viewport. It uses the same Core, engine and commands as the Grasshopper components, so the same job gives the same toolpaths and the same G-code (checked by a parity test).

![The Job tab in the CAM Hopper panel](docs/images/rhino/job-tab.jpg)

| Feature | What you get |
|---|---|
| Panel | Dashboard docked beside Layers (`Right`, `Floating` or `Hide`), with a **Job** tab, Overview, Simulation and Tools. |
| Setups | Several setups per job: **Top** or **Bottom** (turned 180° about X). A bottom setup starts from the material the top setup left ("Starts from" in its card). |
| Operations | Pocketing, Profiling (with tabs), Engraving, **Drilling**, Horizontal Roughing, Parallel Finishing, Spiral, Radial, Waterline. Robot operations (Region Finishing, Multi-Axis, Surface Finishing) are not in the panel yet; use Grasshopper. |
| Tools | Name, shape (Flat, Ball, VBit, Drill, Saw), diameter, flutes, rpm, machine number, cutting length, V-bit tip angle. Library (`tools.json`, shared with Grasshopper), CSV / JSON / VKB import, local importers. |
| Viewport | Toolpaths drawn in the Rhino viewports, selected operation strong, the others faint; playback of the simulation without Grasshopper. |
| Posts | Built-in G-code, CNC-STEP, ShopBot (one file per setup) and your own post programs (JSON description + any program, for example Python). |
| Job file | The job is stored in the .3dm (`CamHopper/Job`). Toolpaths are recomputed when you open the file. Every change is one undo step (Ctrl+Z / Ctrl+Y). |

## Install the Rhino plug-in

1. Install CamGh as described in [Install on Windows](#install-on-windows) (the tester zip or a source build). The package contains `CamHopper.rhp` beside `CamGh.gha`.
2. Start Rhino 8. Run `PlugInManager`, click **Install...**, choose `%APPDATA%\Grasshopper\Libraries\CamGh\CamHopper.rhp` (the file you installed; Rhino remembers it from then on).
3. Run `CamHopperPanel`. The panel starts the engine by itself ("Starting the CAM engine...") and shows the dashboard. It looks for the engine beside `CamHopper.rhp` (`engine` folder), then in the repository build, then in the Grasshopper install. An engine that is already running (for example from CAM Core) is reused.

From source on Windows: `dotnet build src/CamGh.Rhino -c Release` gives `src/CamGh.Rhino/bin/Release/net8.0-windows/CamHopper.rhp` (needs Rhino 8 at `C:\Program Files\Rhino 8`); `-f net7.0` builds against the NuGet package without a Rhino install.

## Commands

| Command | Does |
|---|---|
| `CamHopperPanel` | Opens the panel where it was (first time beside Layers). Options `Right`, `Floating` (own window, any screen), `Hide`. `-CamHopperPanel` also asks for the engine address. For the left side, drag the panel tab there once. |
| `CamHopperPick` | Used by the Part and Curves chips of the panel to pick objects. |
| `CamHopperSelfTest` | Runs five reference jobs headless and compares them with the golden files in `tests/rhino-golden` (see [For contributors](#for-contributors)). |

## Tutorial R1: a profile and a pocket on a board

1. Model a board (a box) and a closed rectangle curve for a pocket, in millimetres. Run `CamHopperPanel`.
2. **Tools**: click **+ Tool**, name it `6 flat`, shape Flat, diameter 6, flutes 2, rpm 16000. Or **+ From library** to take one from the shared library.
3. **Setups**: the first setup is **Top**. Click **Part** and pick the board; set the stock **margin** (for example 4).
4. **+ Operation** opens the gallery. Choose **Pocketing**. Click its row, pick the tool, click **Curves** and pick the pocket curve, set the depth. **More settings** shows the rest (stepover, stepdown, entry, stock to leave).
5. Add **Profiling** for the outline (inside / outside / on, lead-in and lead-out, tabs, spring passes). Pick the board outline curve.
6. **Auto** recomputes 0.6 s after every change; turn it off for big jobs and use **Compute**. Turn **Paths** on to see the toolpaths in the viewport.

![Toolpaths in the Rhino viewport, Profiling selected, part highlighted](docs/images/rhino/viewport-paths.jpg)

Hovering a Part or Curves chip draws those objects in blue. **Escape** closes the gallery and clears the selection.

## Tutorial R2: two sides with a flip

1. Add a second setup and set it to **Bottom**. Pick the same part. The card says **Starts from** the top setup: its simulation and volumes start from the remaining material, not from a full block.
2. Add operations to the bottom setup (the part is turned 180° about X, like on the machine).
3. **Simulate** on a setup computes the earlier setups first, then plays this one in the dashboard and in the viewport. **Export** writes one file per setup.

## Tutorial R3: 3D roughing and finishing of the bowl

1. Open `examples/geometry/bowl.3dm` (or import `bowl.stl`). One setup, tool 12 mm flat for roughing (set **Reach** to about 90: the bowl is 74 mm deep) and 6 mm ball for finishing.
2. **+ Operation: Horizontal Roughing** (stepover 40 %, stepdown 50 %, stock to leave 0.5). Add **Parallel Finishing** (Linear, Spiral, Radial or Waterline) with the ball tool.
3. Compute, then open the **Simulation** tab: playback in machine time, statistics, material removal and the collision check. See [The dashboard](#the-dashboard).

## Tutorial R4: drilling, posts and tool lists

- **Drilling**: add the operation, pick the hole points or circles; the neutral job file lists the holes for posts.
- **Posts**: the **Post** section lists the built-in posts and your **local posts**: programs described by JSON files in `%APPDATA%\CamHopper\posts\`:

  ```json
  { "name": "My machine", "description": "…", "command": "python",
    "args": ["{postDir}/my_post.py", "{input}", "{output}"], "timeoutSeconds": 300 }
  ```

  CAM Hopper writes the neutral job file (`camhopper.operations/1`) into the output folder and runs the program without a shell. The program answers with one JSON object on stdout (`status`, `files`, `warnings`, `errors`, `questions`, `notes`); exit code 0 ok, 1 warnings, 2 refused, 3 error. A Python post is one function with `tools/post/camhopper_post.py` (see `tools/post/example_hole_list.py`).
- **Tools Import...**: a CSV (RhinoCAM's tool CSV or any table with a header row), a `.json` library or a RhinoCAM `.vkb`; or a local importer program in `%APPDATA%\CamHopper\tool-importers\` (example `tools/tool-import/example_tools.py`). A tool with the same machine number replaces the job tool.
- **Templates**: save setups, tools and operations without geometry and apply them to a new part.

Full reference: [docs/RHINO_PANEL.md](docs/RHINO_PANEL.md).

### Known limits of the Rhino plug-in
- Windows only so far; macOS (WKWebView panel) has not been tried.
- No robot (6-axis) operations in the panel yet.
- A panel left open is stored in Rhino's window layout (`settings/Scheme__Default/containers.xml`); every Rhino then loads the plug-in at start-up. The plug-in closes its panel on exit; after a crash check that file.
- The page uses the light dashboard theme, not Rhino's dark mode.

# Part 2: CamGh in Grasshopper

The Grasshopper plug-in (`CamGh.gha`, tab **CamGh**) builds the same jobs from components and is the only way to use the 6-axis robot operations. Component names below are as they appear in the tab (groups Setup, Settings, Operations, Core, Analysis).

## Quick start: your first toolpath

This takes a mesh to a simulated roughing toolpath and a G-code file in about ten steps. Component names are as they appear in the **CamGh** tab (groups Setup, Settings, Operations, Core, Analysis).

<!-- TODO screenshot: grasshopper canvas of the quick start (Mesh -> Job Setup, Tool, Cut Parameters, Links -> Horizontal Roughing -> CAM Core -> Deconstruct Toolpath / CAM Analysis / Post Export) -->

1. **Part mesh.** In Rhino, import `examples/geometry/bowl.stl` (or any closed mesh of your part, in millimetres). In Grasshopper, place a **Mesh** parameter and set it to the imported mesh.
2. **Job Setup** (Setup). Wire the mesh to **Part Mesh**. Leave **Stock** empty to use the part bounding box grown by **Margin** (for example 2), or wire a box. Job Setup carries the part, stock, optional fixture and machine to every operation, so wire it once to each operation.
3. **Tool** (Setup). Diameter `12`, Shape `Flat` (a drop-down list is wired automatically), Flutes `2`, RPM `16000`, and **Reach** `90`. Reach is the stick-out below the holder; the default is 4 x diameter, which is too short for the 74 mm deep bowl.
4. **Cut Parameters** (Settings). Stepover % `40`, Stepdown % `50` (both are percentages of the tool diameter), Stock to Leave `0.5`, Pattern `0 Offset`.
5. **Links** (Settings, optional). Engage `Ramp`, Retract `Vertical`, Clearance Mode `Automatic`, Clearance Offset `10` (mm above the stock). These are the defaults.
6. **Horizontal Roughing** (Operations). Wire Job Setup, Tool, Cut Parameters and Links. Set **Grid Resolution** to `3` for a fast first run (0 = automatic, which is much finer and much slower on large parts).
7. **CAM Core** (Core). Wire the roughing **Command** to **Commands**. The job runs in the background; Rhino stays usable.
8. **Look at the result.** Wire CAM Core's **Operation Results** to **Deconstruct Toolpath** (Analysis) for the toolpath preview (cut = green, engage = orange, retract = red, travel = grey) and to **CAM Analysis** for the report and total machining time (**Toolpath Moves** for every move with its time).
9. **Simulate.** Click **Settings** under CAM Core, open the **Simulation** tab and press **Play**. Check the stock left, the tool moves and the **Collisions** card.
10. **Export.** Wire Operation Results to **Post Export** (Core). Pick Post `G-code`, `CNC-STEP` or `ShopBot`, give a **File** path or folder, and set **Write** to `True`. Read the **Warnings** output before using the file.

## Tutorial A: 3-axis roughing and finishing of the bowl

`examples/geometry/bowl.stl` is a tray with four bowl-shaped pockets, 374 x 475 x 74 mm, 225,971 triangles. This tutorial roughs it with a flat end mill and finishes it with a ball end mill.

<!-- TODO screenshot: grasshopper canvas of tutorial A (one Job Setup, two tools, two Cut Parameters, Horizontal Roughing + Parallel Finishing into CAM Core) -->

### Steps

1. Build the quick start definition above (Job Setup, Flat 12 mm tool with Reach 90, Cut Parameters 40 % / 50 % / 0.5, Horizontal Roughing with Grid Resolution 3).
2. Add a second **Tool**: Diameter `10`, Shape `Ball`, RPM `18000`, Reach `90`.
3. Add a second **Cut Parameters**: Stepover % `25`, Stock to Leave `0` (a final pass), Pattern `2 Linear`.
4. Add a second **Links** with Retract `StayDown` if you want the finishing passes to stay down between lanes (finishing links along the surface where a safe link exists and retracts elsewhere).
5. Add **Parallel Finishing**: wire the same Job Setup, the ball tool, the finishing Cut Parameters and Links. **Direction** is the XY scan direction (default X).
6. Wire both commands into CAM Core's **Commands** input, roughing first. Grasshopper keeps the wire order, and every operation cuts the stock the previous one left.

Measured with exactly these settings on an 8-core Apple M3: both operations planned in 9.3 s, 201 m of cutting, 6,504 cm³ removed of a 13,156 cm³ block, estimated machine time 1 h 26 min. With Grid Resolution 0 (automatic, 0.5 mm here), the bowl takes several minutes (about 515 s for a 6 mm tool on a 16-core PC).

![Roughing the bowl mid-playback, with live statistics and synchronised feed, removal and Z graphs](docs/images/dashboard-simulation-stats.png)

### Choosing the tool, stepover and stepdown

- **Roughing**: a flat end mill, as large as the narrowest pocket allows. Stepover 40-50 % and stepdown 30-50 % of the diameter are a reasonable start for soft wood or foam; Stock to Leave 0.5-1 mm for the finishing pass.
- **Finishing**: a ball end mill. The stepover controls the scallop height: smaller is smoother and slower (10-25 % is common). Use Stock to Leave `0` for the final pass; Parallel and Region Finishing honour it.
- **Reach**: Horizontal Roughing uses the Tool's **Reach** (default 4 x diameter). A reach shorter than the part depth stops the roughing above the floor, with a warning in the operation note.
- **Grid Resolution** (Horizontal Roughing): the height-field pitch used for stock and safety checks. 0 = automatic. Use 2-3 mm while you set up a job, then lower it.

### Which pattern when

The Pattern input on Cut Parameters is shared by all operations; each operation uses the patterns it supports and falls back with a remark otherwise.

| Index | Pattern | Horizontal Roughing | Parallel Finishing | Notes |
|---|---|---|---|---|
| 0 | Offset | Yes (default) | falls back to Linear | Rings that follow each level's contour, chained so the tool stays down between rings. The best general-purpose roughing pattern. |
| 1 | Offset Spiral | Yes | falls back to Linear | Offset rings joined into a spiral. |
| 2 | Linear | Yes | Yes | Zigzag lanes. In roughing, per contour region; in finishing, drop-cutter lanes along Direction. Good on gentle, open surfaces. |
| 3 | Spiral | Yes | Yes | Roughing: on the bowl about 60 % of lap attempts are refused and fall back to ring plus step-over. Finishing: a spiral over the part, good on round, shallow forms. |
| 4 | Radial | Yes | Yes | Spokes from a centre. Many short paths; suits round features. |
| 5 | High Speed | Yes | falls back to Linear | Geometric prototype of smooth, rounded paths; not a load-adaptive HSM solver. Cuts 33-40 % more length on the bowl. |
| 6 | Waterline | No | Yes, ball tool only | Constant-Z contours for steep walls. With a flat or V-bit tool it falls back to Linear. |

A common combination: Offset roughing, then Linear finishing for the shallow areas and Waterline finishing for steep walls.

## Tutorial B: 2.5D pocketing and profiling

Pocketing and Profiling cut flat levels with a vertical tool down to a flat floor. Curves are projected along world Z.

<!-- TODO screenshot: grasshopper canvas of tutorial B (curves -> Machining Region + Region Settings -> Pocketing; curves -> Profiling + Profile Settings) -->

### Pocketing

1. Draw closed planar curves in Rhino for the pocket outline; a curve nested inside another becomes an island.
2. **Job Setup**: needs a part mesh, for example a box mesh of the plate (`examples/geometry/BBox.stl` is a simple box). Its stock box is the material for CAM Core.
3. **Region Settings** (optional): Source `Curves` (closed curves), `Band` (a band of Band Width around any curve) or `Silhouette` (the Job Setup part outline, grown by Silhouette Offset); Side `Inside` or `Outside`; Containment `ToolInside` (the whole tool stays inside, default), `ToolCentre` or `ToolOutside`.
4. **Machining Region**: wire the curves and Region Settings.
5. **Tool** (for example Flat 6 mm), **Cut Parameters** (Pattern `0 Offset` or `2 Linear`; other patterns fall back to Offset) and **Links** (Engage `Helix`, `Ramp` or `Plunge`).
6. **Pocketing**: wire Region, Job Setup, Tool, Cut Parameters, Links, then **Depth** (default 5) and optionally **Top Z** (empty = highest point of the curves; required for a Silhouette region). **Finish Allowance** > 0 adds a final floor pass and wall contour.
7. Wire the command to CAM Core.

Levels are exactly one stepdown apart, with the last one on the floor. Helix entry uses 3 degrees and falls back to Ramp if it does not fit; Ramp uses 5 degrees and falls back to Plunge if the first pass is too short. Fallbacks are listed in the operation note.

### Profiling

1. Draw the curves to follow: closed curves are cut outside or inside, open curves on the left, right or on the curve.
2. **Profile Settings** (optional; defaults in brackets):
   - **Side** (`Outside`): Outside, Inside, Left, Right or On.
   - **Cut Direction** (`Climb`): Climb, Conventional or Mixed.
   - **Corners** (`Round`): None, Round, Sharp or Dogbone (relief cuts into inside corners, which overcut the adjacent walls by design).
   - **Sort** (`InsideFirst`): AsConnected, NearestNext or InsideFirst.
   - **Spring Passes** (0): extra passes at final size to remove tool deflection.
   - **Finish Allowance** (0): leaves this much on the wall for a final full-depth pass.
   - **Tab Count / Tab Width / Tab Height** (0): holding tabs, evenly spaced on closed curves; the tool rises over each tab.
   - **Lead** (`Arc`) and **Lead Length** (0 = tool radius): None, Line or Arc. A closed contour gets one lead-in at the first level and one lead-out after the last; the tool stays down between levels.
3. **Profiling**: wire Curves, Job Setup, Tool, Cut Parameters (stepdown, stock to leave), Links, Profile Settings, **Depth** and **Top Z**.

Limits: Helix entry is treated as Ramp. A Line lead follows the tangent at the same offset, so use Arc to approach from away from the wall. Arc leads on Outside profiles cut into waste material.

Profiling and the grouped settings components have not yet been tested inside Rhino; the planners are covered by the headless test.

## Tutorial C: 6-axis 3+2 roughing and finishing

3+2 machining uses several fixed tool directions (for example from above and from the sides) instead of one vertical axis. It is meant for robot cells and 5-axis machines. The moves between orientations are clearance moves only: check them in your robot or machine simulation.

<!-- TODO screenshot: grasshopper canvas of tutorial C (Job Setup with sculpture_laydown, Multi-Axis Roughing + Region Finishing + Patch Settings into CAM Core) -->

1. **Part**: `examples/geometry/sculpture_laydown.stl` (or `sculpture.stl`) in a **Job Setup**. If the part sits on a pedestal, set **Clearance Below Stock** to the free height under the stock and wire the pedestal or clamps as **Fixture Mesh**.
2. **Tool**: Flat for roughing; set **Reach** and **Holder Diameter** (0 = 3.2 x diameter) to your real tool, because they limit which directions are reachable.
3. **Multi-Axis Roughing**:
   - **Directions**: optional tool axes, pointing from the tip to the spindle (`+Z` machines from above). Empty = chosen automatically by visibility.
   - **Max Orientations** (6): upper limit for automatic directions. Each direction only cuts what earlier ones left.
   - **Strategy** (drop-down): `0 Z-level` (flat levels, rings or raster patterns) or `1 Surface offset` (passes follow the part offset by the stock to leave, leaving a uniform shell).
   - **Grid Resolution** and **Stock Resolution**: 0 = automatic.
4. **Patch Settings** (optional, defaults in brackets): Max Patches (6), Patch Overlap (1 ring of faces), Border Smoothing (16 mm), Patch Compactness (0.5), Max Tilt (75 degrees), Sample Step (0 = automatic), Min Axis Elevation (0 = horizontal; negative lets the tool reach from below).
5. **Region Finishing**: wire Job Setup, a ball tool, Cut Parameters (Stock to Leave `0`), Links and Patch Settings. Optional **Directions**, and an optional **Surface** (from **Surface Select**) to finish only part of the mesh.
6. Wire both commands into CAM Core, roughing first. **Deconstruct Toolpath** gives **Tool Planes** per motion for robot programming, plus **Patches** and **Tilt Map** meshes for Region Finishing.

For a ring-shaped surface (for example the outside of a vase), **Surface Select** + **Surface Roughing** / **Surface Finishing** with **Axis Settings** (Min Axis Elevation -20, Max Tilt 45, Sample Step automatic) give a continuous 6-axis spiral with a varying tool axis. These need a ball tool and a surface with exactly two border loops.

Approximate planning times on a 2-core machine for `sculpture.stl`: Region Finishing about 44 s, surface-offset roughing about 13 s, Z-level about 9 s.

## Tutorial E: export to G-code, feeds and the tool library

### Feed rates

Each operation gets a cutting feed and a plunge rate:

- **Calculated** (Tool **Feed Rate** = 0): feed = RPM x flutes x chip load. The chip load is for soft wood / MDF and grows with the diameter (0.02 mm/tooth at 3 mm, 0.04 at 6 mm, 0.07 at 10 mm, 0.10 at 12 mm, 0.12 at 20 mm and above, linear in between); ball tools use 0.8 x and V-bits 0.6 x this value. Plunge = 40 % of the feed. Example: Flat 12 mm, 2 flutes, 16,000 rpm = 3,200 mm/min.
- **Set** on the Tool component (**Feed Rate**, **Plunge Rate**) or in the tool library file: these values win.

Check calculated feeds against your cutter maker's data and your material; the defaults have not been checked on a real machine.

### Tool library

**Tool Library** (Setup) reads a VisualMill `.vkb` library or a CamGh `.json` list (the file the dashboard Tools tab writes). Pick a tool by **Name** (exact or part of it; first match) or by **Index**, and optionally override **Reach**. Its **Tool** output is the same object as the Tool component's. An example library is in `examples/tools/P59_millbits_Tools_Library.vkb`. Tool Library tools from the dashboard also carry flute length, shank diameter and holder length for the collision preview, which the Tool component does not have inputs for.

### Post Export

1. Wire CAM Core's **Operation Results** to **Post Export**.
2. **Post**: `G-code` (generic absolute metric G-code, `.nc`), `CNC-STEP` (Raptor X-SL / T-Rex, `.nc`) or `ShopBot` (`.sbp`, manual tool change). The CNC-STEP and ShopBot posts follow `examples/posts/CNC_STEP_BCN.spm` and `ShopBot_MTC.spm`.
3. **File**: a file path, or a folder (the file is then named after **Program Name**, default `CamGh`). The extension is added if missing.
4. **Write**: `True` saves the file; nothing is written while it is false.
5. **Rapid Rate**: jog speed in mm/min, written only by posts that use it (ShopBot); 0 = machine default.
6. Hidden input **One File Per Tool** (zoom +, or right-click, Show all inputs): `True` writes one file per tool (`name_T1.nc`, `name_T2.nc` ..., numbered as in the combined file), each with its own header and footer and only that tool's operations in job order. A job with one tool is still one file, without a suffix. **Code** and **File** are then lists with one item per file.
7. Read **Warnings** and **Summary**, then simulate the file in your machine's software.

Tools are numbered by first use. At every change after the first tool the file lifts the tool to the job's safe Z (the higher of the program top and stock top + plunge clearance), then:

| Post | Change block | Source |
|---|---|---|
| G-code, CNC-STEP | `M5`, `T{n}`, `S{rpm}`, `M3` | `CNC_STEP_BCN.spm`, `TOOLCHANGE_MacroStart` (`T`, spindle speed, `M3`) and `SPINDLE_OffCode = M5`; the `.spm` has no `M6`, no `G43` length offset and no dwell, so none is written |
| ShopBot | `C7`, the `.spm` comment (diameter, length), a comment naming tool, shape and diameter, `PAUSE`, `C6`, `PAUSE 2`, `TR,{rpm}` | `ShopBot_MTC.spm`: `C7` ends the program, `C6` and `PAUSE 2` start it, the toolChange macro is that comment |

A ShopBot `PAUSE` waits for the operator to resume. The message is a comment line in the file, not a controller dialog; set Z for the new tool (touch-off) before resuming, because the `.spm` gives only the tool length as a comment. None of this has run on a real machine. If KinetiC-NC needs `M6` after `T{n}` the post must be changed; that is unconfirmed.

Only 3-axis jobs can be exported: an operation with a tilted tool axis (3+2 or 6-axis) is rejected. For robots, use Deconstruct Toolpath's **Tool Planes** with your robot plug-in.

## Component reference

All components are in the **CamGh** tab. Inputs marked "opt." are optional. Several inputs get a drop-down Value List wired automatically when the component is placed from the toolbar (Tool shape, Cut Parameters pattern, Links, Region Settings, Profile Settings, Multi-Axis strategy, Post).

### Setup

| Component | Inputs | Outputs | What it does |
|---|---|---|---|
| Job Setup | Part Mesh, Stock (box, opt.), Margin (0), Clearance Below Stock (0), Fixture Mesh (opt.), Machine Setup (opt.) | Job Setup, Summary | Bundles part, stock, table height, fixture and machine; wire it to every operation. Empty Stock = part bounds + Margin. |
| Tool | Diameter (6), Shape (Flat / Ball / VBit), Flutes (2), RPM (18000), Reach (0 = 4 x D), Holder Diameter (0 = 3.2 x D), Spindle Length, Spindle Diameter (0 = not checked), Tip Angle (90, V-bit), Feed Rate, Plunge Rate (0 = calculated) | Tool, Cutting Speed, Summary | Defines a cutter and its body for collision checks. VBit is for Engraving, which has no component yet. |
| Tool Library | File (.vkb or .json), Name, Index (0), Reach (0) | Tool, Names, Tools, Summary | Loads a tool from a library file. |
| Machine Setup | Name, Units, Safe Start Z | Machine Setup | Machine label for Job Setup or CAM Core. Units and Safe Start Z are not used yet. |
| Machining Region | Curves (opt.), Region Settings (opt.) | Region, Summary | Plan-view area for Pocketing: inside/outside curves, a band around curves, or the part silhouette. |
| Surface Select | Job Setup, Point, Crease Angle (35) | Surface, Summary | Selects one surface of the part, growing from the face nearest the point until edges sharper than the crease angle. |
| Stock | Stock Box | Stock, Summary | Kept for older definitions; current operations use Job Setup. |

### Settings

| Component | Inputs | Outputs | What it does |
|---|---|---|---|
| Cut Parameters | Stepover % (40), Stepdown % (50), Stock to Leave (0.5), Pattern (0-6) | Cut Parameters, Summary | Spacing, depth, allowance and pattern. Percentages of the tool diameter. |
| Links | Engage (Ramp / Plunge / Helix), Retract (Vertical / Ramp / StayDown), Clearance Mode (Automatic / Manual), Clearance Offset (10) | Links, Summary | Entry, exit and clearance height. Optional on every operation. |
| Region Settings | Source (Curves / Band / Silhouette), Side (Inside / Outside), Band Width (10), Silhouette Offset (0), Containment (ToolInside / ToolCentre / ToolOutside) | Region Settings, Summary | Options for Machining Region. |
| Profile Settings | Side, Cut Direction, Corners, Sort, Spring Passes, Finish Allowance, Tab Count, Tab Width, Tab Height, Lead, Lead Length | Profile Settings, Summary | Options for Profiling (defaults in Tutorial B). |
| Patch Settings | Max Patches (6), Patch Overlap (1), Border Smoothing (16), Patch Compactness (0.5), Max Tilt (75), Sample Step (0), Min Axis Elevation (0) | Patch Settings, Summary | Options for Region Finishing. |
| Axis Settings | Min Axis Elevation (-20), Max Tilt (45), Sample Step (0) | Axis Settings, Summary | Tool axis limits for Surface Roughing and Finishing. |

### Operations

Every operation outputs a **Command** (wire it to CAM Core) and a **Summary**. Links is optional everywhere.

| Component | Inputs | What it does |
|---|---|---|
| Horizontal Roughing | Job Setup, Tool, Cut Parameters, Links, Grid Resolution (0 = auto) | 3-axis roughing in flat levels, patterns 0-5. |
| Parallel Finishing | Job Setup, Tool, Cut Parameters, Links, Direction (X), Edge Inset (0) | 3-axis drop-cutter finishing: Linear, Spiral, Radial, Waterline (ball). |
| Multi-Axis Roughing | Job Setup, Tool, Cut Parameters, Links, Directions (opt.), Max Orientations (6), Strategy (0 Z-level / 1 Surface offset), Grid Resolution, Stock Resolution (0 = auto) | 3+2 roughing from several fixed directions against the shared stock. |
| Region Finishing | Job Setup, Tool (ball recommended), Cut Parameters, Links, Patch Settings, Directions (opt.), Surface (opt.) | 3+2 finishing: patches by surface direction, each with gouge-free drop-cutter lanes. |
| Surface Roughing | Job Setup, Surface, Tool (ball), Cut Parameters, Links, Axis Settings | Continuous 6-axis roughing in layers parallel to a ring-shaped surface, where stock remains. |
| Surface Finishing | Job Setup, Surface, Tool (ball), Cut Parameters, Links, Axis Settings | Continuous 6-axis spiral finishing of a ring-shaped surface. |
| Pocketing | Region, Job Setup, Tool, Cut Parameters, Links, Depth (5), Top Z (opt.), Finish Allowance (0) | 2.5D pocket to a flat floor, Offset or Linear. |
| Profiling | Curves, Job Setup, Tool, Cut Parameters, Links, Profile Settings (opt.), Depth (5), Top Z (opt.) | 2.5D profile along curves with leads, tabs and spring passes. |

### Core and Analysis

| Component | Inputs | Outputs | What it does |
|---|---|---|---|
| CAM Core | Commands (ordered list), Machine Setup (opt.) | Operation Results, Summary | Sends the job to the engine and returns the results; **Settings** button opens the dashboard. |
| Deconstruct Toolpath | Operation Results, X Reference (opt.) | Toolpath Points, Tool Planes, Tool Axes | Toolpath points and robot target planes, with a coloured preview (cut green, engage orange, retract red, travel grey). |
| CAM Analysis | Operation Results; hidden: Feed Rate, Plunge Rate (0 = per operation), Rapid Rate (5000) | Report, Names, RPM, Cutting Speed, Operation Time, Total Time | Report and machining time estimate (ignores acceleration and tool changes). |
| Toolpath Moves | Operation Results; hidden: Feed Rate, Plunge Rate, Rapid Rate | Move Curves, Move Types, Move Length, Feed, Move Time, Colour | Every engage / cut / retract / travel move with length and time. |
| Toolpath Curves | Operation Results | Toolpath, Contour Lines, Path Points, Path Level Z | The toolpath as polylines and its contour levels. |
| Stock Preview | Operation Results | Remaining Stock, Stock Lines | Voxelized stock left after each operation. |
| Region Patches | Operation Results | Patches, Patch Axes, Tilt Map | Region Finishing patches with their tool axes. |
| Roughing Material | Operation Results | Roughing Material, Orientation Volumes | Material each roughing level removes. |
| Post Export | Operation Results, Post (G-code / CNC-STEP / ShopBot), File, Write (false), Program Name (CamGh), Rapid Rate (0) | Code, File, Warnings, Summary | Writes machine code for 3-axis jobs. |

Components replaced by newer versions are hidden from the toolbar but still open in older definitions. The 50 x 50 icon sources are in `docs/images/icons`.


# Part 3: The dashboard (both front ends)

The dashboard is the same in Rhino and Grasshopper: in Grasshopper open it with the **Settings** button under CAM Core, in Rhino it is the CAM Hopper panel. Any browser works too: <http://127.0.0.1:47831/> while the engine runs.

## The dashboard

Open it with the **Settings** button under CAM Core, or at <http://127.0.0.1:47831/>. It shows the last job the engine computed. The screenshots below were taken from the engine with the bowl jobs of Tutorial A.

### Overview

Four cards (operations, cut length, material removed, issues), a chart of the stock left after each operation, the removal per operation with the planning time and estimated machine time, a table of operations with their tool, and the engine status with recent activity. Click an operation to open it in the simulation.

### Simulation, playback and statistics

- **View**: drag to orbit, right-drag or shift-drag to pan, wheel to zoom, double-click to fit.
- **Play / Restart** and the speed list: real machine time 1x, 10x or 100x (estimated from the feeds), or the whole job in 5 min, 2 min, 1 min, 30 s or 10 s. Drag the slider to scrub.
- **HUD** (top left): operation, move type, feed and spindle speed, position, tool axis, time, removed volume and share, removal rate, path length and stock volume.
- **Graphs** under the view: feed rate, material removed, removal rate and Z height over the job, synchronised with the cursor.
- **Layers**: stock (before machining or after any operation, with opacity), stock box, final part, toolpaths per operation, tool trail, links and rapids.
- **Stock follows simulation**: the stock shown is the exact stock at the cursor, so you see material being removed during playback.

![Material removal mid-playback, with the tool trail on](docs/images/dashboard-material-removal.png)

### Collision preview

After each job the engine checks the non-cutting tool body (shank above the flutes, holder and spindle) against the stock left at that moment. Colliding parts of the tool turn red, collision points are red markers in the view and red ticks on the slider, and the **Collisions** card lists events with **Previous** / **Next** buttons to jump to them.

The example below roughs the bowl with a 6 mm flat cutter with only 8 mm of flute length and a 10 mm shank: the shank rubs the walls (2,412 events on 34,190 segments).

![Collision preview: the shank above short flutes collides with the stock and is drawn red](docs/images/dashboard-collision.png)

**Collision what-if**: in the **Tool** card, change reach, flute length, shank, holder or spindle sizes; only the collision check runs again (the toolpath is not re-planned). Setting the shank to 6 mm in the same job drops the count to 154 events on 220 segments. **Reset to planned** returns to the real tool. Some remaining events can be tolerance contacts on shallow surfaces.

![Collision what-if with a 6 mm shank: far fewer collisions](docs/images/dashboard-collision-whatif.png)

### Tools tab

Create and edit tools: name, shape (Flat, Ball, V-bit), material, diameter, flutes, flute length, tip angle, reach, shank, holder and spindle sizes, spindle speed, feed and plunge (0 = calculated). The cross-section on the right is drawn to scale while you type. **Use for collision what-if** tries the tool's body in the simulation. Tools are saved in one JSON file that the **Tool Library** component can load:

- Windows: `%APPDATA%\CamGh\tools.json`
- macOS: `~/Library/Application Support/CamGh/tools.json`

![Tools tab with the tool editor and to-scale cross-section](docs/images/dashboard-tools-editor.png)

### Show in Rhino

With **Show in Rhino** ticked, the Rhino viewport plays along with the dashboard: the tool as its body parts at the current position, the toolpath travelled so far and the remaining stock, with colliding parts in red. This has been built but **not yet seen drawn in Rhino** (Windows or Mac); treat it as experimental. The same applies to the coloured preview of Deconstruct Toolpath.

<!-- TODO screenshot: Rhino viewport with Show in Rhino simulation (tool, travelled path, stock) -->
<!-- TODO screenshot: Rhino viewport with Deconstruct Toolpath preview colours -->


## Troubleshooting

| Problem | What to check |
|---|---|
| No **CamGh** tab | Is the package in the right folder (Windows `%APPDATA%\Grasshopper\Libraries\CamGh`, macOS the path in [Install on macOS](#install-on-macos))? Restart Rhino after installing. In Grasshopper, File, Special Folders, Components Folder shows the Windows folder. |
| CAM Core says *Engine startup failed* or *Engine stopped* | Hover over the component for the message. Start the engine by hand to see its error: Windows `%APPDATA%\Grasshopper\Libraries\CamGh\CamGh.Engine.exe`, macOS `".../Libraries/CamGh/engine/CamGh.Engine"` in Terminal. Then check `curl http://127.0.0.1:47831/health`. |
| Port 47831 in use | Another program, or an old CamGh engine, holds it. Windows: `netstat -ano \| findstr 47831`, then end that process in Task Manager. macOS: `lsof -nP -iTCP:47831 -sTCP:LISTEN`. The port is fixed in the plug-in. If an older CamGh engine is running after an update, the plug-in reuses it: quit Rhino, end `CamGh.Engine`, start Rhino again. |
| macOS: engine blocked, "cannot be opened", or exits at once | Run `./Install-CamGh.command` again (it removes the quarantine flag and signs the engine). By hand: `xattr -dr com.apple.quarantine ".../Libraries/CamGh"` and `codesign --force --sign - ".../Libraries/CamGh/engine/CamGh.Engine"`. `Install-CamGh.command` itself needs `chmod +x` if it was copied without the executable bit. |
| CAM Core stays on *Computing...* | Large jobs take time: the bowl at automatic grid resolution takes minutes. Raise Grid Resolution to 2-3 mm and try again. The dashboard status shows *Computing job...* while the engine works. A newer job replaces a running older one. If a tiny job never returns, check the engine with `curl` and see the open notes in `docs/MAC_HANDOFF.md` (Mac). |
| CAM Core error *An operation has no stock* | Wire a Job Setup to every operation. Hidden older operation components do not carry one. |
| CAM Core error about *different Job Setups* | All operations in one CAM Core need the same Job Setup stock. |
| No toolpath, or roughing stops above the floor | Tool **Reach** too short (default 4 x diameter): see the warning in the operation summary. Check that the stock box encloses the part, that the tool fits the features, and read the component remarks (pattern fallbacks, closed curves for Curves regions, Top Z for Silhouette, ring-shaped surface for Surface Finishing). |
| Pattern seems ignored | Each operation supports only some patterns and falls back with a remark: see [Which pattern when](#which-pattern-when). Waterline needs a ball tool. |
| Collisions reported | Use the what-if sizes in the dashboard to find a tool body that clears, then change the real tool (longer flutes, slimmer shank, longer reach) and re-plan. Collisions are only reported; the planners do not avoid shank or holder contact (except 6-axis Surface operations, which tilt to clear part, holder and fixture). |
| Settings window stays on *Starting the CAM engine...* | Use the **Open in browser** button, or open <http://127.0.0.1:47831/> in a browser. |
| Old `.gh` file shows broken wires | CAM Core now has only **Operation Results** and **Summary**; geometry moved to Deconstruct Toolpath. Reconnect the wires. Older hidden components still open but are not in the toolbar. |

## FAQ

**Is the output safe to run on my machine?** No guarantee. It is a research prototype: simulate every job, check feeds, and dry-run the file above the stock first.

**Which units?** Millimetres. Model in millimetres. The Machine Setup **Units** and **Safe Start Z** inputs are stored but not used by the planners or posts yet.

**Does it need an internet connection?** No. The engine binds to 127.0.0.1 only and the dashboard has no external dependencies.

**Can I run Rhino on two computers against one engine?** No; each Rhino starts its own engine on its own computer.

**Is there an Engraving operation?** The planner and a V-bit tool shape exist in the core library, but there is no Grasshopper component yet.

**Why is the Stock component not used?** Current operations take their stock from **Job Setup** (its Stock box or the part bounds plus Margin). The Stock component is kept for older definitions.

**Which example files are there?** Meshes in `examples/geometry` (`bowl.stl`/`.3dm`, `sculpture.stl`, `sculpture_laydown.stl`/`.3dm`, `horizontal_rough_test.stl`, `BBox.stl`), Grasshopper definitions in `examples/grasshopper` (saved with earlier versions, so some wires may need reconnecting), post definitions in `examples/posts` and a tool library in `examples/tools`.

## How the planners work

All planning runs in `CamGh.Core` (no Rhino dependency), called by the engine.

- **Shared stock**: a tri-dexel model (rays along X, Y and Z). Every operation subtracts its tool moves from it, so later operations cut only what is left. The dashboard stock is meshed from the exact ray crossings.
- **Tool positions** come from drop-cutter queries against the part mesh (the tool is lowered until it touches), never by tracing the surface directly.
- **Roughing**: Horizontal Roughing is the multi-axis planner with one vertical direction. Z-level levels are exactly one stepdown apart; contours come from mesh sections, are offset with Clipper2 and smoothed within a tolerance. Surface-offset roughing floors each level by the part offset by the stock to leave.
- **Finishing**: Parallel and Region Finishing link neighbouring passes along the surface (stay-down) and retract only where no safe link exists. Region Finishing splits the part into patches by k-means of face normals and position, with smoothed borders.
- **6-axis surfaces**: a harmonic field on a ring-shaped surface gives rings that are joined into one spiral; the tool axis is searched for the nearest collision-free tilt and smoothed.

| | |
|---|---|
| ![Patch segmentation of the sculpture into reachable regions](docs/images/patch_segmentation.png) Patch segmentation for Region Finishing. | ![Patch borders after curvature-flow smoothing](docs/images/patch_smoothing.png) Patch borders after smoothing. |
| ![Section through surface-offset roughing](docs/images/surface_offset_section.png) Surface-offset roughing in section. | ![RhinoCAM reference and CamGh at Z -40](docs/images/rhinocam_vs_camgh_z-40.png) RhinoCAM reference vs CamGh at one Z level. |
| ![Z-level rings before and after smoothing](docs/images/zlevel_smooth_compare.png) Z-level rings before and after smoothing. | ![Horizontal roughing before and after the rewrite](docs/images/roughing_before_after.png) Horizontal roughing before and after the rewrite. |

Details, limits and measured results: [docs/algorithms.md](docs/algorithms.md). Papers: [docs/references.md](docs/references.md) and [docs/research-papers.md](docs/research-papers.md).

## For contributors

```
CamGh.sln
Install-CamGh.bat / Install-CamGh.command   installers (Windows / macOS)
src/CamGh.Core/          algorithms, tri-dexel stock, job planning, posts (no Rhino dependency)
src/CamGh.Engine/        local HTTP worker (127.0.0.1:47831) and dashboard (wwwroot/index.html)
src/CamGh.Grasshopper/   Rhino 8 components and icons (net8.0-windows and net7.0 for Mac)
src/CamGh.Rhino/         CAM Hopper Rhino plug-in (CamHopper.rhp): panel, job editor, viewport paths, posts
src/CamGh.Engine/Properties/PublishProfiles/CamGhPackageWinShare.pubxml   shareable Windows package
tools/                   make-release.sh (tester zip), release/ (installer files), post/ and tool-import/ (Python helpers)
tests/                   headless regression test; tests/rhino and tests/rhino-golden: Rhino self-test and Grasshopper parity (need Rhino)
examples/                meshes, Grasshopper definitions, posts, tool library
docs/                    algorithms, implementation log, references, images
```

- **Rhino self-test**: in Rhino run `CamHopperSelfTest` (5 reference jobs against `tests/rhino-golden`, `Update` mode rewrites them); `tests/rhino/gh_parity.py` checks Grasshopper gives the same request hash.
- **Test**: `dotnet run -c Release --project tests` prints PASS or FAIL per check and exits non-zero on failure. Run it before every commit.
- **Build the Mac plug-in only**: `dotnet build src/CamGh.Grasshopper -f net7.0 -c Release`. The `net8.0-windows` target needs Rhino 8 at `C:\Program Files\Rhino 8`.
- **Second engine copy**: set `CAMGH_ENGINE_URL=http://127.0.0.1:<port>` to run an engine on another port while Rhino's engine holds 47831. `CAMGH_TOOLS_FILE` overrides the tool library path, and `CAMGH_PROFILE=1` prints a timing breakdown.
- **Engine API**: `/health`, `POST /api/v1/job`, `/api/v1/status`, `/api/v1/scene` (with binary blobs for part, stock, paths and motions), `/api/v1/scene/collisions` (GET planned, POST what-if), `/api/v1/tools`, `/api/v1/sim/state`.
- **History and status**: [docs/IMPLEMENTATION_LOG.md](docs/IMPLEMENTATION_LOG.md) is a compact log (architecture, what is done, verified vs not verified, next steps, dated change entries). The previous full log is in [docs/archive/IMPLEMENTATION_LOG_FULL.md](docs/archive/IMPLEMENTATION_LOG_FULL.md). macOS notes: [docs/MAC_HANDOFF.md](docs/MAC_HANDOFF.md).
- **Working with Claude**: see [CLAUDE.md](CLAUDE.md) and [.claude/agents](.claude/agents).

### Not yet verified

- Rhino panel: tested by its author in Rhino 8.36 on Windows only (self-test 16/16, GH parity for the bowl and board jobs). Not checked: macOS, drilling/engraving/bottom-setup parity with Grasshopper, 3D roughing in a carried-over second setup, a package layout with the engine beside the `.rhp` in a clean Rhino.
- The tester zip uses the net7.0 builds of `CamGh.gha` and `CamHopper.rhp` on Windows; they have not been loaded in Rhino for Windows yet.
- Grasshopper: Deconstruct Toolpath preview colours and the Show in Rhino simulation were not re-checked after the latest changes.
- On the Mac: icons, the Settings window, and Tool Library / Post Export file paths with `~` or spaces.
- No generated file has been run on a real machine or controller.

## Licence

CamGh is released under the [MIT licence](LICENSE). It includes Clipper2 (Boost Software License 1.0); see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
