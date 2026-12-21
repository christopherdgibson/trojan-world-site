import { initFloatingIcons } from "./landing-float";
import { initGrowingIconsV1 } from "./landing-grow-v1";
import { initGrowingIcons } from "./landing-grow";

initFloatingIcons('#sky');
initGrowingIconsV1('#sky-grow-v1');
initGrowingIcons('#sky-grow');
initThemeToggle('data-theme-toggle', 'data-theme');


const THEME_KEYS = ['system', 'light', 'dark'] as const; // Appearance themes for demo
type ThemePref = typeof THEME_KEYS[number];

function initThemeToggle(toggleAttr: string, themeAttr: string) {
    const root = document.documentElement;
    const themeToggle = document.querySelector<HTMLElement>(`[${toggleAttr}]`)

    const applyTheme = (theme: ThemePref): void => {
        try {
            localStorage.setItem("theme", theme);
        } catch { }
        if (themeToggle) {
            themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
            root.dataset.theme = theme;
        }
    }

    const initialTheme = root.getAttribute(themeAttr) === "dark" ? "dark" : "light";
    applyTheme(initialTheme);

    themeToggle?. addEventListener('click', (e) => {
        const current = root.getAttribute(themeAttr) === "dark" ? "dark" : "light";
        applyTheme(current == "dark" ? "light" : "dark")
    })
}
