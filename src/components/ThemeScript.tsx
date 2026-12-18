"use client";

import { THEME_STORAGE_KEY } from "@/lib/theme";

// Runs while the page is still loading, before anything is painted, so a visitor who chose a
// theme never sees a flash of the other one. It also follows a change made in another tab, or in
// the page around the chat widget's frame. Without a saved choice the system setting applies.
const SCRIPT = `(function(){var d=document.documentElement;function apply(t){if(t==="light"||t==="dark")d.setAttribute("data-theme",t);else d.removeAttribute("data-theme")}try{apply(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)}))}catch(e){}addEventListener("storage",function(e){if(e.key===${JSON.stringify(THEME_STORAGE_KEY)})apply(e.newValue)})})()`;

/** Next.js's recipe for an inline script: a real script in the server HTML, inert text on the
 *  client (React warns about rendering scripts), with the type difference allowed. */
export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SCRIPT }}
    />
  );
}
