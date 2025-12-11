// src/extension.ts
import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";

// src/managers/frame-manager.ts
import Meta from "gi://Meta";
import * as Main from "resource:///org/gnome/shell/ui/main.js";

// src/utils/calculations.ts
function calculateCenterPosition(frame, screen) {
  return {
    centerX: screen.x + (screen.width - frame.width >> 1),
    centerY: screen.y + (screen.height - frame.height >> 1)
  };
}
function calculateTargetSize(screen, widthPercent, heightPercent) {
  return {
    width: Math.round(screen.width * (widthPercent * 0.01)),
    height: Math.round(screen.height * (heightPercent * 0.01))
  };
}

// src/managers/frame-manager.ts
var FrameManager = class {
  settings;
  constructor(settings) {
    this.settings = settings;
  }
  adjustFrame() {
    const window = global.display.focus_window;
    if (!window) return;
    const { x, y, width, height } = window.get_frame_rect();
    const screen = this._getScreenSize(window);
    const targetSize = this._getTargetSize(screen);
    const centerPos = calculateCenterPosition(targetSize, screen);
    const forceResize = this.settings.get_boolean("allow-forced-resize");
    if (forceResize && (window.maximized_horizontally || window.maximized_vertically)) {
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
  _getScreenSize(window) {
    const monitorIndex = window.get_monitor();
    const monitor = Main.layoutManager.monitors[monitorIndex];
    return {
      width: monitor.width,
      height: monitor.height,
      x: monitor.x,
      y: monitor.y
    };
  }
  _getTargetSize(screen) {
    const widthPercent = this.settings.get_int("frame-width");
    const heightPercent = this.settings.get_int("frame-height");
    return calculateTargetSize(screen, widthPercent, heightPercent);
  }
};

// src/managers/keybinding-manager.ts
import Meta2 from "gi://Meta";
import Shell from "gi://Shell";
import * as Main2 from "resource:///org/gnome/shell/ui/main.js";
var KeybindingManager = class {
  settings;
  keybindings;
  constructor(settings) {
    this.settings = settings;
    this.keybindings = /* @__PURE__ */ new Set();
  }
  addKeybinding(name, callback) {
    if (!this.keybindings.has(name)) {
      Main2.wm.addKeybinding(
        name,
        this.settings,
        Meta2.KeyBindingFlags.NONE,
        Shell.ActionMode.NORMAL,
        callback
      );
      this.keybindings.add(name);
    }
  }
  removeKeybinding(name) {
    if (this.keybindings.has(name)) {
      Main2.wm.removeKeybinding(name);
      this.keybindings.delete(name);
    }
  }
  removeAllKeybindings() {
    this.keybindings.forEach((name) => {
      Main2.wm.removeKeybinding(name);
    });
    this.keybindings.clear();
  }
};

// src/extension.ts
var WindowCenteringExtension = class extends Extension {
  _settings = null;
  _frameManager = null;
  _keybindingManager = null;
  enable() {
    this._settings = this.getSettings();
    this._frameManager = new FrameManager(this._settings);
    this._keybindingManager = new KeybindingManager(this._settings);
    this._keybindingManager.addKeybinding(
      "centering-keybinding",
      this._frameManager.adjustFrame.bind(this._frameManager)
    );
  }
  disable() {
    this._keybindingManager?.removeAllKeybindings();
    this._settings = null;
    this._frameManager = null;
    this._keybindingManager = null;
  }
};
export {
  WindowCenteringExtension as default
};
