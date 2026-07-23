"use client";

import { useState, useCallback } from "react";
import {
  type CustomColors,
  DEFAULT_LIGHT_COLORS,
  getStoredColors,
  storeColors,
  applyCustomColors,
  resetCustomColors,
} from "@/lib/custom-colors";

const PRESET_PALETTES: { name: string; colors: CustomColors }[] = [
  {
    name: "Sky Blue (Default)",
    colors: DEFAULT_LIGHT_COLORS,
  },
  {
    name: "Warm Parchment",
    colors: {
      background: "#f7f3ed",
      foreground: "#1a1510",
      raised: "#ede6d9",
      dimText: "#5c5244",
    },
  },
  {
    name: "Forest Green",
    colors: {
      background: "#E8F5E9",
      foreground: "#1B5E20",
      raised: "#C8E6C9",
      dimText: "#4CAF50",
    },
  },
  {
    name: "Sunset Orange",
    colors: {
      background: "#FFF3E0",
      foreground: "#E65100",
      raised: "#FFE0B2",
      dimText: "#FF9800",
    },
  },
  {
    name: "Lavender Dream",
    colors: {
      background: "#F3E5F5",
      foreground: "#4A148C",
      raised: "#E1BEE7",
      dimText: "#9C27B0",
    },
  },
  {
    name: "Ocean Teal",
    colors: {
      background: "#E0F2F1",
      foreground: "#004D40",
      raised: "#B2DFDB",
      dimText: "#009688",
    },
  },
  {
    name: "Rose Pink",
    colors: {
      background: "#FCE4EC",
      foreground: "#880E4F",
      raised: "#F8BBD0",
      dimText: "#E91E63",
    },
  },
  {
    name: "Pure White",
    colors: {
      background: "#FFFFFF",
      foreground: "#000000",
      raised: "#F5F5F5",
      dimText: "#666666",
    },
  },
];

