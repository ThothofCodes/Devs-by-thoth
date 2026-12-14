"use client";

import { useCallback, useState } from "react";
import { useTheme } from "@/components/theme-provider";
import {
  type ThemeColors,
  type ThemeName,
  DEFAULT_COLORS,
  getStoredColors,
  storeColors,
  clearColors,
  COLOR_CHANGE_EVENT,
} from "@/lib/custom-colors";

const PRESETS: { name: string; colors: ThemeColors }[] = [
  {
    name: "Deep Steel Blue",
    colors: {
      background: "#d0d8e8",
      foreground: "#0f1624",
      raised: "#c2ccde",
      dimText: "#4a5570",
    },
  },
  {
    name: "Pale Sky Blue",
    colors: {
      background: "#f2f5fa",
      foreground: "#1e2a40",
      raised: "#e6eaf2",
      dimText: "#6b7690",
    },
  },
  {
    name: "Midnight Blue",
    colors: {
      background: "#1a2030",
      foreground: "#e8ecf4",
      raised: "#242c40",
      dimText: "#8a93a8",
    },
  },
  {
    name: "Warm Gold Tint",
    colors: {
      background: "#f5f0e6",
      foreground: "#1a2030",
      raised: "#ebe4d6",
      dimText: "#6b6050",
    },
  },
];

function loadColors(theme: ThemeName): ThemeColors {
  return getStoredColors(theme) ?? DEFAULT_COLORS[theme];
}

export function ColorPicker() {
  const { theme } = useTheme();
  const [target, setTarget] = useState<ThemeName>(theme);

  return (
    <div className="space-y-6">
      {/* Light / Dark target */}
      <div className="inline-flex rounded-lg border border-papyrus-dim/20 p-1">
        {(["light", "dark"] as ThemeName[]).map((mode) => (
          <button
            key={mode}
            onClick={() => setTarget(mode)}
            className={`rounded-md px-4 py-1.5 text-xs font-medium capitalize transition-colors ${
              target === mode
                ? "bg-gold text-obsidian"
                : "text-papyrus-dim hover:text-papyrus"
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      {/* Remount per target so state loads from that palette */}
      <ColorEditor key={target} target={target} />
    </div>
  );
}

function ColorEditor({ target }: { target: ThemeName }) {
  const { theme: activeTheme } = useTheme();
  const [colors, setColors] = useState<ThemeColors>(() => loadColors(target));
  const [activePreset, setActivePreset] = useState<string | null>(() => {
    const stored = getStoredColors(target);
    if (!stored) return "Default";
    const match = PRESETS.find(
      (p) =>
        p.colors.background === stored.background &&
        p.colors.foreground === stored.foreground,
    );
    return match?.name ?? null;
  });

  // Stores the palette and asks the provider to re-apply the active theme.
  const commit = useCallback(
    (next: ThemeColors, preset: string | null) => {
      setColors(next);
      setActivePreset(preset);
      storeColors(target, next);
      window.dispatchEvent(new Event(COLOR_CHANGE_EVENT));
    },
    [target],
  );

  const updateColor = useCallback(
    (key: keyof ThemeColors, value: string) => {
      commit({ ...colors, [key]: value }, null);
    },
    [colors, commit],
  );

  const applyPreset = useCallback(
    (name: string, preset: ThemeColors) => commit(preset, name),
    [commit],
  );

  const reset = useCallback(() => {
    clearColors(target);
    setColors(DEFAULT_COLORS[target]);
    setActivePreset("Default");
    window.dispatchEvent(new Event(COLOR_CHANGE_EVENT));
  }, [target]);

  const isActive = target === activeTheme;

  return (
    <div className="space-y-6">
      {!isActive && (
        <p className="rounded-md border border-gold/30 bg-gold/5 px-3 py-2 text-xs text-papyrus-dim">
          You are editing the {target} palette. Switch the site theme to{" "}
          {target} to see it live.
        </p>
      )}

      {/* Preset palettes */}
      <div>
        <h3 className="font-display text-sm font-bold text-papyrus">
          Preset Palettes
        </h3>
        <p className="mt-1 text-xs text-papyrus-dim">
          Apply a preset to the {target} palette
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <PresetButton
            name="Matte Blue & Gold (Default)"
            colors={DEFAULT_COLORS[target]}
            selected={activePreset === "Default"}
            onSelect={() => reset()}
          />
          {PRESETS.map((preset) => (
            <PresetButton
              key={preset.name}
              name={preset.name}
              colors={preset.colors}
              selected={activePreset === preset.name}
              onSelect={() => applyPreset(preset.name, preset.colors)}
            />
          ))}
        </div>
      </div>

      {/* Custom colors */}
      <div className="rounded-lg border border-papyrus-dim/20 p-4">
        <h3 className="font-display text-sm font-bold text-papyrus">
          Custom Colors
        </h3>
        <p className="mt-1 text-xs text-papyrus-dim">
          Fine-tune individual colors for the {target} palette
        </p>
        <div className="mt-4 space-y-4">
          <ColorRow
            label="Background"
            value={colors.background}
            onChange={(v) => updateColor("background", v)}
          />
          <ColorRow
            label="Text Color"
            value={colors.foreground}
            onChange={(v) => updateColor("foreground", v)}
          />
          <ColorRow
            label="Cards & Panels"
            value={colors.raised}
            onChange={(v) => updateColor("raised", v)}
          />
          <ColorRow
            label="Secondary Text"
            value={colors.dimText}
            onChange={(v) => updateColor("dimText", v)}
          />
        </div>

        {/* Preview */}
        <div className="mt-6 rounded-lg border border-papyrus-dim/20 p-4">
          <p className="mb-2 text-xs text-papyrus-dim">Preview</p>
          <div
            className="rounded-md p-4"
            style={{
              backgroundColor: colors.background,
              color: colors.foreground,
            }}
          >
            <p className="font-display font-bold">Sample Heading</p>
            <p className="mt-1 text-sm">
              This is how your content will look with these colors.
            </p>
            <div
              className="mt-2 rounded p-2"
              style={{ backgroundColor: colors.raised }}
            >
              <p className="text-xs" style={{ color: colors.dimText }}>
                Card with secondary text
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={reset}
          className="mt-4 text-xs text-papyrus-dim transition-colors hover:text-gold-bright"
        >
          Reset to default
        </button>
      </div>
    </div>
  );
}

function PresetButton({
  name,
  colors,
  selected,
  onSelect,
}: {
  name: string;
  colors: ThemeColors;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={`group relative rounded-lg border-2 p-2 text-left transition-all ${
        selected
          ? "border-gold-bright ring-2 ring-gold-bright/30"
          : "border-papyrus-dim/20 hover:border-papyrus-dim/40"
      }`}
    >
      <div className="flex h-8 gap-1 overflow-hidden rounded-md">
        <div
          className="flex-1"
          style={{ backgroundColor: colors.background }}
        />
        <div
          className="flex-1"
          style={{ backgroundColor: colors.foreground }}
        />
        <div className="flex-1" style={{ backgroundColor: colors.raised }} />
      </div>
      <p className="mt-2 truncate text-xs font-medium text-papyrus">{name}</p>
    </button>
  );
}

function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <label className="relative cursor-pointer">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
        <div
          className="h-10 w-10 rounded-md border-2 border-papyrus-dim/20 shadow-inner transition-transform hover:scale-105"
          style={{ backgroundColor: value }}
        />
      </label>
      <div className="flex-1">
        <p className="text-sm font-medium text-papyrus">{label}</p>
        <p className="text-xs text-papyrus-dim">{value}</p>
      </div>
    </div>
  );
}
