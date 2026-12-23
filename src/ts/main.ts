import { initFloatingIcons } from "./landing-float";
import { initGrowingIconsV1 } from "./landing-grow-v1";
import { initGrowingIcons } from "./landing-grow";

initFloatingIcons('#sky', '/trojan-world-site/');
initGrowingIconsV1('#sky-grow-v1', '/trojan-world-site/');
initGrowingIcons('#sky-grow', '/trojan-world-site/');
initThemeToggle('data-theme-toggle', 'data-theme');
initNavToggle('.nav-toggle');
initColorPanel();


const THEME_KEYS = ['system', 'light', 'dark'] as const; // Appearance themes for demo
type ThemePref = typeof THEME_KEYS[number];

function initNavToggle(selector: string) {
    const navToggle = document.querySelector<HTMLButtonElement>(selector);
    const siteNav = document.getElementById("primary-nav");

    if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
        const isOpen = siteNav.classList.toggle("is-open");
        const leftPos = isOpen ? 'calc(100% - 289px)' : '100%';
        siteNav.setAttribute('style', `left: ${leftPos}`);
        navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    }
}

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
        applyTheme(current == "dark" ? "light" : "dark");
    });
}

function initColorPanel() {
    const interests: NodeListOf<HTMLElement> = document.querySelectorAll('[data-interest-index]');
    const interestsLength = interests.length / 2;

    const colorPanel = document.querySelector('.color-panel');
    console.log('colorPanel: ', colorPanel);
    if (!colorPanel) return;

    for (let i = 0; i < interestsLength; i++) {
        const btn = document.createElement('button');
        btn.className = 'site-nav-item';
        btn.id = `hue${i}`;
        // btn.innerHTML = 
        colorPanel.appendChild(btn);
        const filtered = [...interests].filter(interest => interest.dataset.interestIndex === String(i));
        var interestText: string;
        const floater = filtered.forEach(f => {
            if (btn.innerHTML.length > 0) {return; } else{
                btn.innerHTML = f.dataset.interestName ?? '';
            }
            console.log('btn.innerHTML: ', btn.innerHTML);
        });
    }
}

function changeInterestColor(index: number, hue: number) {
    const interests: NodeListOf<HTMLElement> = document.querySelectorAll('[data-interest-index]');
    const interestsLength = interests.length / 2;
    const colorPanel = document.querySelector('.color-panel');

    // for (let i = 0; i < interestsLength; i++) {
    //     const filtered = [...interests].filter(interest => interest.dataset.interestIndex === String(index));
    // }

    // filtered.forEach(interest =>
    //     interest.style.setProperty('--hue', String(hue))
    // )
}
