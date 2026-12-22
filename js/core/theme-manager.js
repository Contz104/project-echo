/**
 * PROJECT ECHO — Division Theme Manager
 * Applies division-specific visual identity via data-theme on <html>
 * and syncs mobile browser chrome theme-color for Android devices.
 */

const VALID_THEMES = new Set([
  'echo-core',
  'animus',
  'brotherhood',
  'eagle-vision',
  'initiates',
  'abstergo'
]);

const THEME_COLORS = Object.freeze({
  'echo-core': '#0d0f12',
  'animus': '#ffffff',
  'brotherhood': '#09090b',
  'eagle-vision': '#121518',
  'initiates': '#efe5d1',
  'abstergo': '#ffffff'
});

let currentTheme = 'echo-core';

export function applyTheme(themeName = 'echo-core') {
  const safeTheme = VALID_THEMES.has(themeName) ? themeName : 'echo-core';
  currentTheme = safeTheme;

  document.documentElement.setAttribute('data-theme', safeTheme);

  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor && THEME_COLORS[safeTheme]) {
    metaThemeColor.setAttribute('content', THEME_COLORS[safeTheme]);
  }

  return safeTheme;
}

export function getActiveTheme() {
  return currentTheme;
}
