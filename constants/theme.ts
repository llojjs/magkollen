/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

// App color palette (Swedish strings and gentle health-diary colors)
const ColorsPalette = {
  background: '#FBF9F4',
  primaryGreen: '#80A98A',
  lightGreen: '#E5EFE8',
  beige: '#E6D7CC',
  card: '#FFFFFF',
  text: '#1F2F35',
};

export const Colors = {
  light: {
    text: ColorsPalette.text,
    background: ColorsPalette.background,
    tint: ColorsPalette.primaryGreen,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: ColorsPalette.primaryGreen,
    card: ColorsPalette.card,
    lightGreen: ColorsPalette.lightGreen,
    beige: ColorsPalette.beige,
  },
  dark: {
    // Keep a simple dark fallback using the same green as accent
    text: '#ECEDEE',
    background: '#151718',
    tint: ColorsPalette.primaryGreen,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: ColorsPalette.primaryGreen,
    card: '#0F1415',
    lightGreen: '#0A1411',
    beige: '#1A1412',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
