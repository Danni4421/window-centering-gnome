declare module "gi://Adw" {
  import Adw from "@girs/adw-1";
  export = Adw;
  export default Adw;
}

declare module "gi://Gtk" {
  import Gtk from "@girs/gtk-4.0";
  export = Gtk;
  export default Gtk;
}

declare module "gi://Gio" {
  import Gio from "@girs/gio-2.0";
  export = Gio;
  export default Gio;
}

declare module "gi://Meta" {
  import Meta from "@girs/meta-15";
  export = Meta;
  export default Meta;
}

declare module "gi://Shell" {
  import Shell from "@girs/shell-15";
  export = Shell;
  export default Shell;
}

declare module "gi://GLib" {
  import GLib from "@girs/glib-2.0";
  export = GLib;
  export default GLib;
}

declare module "gi://GObject" {
  import GObject from "@girs/gobject-2.0";
  export = GObject;
  export default GObject;
}

declare module "resource:///org/gnome/shell/extensions/extension.js" {
  import type Gio from "@girs/gio-2.0";

  export class Extension {
    readonly uuid: string;
    readonly path: string;
    readonly dir: Gio.File;

    getSettings(schema?: string): Gio.Settings;
    openPreferences(): void;
  }
}

declare module "resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js" {
  import type Gio from "@girs/gio-2.0";
  import type Adw from "@girs/adw-1";

  export class ExtensionPreferences {
    readonly uuid: string;
    readonly path: string;
    readonly dir: Gio.File;

    getSettings(schema?: string): Gio.Settings;
    fillPreferencesWindow(window: Adw.PreferencesWindow): void;
  }

  export function gettext(str: string): string;
}

declare module "resource:///org/gnome/shell/ui/main.js" {
  import type Meta from "@girs/meta-15";
  import type Shell from "@girs/shell-15";

  interface Panel {
    height: number;
  }

  interface LayoutManager {
    monitors: Meta.Monitor[];
    primaryMonitor: Meta.Monitor;
    primaryIndex: number;
  }

  interface WindowManager {
    addKeybinding(
      name: string,
      settings: import("@girs/gio-2.0").default.Settings,
      flags: Meta.KeyBindingFlags,
      mode: Shell.ActionMode,
      handler: () => void
    ): number;

    removeKeybinding(name: string): void;
  }

  export const panel: Panel;
  export const layoutManager: LayoutManager;
  export const wm: WindowManager;
}

declare const global: {
  display: {
    focus_window: import("@girs/meta-15").default.Window | null;
    get_current_monitor(): number;
  };
  workspace_manager: {
    get_active_workspace(): import("@girs/meta-15").default.Workspace;
  };
  stage: any;
};
