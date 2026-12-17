export const THEME_STORAGE_KEY = "pritam_portfolio_theme";
export const PREFS_STORAGE_KEY = "pritam_portfolio_prefs_v1";

// Runs in <head> before the first paint, so a saved dark theme or text size is
// there from the start instead of appearing after the page has loaded. It mirrors
// the attribute rules of applyPreferencesToDOM in PortfolioProviders.
export const THEME_BOOTSTRAP_SCRIPT = `(function(){try{var r=document.documentElement,s=window.localStorage,p=null;try{p=JSON.parse(s.getItem(${JSON.stringify(PREFS_STORAGE_KEY)})||"null")}catch(e){}if(!p||typeof p!=="object")p=null;var dark=p&&p.baseTheme?p.baseTheme==="charcoal":s.getItem(${JSON.stringify(THEME_STORAGE_KEY)})==="charcoal";if(dark)r.setAttribute("data-theme","charcoal");if(p){if(p.highContrast)r.setAttribute("data-contrast","high");if(p.focusHighlight)r.setAttribute("data-focus-highlight","on");if(p.reduceMotion)r.setAttribute("data-reduce-motion","true");if(p.fontSize==="S"||p.fontSize==="L")r.setAttribute("data-font-scale",p.fontSize);if(p.radius==="sharp"||p.radius==="round")r.setAttribute("data-radius",p.radius)}}catch(e){}})();`;
