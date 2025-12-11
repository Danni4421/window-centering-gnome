import Adw from "gi://Adw";
import Gtk from "gi://Gtk";
import Gio from "gi://Gio";
import {
  ExtensionPreferences,
  gettext as _,
} from "resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js";

interface SwitchConfig {
  title: string;
  description: string;
  settingKey: string;
}

interface NumericConfig {
  title: string;
  description: string;
  settingKey: string;
  range: {
    lower: number;
    upper: number;
  };
}

interface KeybindingConfig {
  title: string;
  description: string;
  settingKey: string;
}

export default class WindowCenteringExtensionPreferences extends ExtensionPreferences {
  fillPreferencesWindow(window: Adw.PreferencesWindow): void {
    const settings = this.getSettings();

    const page = new Adw.PreferencesPage();
    window.add(page);

    const mainGroup = new Adw.PreferencesGroup();
    page.add(mainGroup);

    this._addSwitch(mainGroup, settings, {
      title: _("Change Position"),
      description: _(
        "When using the specified key combination, the window will be centered on the screen."
      ),
      settingKey: "change-position",
    });

    this._addSwitch(mainGroup, settings, {
      title: _("Change Size"),
      description: _(
        "When using the specified key combination, the size of the window will be adjusted."
      ),
      settingKey: "change-size",
    });

    this._addSwitch(mainGroup, settings, {
      title: _("Allow Forced Resize"),
      description: _(
        "Allows forced resizing of the window, even if it is in a maximized state."
      ),
      settingKey: "allow-forced-resize",
    });

    this._addNumericInput(mainGroup, settings, {
      title: _("Percentage Width"),
      description: _(
        "Defines the portion of the total screen width that the window will occupy."
      ),
      settingKey: "frame-width",
      range: { lower: 1, upper: 100 },
    });

    this._addNumericInput(mainGroup, settings, {
      title: _("Percentage Height"),
      description: _(
        "Defines the portion of the total screen height that the window will occupy."
      ),
      settingKey: "frame-height",
      range: { lower: 1, upper: 100 },
    });

    this._addNumericInput(mainGroup, settings, {
      title: _("Vertical Offset"),
      description: _(
        "Adjust the vertical position of the centered window (positive values move it down, negative up)."
      ),
      settingKey: "vertical-offset",
      range: { lower: -200, upper: 200 },
    });

    this._addNumericInput(mainGroup, settings, {
      title: _("Horizontal Offset"),
      description: _(
        "Adjust the horizontal position of the centered window (positive values move it right, negative left)."
      ),
      settingKey: "horizontal-offset",
      range: { lower: -200, upper: 200 },
    });

    this._addKeybindingEntry(mainGroup, settings, {
      title: _("Shortcut"),
      description: _(
        "Specify the key combination to perform the above actions."
      ),
      settingKey: "centering-keybinding",
    });
  }

  private _addSwitch(
    group: Adw.PreferencesGroup,
    settings: Gio.Settings,
    config: SwitchConfig
  ): void {
    const row = new Adw.ActionRow({
      title: config.title,
      subtitle: config.description,
    });

    const switchWidget = new Gtk.Switch({
      active: settings.get_boolean(config.settingKey),
      valign: Gtk.Align.CENTER,
    });

    switchWidget.connect("notify::active", (widget: Gtk.Switch) => {
      settings.set_boolean(config.settingKey, widget.active);
    });

    row.add_suffix(switchWidget);
    row.activatable_widget = switchWidget;
    group.add(row);
  }

  private _addNumericInput(
    group: Adw.PreferencesGroup,
    settings: Gio.Settings,
    config: NumericConfig
  ): void {
    const row = new Adw.ActionRow({
      title: config.title,
      subtitle: config.description,
    });

    const spinButton = new Gtk.SpinButton({
      adjustment: new Gtk.Adjustment({
        lower: config.range.lower,
        upper: config.range.upper,
        step_increment: 1,
        value: settings.get_int(config.settingKey),
      }),
      numeric: true,
      valign: Gtk.Align.CENTER,
      width_chars: 4,
    });

    spinButton.connect("value-changed", (widget: Gtk.SpinButton) => {
      settings.set_int(config.settingKey, widget.get_value());
    });

    row.add_suffix(spinButton);
    group.add(row);
  }

  private _addKeybindingEntry(
    group: Adw.PreferencesGroup,
    settings: Gio.Settings,
    config: KeybindingConfig
  ): void {
    const row = new Adw.ActionRow({
      title: config.title,
      subtitle: config.description,
    });

    const storedKeybinding = settings.get_strv(config.settingKey)[0] || "";
    const displayKeybinding = this._formatToDisplayFormat(storedKeybinding);

    const keybindingEntry = new Gtk.Entry({
      text: displayKeybinding,
      valign: Gtk.Align.CENTER,
    });

    keybindingEntry.connect("changed", (entry: Gtk.Entry) => {
      const text = entry.get_text();
      if (this._isValidKeybinding(text)) {
        const formattedKeys = this._formatToStoredFormat(text);
        settings.set_strv(config.settingKey, [formattedKeys]);
      }
    });

    row.add_suffix(keybindingEntry);
    group.add(row);
  }

  private _formatToStoredFormat(text: string): string {
    return text
      .split("+")
      .map((key) => key.trim())
      .map((key) => (key.length === 1 ? key : `<${key}>`))
      .join("");
  }

  private _formatToDisplayFormat(text: string): string {
    return text
      .replace(/<([^>]+)>/g, "$1")
      .replace(/([A-Za-z])([A-Z])/g, "$1+$2");
  }

  private _isValidKeybinding(text: string): boolean {
    const keys = text.split("+").map((key) => key.trim());
    const modifierKeys = keys.slice(0, -1);
    const lastKey = keys[keys.length - 1];
    return modifierKeys.length === 2 && /^[A-Za-z]$/.test(lastKey);
  }
}
