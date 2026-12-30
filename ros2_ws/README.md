# Robot code

Create each package inside `src/` as it is needed, for example:

```bash
cd ros2_ws/src
ros2 pkg create --build-type ament_python robot_mission
```

| Package | Contents |
|---|---|
| `robot_description` | Robot model (URDF/xacro) and meshes |
| `robot_bringup` | Launch and settings files |
| `robot_navigation` | Nav2, SLAM and terrain node |
| `robot_perception` | Litter detector and item tracker |
| `robot_manipulation` | Arm angles, grasps and bin |
| `robot_mission` | Mission manager |
| `practice_world` | Our own test arena |

Build and load the workspace:

```bash
cd ros2_ws
colcon build --symlink-install
source install/setup.bash
```
