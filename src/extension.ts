import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";

import { FrameManager, KeybindingManager } from "./managers/index.js";
import type { ExtensionSettings } from "./types/index.js";

export default class WindowCenteringExtension extends Extension {
  private _settings: ExtensionSettings | null = null;
  private _frameManager: FrameManager | null = null;
  private _keybindingManager: KeybindingManager | null = null;

  enable(): void {
    this._settings = this.getSettings() as ExtensionSettings;

    this._frameManager = new FrameManager(this._settings);
    this._keybindingManager = new KeybindingManager(this._settings);

    this._keybindingManager.addKeybinding(
      "centering-keybinding",
      this._frameManager.adjustFrame.bind(this._frameManager)
    );
  }

  disable(): void {
    this._keybindingManager?.removeAllKeybindings();

    this._settings = null;
    this._frameManager = null;
    this._keybindingManager = null;
  }
}
