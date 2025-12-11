import type Gio from "@girs/gio-2.0";

export type SettingKey =
  | "frame-width"
  | "frame-height"
  | "allow-forced-resize"
  | "change-position"
  | "change-size"
  | "vertical-offset"
  | "centering-keybinding";

export type BooleanSettingKey =
  | "allow-forced-resize"
  | "change-position"
  | "change-size";

export type IntSettingKey =
  | "frame-width"
  | "frame-height"
  | "vertical-offset"
  | "horizontal-offset";

export type StringArraySettingKey = "centering-keybinding";

export interface ExtensionSettings extends Gio.Settings {
  get_boolean(key: BooleanSettingKey): boolean;
  get_int(key: IntSettingKey): number;
  get_strv(key: StringArraySettingKey): string[];
  set_boolean(key: BooleanSettingKey, value: boolean): boolean;
  set_int(key: IntSettingKey, value: number): boolean;
  set_strv(key: StringArraySettingKey, value: string[]): boolean;
}
