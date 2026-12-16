<p align="center"><img src="logo.png" width="96" alt="Cam Hopper logo"></p>
<h1 align="center">Cam Hopper</h1>
<p align="center">CAM for Rhino 8: plan milling toolpaths in a Rhino panel or in Grasshopper, simulate them, and write the machine file.</p>

<p align="center">
  <a href="https://github.com/pitsieben/cam-hopper-releases/releases/latest"><b>Download for Windows</b></a> ·
  <a href="https://pitsieben.github.io/cam-hopper-releases/tutorial.html"><b>Rhino tutorial</b></a> ·
  <a href="https://pitsieben.github.io/cam-hopper-releases/grasshopper.html"><b>Grasshopper tutorial</b></a> ·
  <a href="https://pitsieben.github.io/cam-hopper-releases/"><b>All versions</b></a>
</p>

![Simulation of a finished board: a pocket, four holes and the outline are cut](img/board-sim-end.jpg)

> **Cam Hopper is a research prototype**, developed in free time by Pit Siebenaler, with contributions from Leonard Boeker, and built with help from Claude (Anthropic). It is tested on machines at IAAC. Free to use, also for real work, but you may not copy, redistribute, sell, host, modify or fork it without written permission. See the [licence](https://github.com/pitsieben/cam-hopper-releases/blob/main/LICENSE). Please check every toolpath before cutting. Simulate the job and look at the file in your machine's own software.

## What it does

- **2.5D:** pocketing, profiling with holding tabs, drilling and engraving, straight from curves
- **3D:** horizontal roughing, then parallel, spiral, radial or waterline finishing
- **Simulation:** plays the cut with the remaining material, machine time and a collision check
- **Machine files:** G-code, CNC-STEP and ShopBot
- **Grasshopper:** the same planning as components, plus operations for 6-axis robots

## Install

You need Rhino 8 on Windows.

1. Close Rhino. Download `CamHopper-Setup-….exe` from the [latest release](https://github.com/pitsieben/cam-hopper-releases/releases/latest) and run it. Windows may warn because the file is not code-signed: **More info**, then **Run anyway**.
2. First install only: start Rhino, run `PlugInManager`, click **Install...** and choose `%APPDATA%\Grasshopper\Libraries\CamGh\CamHopper.rhp`.
3. Run `CamHopperPanel`. In Grasshopper, look for the **CamGh** tab.

Rhino offers new versions by itself. To go back to an older one, install it over the current version. To remove Cam Hopper, close Rhino and uninstall it in the Windows settings.

## First steps

- [**In Rhino**](https://pitsieben.github.io/cam-hopper-releases/tutorial.html): from a ready-made start file to a machine file, first a flat board with a pocket, holes and an outline, then a 3D dish
- [**In Grasshopper**](https://pitsieben.github.io/cam-hopper-releases/grasshopper.html): the same jobs from components, plus the 6-axis robot operations

## Report a problem

**[Report a bug or suggest an idea](https://github.com/pitsieben/cam-hopper-releases/issues/new/choose)** (needs a free GitHub account).

From version 0.3.8, Cam Hopper fills in the versions and last errors for you:

- **Rhino:** click **Report a problem** at the top of the panel, or run the command `CamHopperReport`
- **Grasshopper:** right-click a component and choose **Report a problem…**

Nothing is sent until you submit the form. Reports are public, so leave out anything private.

## About

A research project by Pit Siebenaler, built with help from Claude (Anthropic). This repository holds the installers, release notes and website; the source code is not public.
