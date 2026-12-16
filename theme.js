(() => {
  const root = document.documentElement;
  const preference = window.matchMedia("(prefers-color-scheme: dark)");
  const key = "camhopper-theme";
  let saved = null;
  try { saved = localStorage.getItem(key); } catch { /* Storage can be disabled; use the system preference. */ }

  const paint = theme => {
    const dark = theme === "dark";
    root.dataset.theme = theme;
    document.querySelectorAll(".theme-toggle").forEach(button => {
      button.textContent = dark ? "Light mode" : "Dark mode";
      button.setAttribute("aria-pressed", String(dark));
      button.setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} mode`);
    });
  };

  paint(saved === "dark" || saved === "light" ? saved : (preference.matches ? "dark" : "light"));
  document.querySelectorAll(".theme-toggle").forEach(button => button.addEventListener("click", () => {
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    saved = theme;
    try { localStorage.setItem(key, theme); } catch { /* The toggle still works for this page view. */ }
    paint(theme);
  }));

  preference.addEventListener?.("change", event => {
    if (!saved) paint(event.matches ? "dark" : "light");
  });
})();
