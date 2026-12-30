# Litter robot

An autonomous robot that finds litter, picks it up, drops it in its own bin, empties the bin and docks.

**Animation:** https://impulsetechy.github.io/litter-robot-animation/

| Folder | What goes in it |
|---|---|
| `ros2_ws/` | All robot code (ROS 2 Jazzy, Gazebo Harmonic, Ubuntu 24.04) |
| `cad/` | Robot design files and exported images |
| `electronics/` | KiCad schematics and wiring diagrams |
| `docs/` | Calculations, test results and submissions |
| `animation/` | Source of the website animation |

## How we work

1. Get the latest code: `git switch main && git pull`
2. Start a branch for your task: `git switch -c your-name/task`
3. Commit small changes with a clear message, then push the branch.
4. Open a pull request. A teammate reviews it before it goes into `main`.

`main` must always build. Never commit passwords, ID cards or personal details.

## Website

The website is served from the `gh-pages` branch, not from `main`. Changes in `animation/` do not appear online until they are copied there.

## Credits

List every open-source package used here, with its licence.

- [three.js](https://threejs.org), MIT: animation
