import type { ScreenSize, TargetSize, CenterPosition } from "../types/index.js";

export function calculateCenterPosition(
  frame: TargetSize,
  screen: ScreenSize
): CenterPosition {
  return {
    centerX: screen.x + ((screen.width - frame.width) >> 1),
    centerY: screen.y + ((screen.height - frame.height) >> 1),
  };
}

export function calculateTargetSize(
  screen: ScreenSize,
  widthPercent: number,
  heightPercent: number
): TargetSize {
  return {
    width: Math.round(screen.width * (widthPercent * 0.01)),
    height: Math.round(screen.height * (heightPercent * 0.01)),
  };
}
