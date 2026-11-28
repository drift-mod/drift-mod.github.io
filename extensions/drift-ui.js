// Name: Drift UI
// ID: driftui
// Description: Drift logo in navbar + attempts to replace control icons. Load unsandboxed.
// By: Drift
// License: MIT

(function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("Drift UI must be loaded unsandboxed");
  }

  const LOGO_URL = "data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSI4Ni4zMzQiIGhlaWdodD0iMTQ4LjU4MjUiIHZpZXdCb3g9IjAsMCw4Ni4zMzQsMTQ4LjU4MjUiPjxkZWZzPjxsaW5lYXJHcmFkaWVudCB4MT0iMjM3LjE0MjQzIiB5MT0iMTE4LjM1MTg5IiB4Mj0iMjM3LjE0MjQzIiB5Mj0iMjM5LjczOTQyIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKC03OS4zMzI3LDU4Ljc5OTYzKSBzY2FsZSgwLjM5NTQyLC0wLjM5NTQyKSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci0xIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMwMDAwMDAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwMDAwMDAiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyMzcuMTQyNDMiIHkxPSIxMTguMzUxODkiIHgyPSIyMzcuMTQyNDMiIHkyPSIyMzkuNzM5NDIiIGdyYWRpZW50VHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTc5LjMzMjcsNTguNzk5NjMpIHNjYWxlKDAuMzk1NDIsLTAuMzk1NDIpIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTIiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwMDAwMCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzAwMDAwMCIgc3RvcC1vcGFjaXR5PSIwIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgeDE9IjI0Mi44NTEzMyIgeTE9IjEyMC4yNTU4NiIgeDI9IjI0Mi44NTEzMyIgeTI9IjI0MS42NDMzOCIgZ3JhZGllbnRUcmFuc2Zvcm09InRyYW5zbGF0ZSgtODEuNTkwMTYsNTkuNTUyNSkgc2NhbGUoMC4zOTU0MiwtMC4zOTU0MikiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItMyI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMDAwMDAwIiBzdG9wLW9wYWNpdHk9IjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwMDAwMDAiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjQyLjg1MTMzIiB5MT0iMTIwLjI1NTg2IiB4Mj0iMjQyLjg1MTMzIiB5Mj0iMjQxLjY0MzM4IiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKC04MS41OTAxNiw1OS41NTI1KSBzY2FsZSgwLjM5NTQyLC0wLjM5NTQyKSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci00Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMwMDAwMDAiIHN0b3Atb3BhY2l0eT0iMCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzAwMDAwMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyMzguMDM5ODMiIHkxPSIxMzcuNjc4MDciIHgyPSIyMzguMDM5ODMiIHkyPSIyMjEuMDE0MDMiIGdyYWRpZW50VHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTEyMi42NjY2LDkxLjMwMDA1KSBzY2FsZSgwLjU3NTk4LC0wLjU3NTk4KSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci01Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMwMDAwMDAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwMDAwMDAiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyMzguMDM5ODMiIHkxPSIxMzcuNjc4MDciIHgyPSIyMzguMDM5ODMiIHkyPSIyMjEuMDE0MDMiIGdyYWRpZW50VHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTEyMi42NjY2LDkxLjMwMDA1KSBzY2FsZSgwLjU3NTk4LC0wLjU3NTk4KSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci02Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMwMDAwMDAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwMDAwMDAiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyNDEuOTU5MTMiIHkxPSIxMzguOTg1MTciIHgyPSIyNDEuOTU5MTMiIHkyPSIyMjIuMzIxMTQiIGdyYWRpZW50VHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTEyNC45MjQwNiw5Mi4wNTI5Mykgc2NhbGUoMC41NzU5OCwtMC41NzU5OCkiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItNyI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMDAwMDAwIiBzdG9wLW9wYWNpdHk9IjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwMDAwMDAiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjQxLjk1OTEzIiB5MT0iMTM4Ljk4NTE3IiB4Mj0iMjQxLjk1OTEzIiB5Mj0iMjIyLjMyMTE0IiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKC0xMjQuOTI0MDYsOTIuMDUyOTMpIHNjYWxlKDAuNTc1OTgsLTAuNTc1OTgpIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTgiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwMDAwMCIgc3RvcC1vcGFjaXR5PSIwIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDAwMDAwIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTE5OC4wOTg3MSwtMTE2LjMwNjIxKSI+PGcgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIGZvbnQtZmFtaWx5PSImcXVvdDtDb21pYyBTYW5zIE1TJnF1b3Q7LCBTYW5zIFNlcmlmIiBmb250LXdlaWdodD0iNDAwIiBmb250LXNpemU9IjQwIj48Zz48dGV4dCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyMDAuNjI3NjUsMTQ4LjcwMDczKSBzY2FsZSgyLjUyODk0LC0yLjUyODk0KSIgZm9udC1zaXplPSI0MCIgeG1sOnNwYWNlPSJwcmVzZXJ2ZSIgZmlsbD0idXJsKCNjb2xvci0xKSIgc3Ryb2tlPSJ1cmwoI2NvbG9yLTIpIj48dHNwYW4geD0iMCIgZHk9IjAiPkQ8L3RzcGFuPjwvdGV4dD48dGV4dCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyMDYuMzM2NjMsMTUwLjYwNDcxKSBzY2FsZSgyLjUyODk0LC0yLjUyODk0KSIgZm9udC1zaXplPSI0MCIgeG1sOnNwYWNlPSJwcmVzZXJ2ZSIgZmlsbD0idXJsKCNjb2xvci0zKSIgc3Ryb2tlPSJ1cmwoI2NvbG9yLTQpIj48dHNwYW4geD0iMCIgZHk9IjAiPkQ8L3RzcGFuPjwvdGV4dD48L2c+PGc+PHRleHQgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjEyLjk3MDA4LDE1OC41MTI0MSkgc2NhbGUoMS43MzYxNywtMS43MzYxNykiIGZvbnQtc2l6ZT0iNDAiIHhtbDpzcGFjZT0icHJlc2VydmUiIGZpbGw9InVybCgjY29sb3ItNSkiIHN0cm9rZT0idXJsKCNjb2xvci02KSI+PHRzcGFuIHg9IjAiIGR5PSIwIj5EPC90c3Bhbj48L3RleHQ+PHRleHQgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjE2Ljg4OTQxLDE1OS44MTk1Mykgc2NhbGUoMS43MzYxNywtMS43MzYxNykiIGZvbnQtc2l6ZT0iNDAiIHhtbDpzcGFjZT0icHJlc2VydmUiIGZpbGw9InVybCgjY29sb3ItNykiIHN0cm9rZT0idXJsKCNjb2xvci04KSI+PHRzcGFuIHg9IjAiIGR5PSIwIj5EPC90c3Bhbj48L3RleHQ+PC9nPjwvZz48L2c+PC9zdmc+PCEtLXJvdGF0aW9uQ2VudGVyOjQxLjkwMTI5MTE4NTYwNzkzOjYzLjY5Mzc4ODk4MDQwNzczLS0+";

  const styleId = "drift-ui-injected";

  const css = `
    /* ===== Drift Logo in Navbar ===== */
    /* Targets the top menu bar. Exact class names can vary between builds. */
    [class*="menu-bar_main-menu_"],
    [class*="menu-bar_menu-bar_"],
    .menu-bar_main-menu_3wjWH {
      position: relative;
    }

    /* Insert logo via CSS background on a pseudo element if needed.
       Better approach is JS injection below. */

    /* Make sure settings gear stays visible */
    [class*="settings-menu"],
    [class*="menu-bar_settings"] {
      z-index: 10;
    }

    /* ===== Control buttons (green flag / stop / pause / resume) ===== */
    /* These are often <img> or SVG inside buttons with specific titles or aria-labels */
    button[title*="flag" i] img,
    button[aria-label*="flag" i] img,
    button[title*="Green flag" i] img,
    .green-flag_green-flag_1wi3i img,
    [class*="green-flag"] img {
      /* Will be overridden by JS if possible */
    }

    /* Force some Scratch 1.x-ish colors on the stage area / UI chrome */
    :root {
      --ui-primary: #4d97ff;
      --ui-secondary: #4280d7;
      --ui-tertiary: #3373cc;
      --ui-modal-overlay: rgba(77, 151, 255, 0.9);
    }
  `;

  function injectCSS() {
    let el = document.getElementById(styleId);
    if (!el) {
      el = document.createElement("style");
      el.id = styleId;
      document.head.appendChild(el);
    }
    el.textContent = css;
  }

  function injectLogo() {
    // Try to find the menu bar
    const menuBar = document.querySelector(
      '[class*="menu-bar_menu-bar_"], [class*="menu-bar_main-menu_"], .menu-bar'
    );
    if (!menuBar) return;

    // Avoid double injection
    if (document.getElementById("drift-logo-img")) return;

    const logo = document.createElement("img");
    logo.id = "drift-logo-img";
    logo.src = LOGO_URL;
    logo.alt = "Drift";
    logo.title = "Drift";
    logo.style.cssText = `
      height: 28px;
      width: auto;
      margin: 0 12px 0 8px;
      vertical-align: middle;
      object-fit: contain;
      align-self: center;
    `;

    // Try to insert before the settings / account area (usually on the right)
    // or right after the TurboWarp / Scratch logo on the left.
    const firstChild = menuBar.firstElementChild;
    if (firstChild) {
      // Insert after the first group (usually the brand + file menu)
      if (firstChild.nextSibling) {
        menuBar.insertBefore(logo, firstChild.nextSibling);
      } else {
        menuBar.appendChild(logo);
      }
    } else {
      menuBar.appendChild(logo);
    }
  }

  function tryReplaceControlIcons() {
    // This is best-effort on a built editor.
    // Real replacement should be done in source (scratch-gui src/components/...).
    const iconMap = {
      flag: "data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSI0NC42MzMiIGhlaWdodD0iNTAiIHZpZXdCb3g9IjAsMCw0NC42MzMsNTAiPjxkZWZzPjxsaW5lYXJHcmFkaWVudCB4MT0iMjM5Ljk2NzAxIiB5MT0iMTU1LjgxNzM3IiB4Mj0iMjM5Ljk2NzAxIiB5Mj0iMjAzLjI2OTU0IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzhjZmYxOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhjZmYxOSIgc3RvcC1vcGFjaXR5PSIwIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTIxNy42NjcsLTE1NSkiPjxnIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIj48cGF0aCBkPSJNMjYyLjMsMTYwLjZ2MjUuMmMwLDAuNSAtMC4yLDEgLTAuNiwxLjJjLTMuMiwyLjggLTcuMiw0LjIgLTExLjMsNC4yYy00LjEsMCAtOC4xLC0xLjUgLTExLjMsLTQuMmMtMi42LC0yLjIgLTUuOCwtMy41IC05LjIsLTMuNWMtMy4xLDAgLTYuMSwxIC04LjYsM3YxNi43YzAsMSAtMC44LDEuOCAtMS44LDEuOGMtMSwwIC0xLjgsLTAuOCAtMS44LC0xLjh2LTQyLjZjMCwtMC44IDAuNSwtMS4zIDEsLTEuNmMzLjIsLTIuNiA3LC00IDExLC00YzQuMSwwIDguMiwxLjUgMTEuNCw0LjJjMi42LDIuMiA1LjgsMy40IDkuMiwzLjRjMy40LDAgNi42LC0xLjIgOS4yLC0zLjRjMC42LC0wLjQgMS4zLC0wLjUgMS45LC0wLjJjMC42LDAuMyAwLjksMC45IDAuOSwxLjZ6IiBmaWxsPSIjNTQ5YTEwIi8+PHBhdGggZD0iTTI2Mi4yNjcwMSwxNjEuMTMyMDFjMCwwIC0yOSwyMS43MzMwOSAtMzIuNCwyMS43MzMwOWMtMy4xLDAgLTEyLjIsLTIxLjczMzA5IC0xMi4yLC0yMS43MzMwOWMwLC0wLjc1OTIzIDAuNSwtMS4yMzM3NiAxLC0xLjUxODQ3YzMuMiwtMi40Njc1MSA3LC0zLjc5NjE3IDExLC0zLjc5NjE3YzQuMSwwIDguMiwxLjQyMzU3IDExLjQsMy45ODU5OGMyLjYsMi4wODc5IDUuOCwzLjIyNjc1IDkuMiwzLjIyNjc1YzMuNCwwIDYuNiwtMS4xMzg4NSA5LjIsLTMuMjI2NzVjMC42LC0wLjM3OTYyIDEuMywtMC40NzQ1MiAxLjksLTAuMTg5ODFjMC42LDAuMjg0NzEgMC45LDAuODU0MTQgMC45LDEuNTE4NDd6IiBmaWxsPSJ1cmwoI2NvbG9yLTEpIi8+PC9nPjwvZz48L3N2Zz48IS0tcm90YXRpb25DZW50ZXI6MjIuMzMyOTk1MDAwMDAwMDE6MjUtLT4=",
      stop: "data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSI1MCIgaGVpZ2h0PSI1MCIgdmlld0JveD0iMCwwLDUwLDUwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgeDE9IjIzOS44MDUyNSIgeTE9IjE1NS4yNzQ5OSIgeDI9IjIzOS44MDUyNSIgeTI9IjIwNC44ODU0OSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci0xIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNlZDlhOGYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNlZDlhOGYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0yMTUsLTE1NSkiPjxnIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIj48cGF0aCBkPSJNMjI5LjYsMjA1bC0xNC42LC0xNC42di0yMC44bDE0LjYsLTE0LjZoMjAuN2wxNC43LDE0LjZ2MjAuN2wtMTQuNiwxNC43eiIgZmlsbD0iI2VjNTAzYiIvPjxwYXRoIGQ9Ik0yMTUsMTY5Ljc2MTI1bDE0LjQ4NjI3LC0xNC40ODYyN2gyMC41Mzg3NWwxNC41ODU0OSwxNC40ODYyN3YyMC41Mzg3NXoiIGZpbGw9InVybCgjY29sb3ItMSkiLz48L2c+PC9nPjwvc3ZnPjwhLS1yb3RhdGlvbkNlbnRlcjoyNToyNS0tPg==",
      pause: "data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIzNi42NjA3NyIgaGVpZ2h0PSI1MC4zNjkyNiIgdmlld0JveD0iMCwwLDM2LjY2MDc3LDUwLjM2OTI2Ij48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMjIxLjY2OTYyLC0xNTQuODE1MzcpIj48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCI+PHBhdGggZD0iTTIyMS42Njk2MywxNTQuODE1MzdoMTMuMzMxMTl2NTAuMzY5MjZoLTEzLjMzMTE5eiIgZmlsbD0iI2ZmZDI0YiIvPjxwYXRoIGQ9Ik0yNDQuOTk5MjEsMTU0LjgxNTM3aDEzLjMzMTE5djUwLjM2OTI2aC0xMy4zMzExOXoiIGZpbGw9IiNmZmQyNGIiLz48ZyBmaWxsPSIjZmZkZTdhIj48cGF0aCBkPSJNMjIxLjY2OTYzLDE1Ni40NjQzaDEzLjMzMTE5YzAsMCAwLDEyLjE1OTUyIDAsMTkuMTk3NzdjMCw4LjU5OTc4IC0xMy4zMzExOSwtMi4yMjcyIC0xMy4zMzExOSwtMTAuNTc1NzJjMCwtMy45MTM1MSAwLC04LjYyMjA1IDAsLTguNjIyMDV6Ii8+PHBhdGggZD0iTTI0NC45OTkyMSwxNTYuNDY0M2gxMy4zMzExOWMwLDAgMCwxOS44Mjc3OCAwLDI4LjQwMjU3YzAsNy4wOTcwNCAtMTMuMzMxMTksMC42MjA5IC0xMy4zMzExOSwtNy44MzM5YzAsLTcuMzQwMDkgMCwtMjAuNTY4NjcgMCwtMjAuNTY4Njd6Ii8+PC9nPjwvZz48L2c+PC9zdmc+PCEtLXJvdGF0aW9uQ2VudGVyOjE4LjMzMDM3NTAwMDAwMDAwNDoyNS4xODQ2My0tPg==",
      resume: "data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIzOS45OTM1NyIgaGVpZ2h0PSI1MC4zNjkyNiIgdmlld0JveD0iMCwwLDM5Ljk5MzU3LDUwLjM2OTI2Ij48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMjIwLjAwMzIyLC0xNTQuODE1MzcpIj48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCI+PHBhdGggZD0iTTIyMC4wMDMyMywxNTQuODE1MzdsMzkuOTkzNTcsMjUuMTg0NjNsLTM5Ljk5MzU3LDI1LjE4NDYzeiIgZmlsbD0iI2ZmZDI0YiIvPjxwYXRoIGQ9Ik0yMjAuMDAzMjMsMTU2LjA1MjA4bDM5Ljk5MzU3LDIzLjk0NzkyYzAsMCAtMzkuOTkzNTcsLTEuOTIwNTMgLTM5Ljk5MzU3LC0xMC43NDQ4NWMwLC01LjQ0Mzc2IDAsLTEzLjIwMzA3IDAsLTEzLjIwMzA3eiIgZmlsbD0iI2ZmZGU3YSIvPjwvZz48L2c+PC9zdmc+PCEtLXJvdGF0aW9uQ2VudGVyOjE5Ljk5Njc3NTAwMDAwMDAxNDoyNS4xODQ2My0tPg=="
    };

    // Look for buttons by title / aria-label
    document.querySelectorAll("button, [role='button']").forEach((btn) => {
      const label = (
        (btn.getAttribute("title") || "") +
        " " +
        (btn.getAttribute("aria-label") || "") +
        " " +
        (btn.className || "")
      ).toLowerCase();

      let target = null;
      if (label.includes("flag") || label.includes("green-flag")) target = iconMap.flag;
      else if (label.includes("stop") && !label.includes("stop sign")) target = iconMap.stop;
      else if (label.includes("pause")) target = iconMap.pause;
      else if (label.includes("resume") || label.includes("play")) target = iconMap.resume;

      if (target) {
        const img = btn.querySelector("img, svg");
        if (img && img.tagName === "IMG") {
          img.src = target;
          img.style.width = "100%";
          img.style.height = "100%";
        }
      }
    });
  }

  // Run
  injectCSS();
  setTimeout(injectLogo, 800);
  setTimeout(tryReplaceControlIcons, 1200);

  // Re-run when the editor finishes loading
  if (Scratch.vm) {
    Scratch.vm.runtime.on("PROJECT_LOADED", () => {
      injectLogo();
      tryReplaceControlIcons();
    });
  }

  // Watch for late DOM
  const obs = new MutationObserver(() => {
    if (!document.getElementById("drift-logo-img")) injectLogo();
  });
  obs.observe(document.body, { childList: true, subtree: true });

  class DriftUI {
    getInfo() {
      return {
        id: "driftui",
        name: "Drift UI",
        color1: "#4d97ff",
        blocks: [
          {
            opcode: "reapply",
            blockType: Scratch.BlockType.COMMAND,
            text: "reapply Drift UI"
          }
        ]
      };
    }
    reapply() {
      injectCSS();
      injectLogo();
      tryReplaceControlIcons();
    }
  }

  Scratch.extensions.register(new DriftUI());
})(Scratch);