export function ColorPicker() {
  // Initialize state lazily from localStorage (no useEffect needed)
  const [customColors, setCustomColors] = useState<CustomColors>(() => {
    const stored = getStoredColors();
    if (stored) applyCustomColors(stored);
    return stored ?? DEFAULT_LIGHT_COLORS;
  });
  const [activePreset, setActivePreset] = useState<string | null>(() => {
    const stored = getStoredColors();
    if (!stored) return "Sky Blue (Default)";
    const match = PRESET_PALETTES.find(
      (p) => p.colors.background === stored.background && p.colors.foreground === stored.foreground
    );
    return match?.name ?? null;
  });

  const handlePresetSelect = useCallback(
    (preset: { name: string; colors: CustomColors }) => {
      setCustomColors(preset.colors);
      setActivePreset(preset.name);
      storeColors(preset.colors);
      applyCustomColors(preset.colors);
    },
    []
  );

  const handleCustomColorChange = useCallback(
    (key: keyof CustomColors, value: string) => {
      const newColors = { ...customColors, [key]: value };
      setCustomColors(newColors);
      setActivePreset(null);
      storeColors(newColors);
      applyCustomColors(newColors);
    },
    [customColors]
  );

  const handleReset = useCallback(() => {
    resetCustomColors();
    setCustomColors(DEFAULT_LIGHT_COLORS);
    setActivePreset("Sky Blue (Default)");
  }, []);

  return (
    <div className="space-y-6">
      {/* Preset Palettes */}
      <div>
        <h3 className="font-display text-sm font-bold text-papyrus">
          Preset Palettes
        </h3>
        <p className="mt-1 text-xs text-papyrus-dim">
          Choose from pre-designed color schemes
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PRESET_PALETTES.map((preset) => (
            <button
              key={preset.name}
              onClick={() => handlePresetSelect(preset)}
              className={`group relative rounded-lg border-2 p-2 transition-all ${
                activePreset === preset.name
                  ? "border-gold-bright ring-2 ring-gold-bright/30"
                  : "border-papyrus-dim/20 hover:border-papyrus-dim/40"
              }`}
            >
              {/* Color preview */}
              <div className="flex h-8 gap-1 rounded-md overflow-hidden">
                <div
                  className="flex-1"
                  style={{ backgroundColor: preset.colors.background }}
                />
                <div
                  className="flex-1"
                  style={{ backgroundColor: preset.colors.foreground }}
                />
                <div
                  className="flex-1"
                  style={{ backgroundColor: preset.colors.raised }}
                />
              </div>
              <p className="mt-2 text-xs font-medium text-papyrus truncate">
                {preset.name}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Colors */}
      <div className="rounded-lg border border-papyrus-dim/20 p-4">
        <h3 className="font-display text-sm font-bold text-papyrus">
          Custom Colors
        </h3>
        <p className="mt-1 text-xs text-papyrus-dim">
          Fine-tune individual colors for your light mode
        </p>

        <div className="mt-4 space-y-4">
          {/* Background Color */}
          <div className="flex items-center gap-3">
            <label className="relative cursor-pointer">
              <input
                type="color"
                value={customColors.background}
                onChange={(e) =>
                  handleCustomColorChange("background", e.target.value)
                }
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div
                className="h-10 w-10 rounded-md border-2 border-papyrus-dim/20 shadow-inner transition-transform hover:scale-105"
                style={{ backgroundColor: customColors.background }}
              />
            </label>
            <div className="flex-1">
              <p className="text-sm font-medium text-papyrus">Background</p>
              <p className="text-xs text-papyrus-dim">{customColors.background}</p>
            </div>
          </div>

          {/* Text Color */}
          <div className="flex items-center gap-3">
            <label className="relative cursor-pointer">
              <input
                type="color"
                value={customColors.foreground}
                onChange={(e) =>
                  handleCustomColorChange("foreground", e.target.value)
                }
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div
                className="h-10 w-10 rounded-md border-2 border-papyrus-dim/20 shadow-inner transition-transform hover:scale-105"
                style={{ backgroundColor: customColors.foreground }}
              />
            </label>
            <div className="flex-1">
              <p className="text-sm font-medium text-papyrus">Text Color</p>
              <p className="text-xs text-papyrus-dim">{customColors.foreground}</p>
            </div>
          </div>

          {/* Raised Elements Color */}
          <div className="flex items-center gap-3">
            <label className="relative cursor-pointer">
              <input
                type="color"
                value={customColors.raised}
                onChange={(e) =>
                  handleCustomColorChange("raised", e.target.value)
                }
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div
                className="h-10 w-10 rounded-md border-2 border-papyrus-dim/20 shadow-inner transition-transform hover:scale-105"
                style={{ backgroundColor: customColors.raised }}
              />
            </label>
            <div className="flex-1">
              <p className="text-sm font-medium text-papyrus">Cards & Panels</p>
              <p className="text-xs text-papyrus-dim">{customColors.raised}</p>
            </div>
          </div>

          {/* Dim Text Color */}
          <div className="flex items-center gap-3">
            <label className="relative cursor-pointer">
              <input
                type="color"
                value={customColors.dimText}
                onChange={(e) =>
                  handleCustomColorChange("dimText", e.target.value)
                }
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div
                className="h-10 w-10 rounded-md border-2 border-papyrus-dim/20 shadow-inner transition-transform hover:scale-105"
                style={{ backgroundColor: customColors.dimText }}
              />
            </label>
            <div className="flex-1">
              <p className="text-sm font-medium text-papyrus">Secondary Text</p>
              <p className="text-xs text-papyrus-dim">{customColors.dimText}</p>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="mt-6 rounded-lg p-4 border border-papyrus-dim/20">
          <p className="text-xs text-papyrus-dim mb-2">Preview</p>
          <div
            className="rounded-md p-4"
            style={{
              backgroundColor: customColors.background,
              color: customColors.foreground,
            }}
          >
            <p className="font-display font-bold">Sample Heading</p>
            <p className="mt-1 text-sm">
              This is how your content will look with these colors.
            </p>
            <div
              className="mt-2 rounded p-2"
              style={{ backgroundColor: customColors.raised }}
            >
              <p className="text-xs" style={{ color: customColors.dimText }}>
                Card with secondary text
              </p>
            </div>
          </div>
        </div>

        {/* Reset Button */}
        <button
          onClick={handleReset}
          className="mt-4 text-xs text-papyrus-dim hover:text-gold-bright transition-colors"
        >
          Reset to default
        </button>
      </div>
    </div>
  );
}
