import Meta from "gi://Meta";
import * as Main from "resource:///org/gnome/shell/ui/main.js";

import type {
  ScreenSize,
  TargetSize,
  ExtensionSettings,
} from "../types/index.js";
import {
  calculateCenterPosition,
  calculateTargetSize,
} from "../utils/index.js";

export class FrameManager {
  private settings: ExtensionSettings;

  constructor(settings: ExtensionSettings) {
    this.settings = settings;
  }

  adjustFrame(): void {
    const window = global.display.focus_window;
    if (!window) return;

    const { x, y, width, height } = window.get_frame_rect();
    const screen = this._getScreenSize(window);
    const targetSize = this._getTargetSize(screen);
    const centerPos = calculateCenterPosition(targetSize, screen);

    const forceResize = this.settings.get_boolean("allow-forced-resize");
    if (
      forceResize &&
      (window.maximized_horizontally || window.maximized_vertically)
    ) {
      window.unmaximize(Meta.MaximizeFlags.BOTH);
    }

    const shouldMove = this.settings.get_boolean("change-position");
    const shouldResize = this.settings.get_boolean("change-size");
    const panelHeight = Main.panel.height >> 1;
    const verticalOffset = this.settings.get_int("vertical-offset");
    const horizontalOffset = this.settings.get_int("horizontal-offset");

    if (shouldMove && !shouldResize) {
      window.move_resize_frame(
        true,
        centerPos.centerX + horizontalOffset,
        centerPos.centerY + panelHeight + verticalOffset,
        width,
        height
      );
    } else if (!shouldMove && shouldResize) {
      window.move_resize_frame(
        true,
        x + horizontalOffset,
        y + verticalOffset,
        targetSize.width,
        targetSize.height
      );
    } else if (shouldMove && shouldResize) {
      window.move_resize_frame(
        true,
        centerPos.centerX + horizontalOffset,
        centerPos.centerY + panelHeight + verticalOffset,
        targetSize.width,
        targetSize.height
      );
    }
  }

  private _getScreenSize(window: Meta.Window): ScreenSize {
    const monitorIndex = window.get_monitor();
    const monitor = Main.layoutManager.monitors[monitorIndex];
    return {
      width: monitor.width,
      height: monitor.height,
      x: monitor.x,
      y: monitor.y,
    };
  }

  private _getTargetSize(screen: ScreenSize): TargetSize {
    const widthPercent = this.settings.get_int("frame-width");
    const heightPercent = this.settings.get_int("frame-height");
    return calculateTargetSize(screen, widthPercent, heightPercent);
  }
}
