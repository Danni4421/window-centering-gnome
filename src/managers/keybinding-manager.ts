/**
 * KeybindingManager - Handles keybinding registration and cleanup
 */

import Meta from "gi://Meta";
import Shell from "gi://Shell";
import * as Main from "resource:///org/gnome/shell/ui/main.js";

import type { ExtensionSettings } from "../types/index.js";

export type KeybindingCallback = () => void;

export class KeybindingManager {
  private settings: ExtensionSettings;
  private keybindings: Set<string>;

  constructor(settings: ExtensionSettings) {
    this.settings = settings;
    this.keybindings = new Set();
  }

  addKeybinding(name: string, callback: KeybindingCallback): void {
    if (!this.keybindings.has(name)) {
      Main.wm.addKeybinding(
        name,
        this.settings,
        Meta.KeyBindingFlags.NONE,
        Shell.ActionMode.NORMAL,
        callback
      );
      this.keybindings.add(name);
    }
  }

  removeKeybinding(name: string): void {
    if (this.keybindings.has(name)) {
      Main.wm.removeKeybinding(name);
      this.keybindings.delete(name);
    }
  }

  removeAllKeybindings(): void {
    this.keybindings.forEach((name) => {
      Main.wm.removeKeybinding(name);
    });
    this.keybindings.clear();
  }
}
