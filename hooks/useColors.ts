import { radius, themes } from "@/constants/themes";
import { useTheme } from "@/contexts/ThemeContext";

/**
 * Returns the design tokens for the currently selected theme.
 *
 * The active theme is controlled by the in-app theme picker (Settings)
 * and persisted via AsyncStorage through ThemeContext. The returned
 * object contains all color tokens for the active palette plus
 * scheme-independent values like `radius`.
 */
export function useColors() {
  const { themeId } = useTheme();
  return { ...themes[themeId].palette, radius };
}
