/**
 * Drift Mod for TurboWarp (built editor)
 * - CDN fallback for missing webpack chunks (fixes ChunkLoadError)
 * - Monitor colors, logo, control icons
 * - Force addons (2.0 shape, columns, theme, collapsing)
 * - Replace starter sprite costumes with Snail-a / Snail-b (BoltScratch-style)
 */
(function () {
  "use strict";

  // ========== 0. Chunk CDN fallback (MUST run first) ==========
  (function patchChunkLoader() {
    var CDN = "https://turbowarp.org/js/pentapod/";
    var origCreate = document.createElement.bind(document);
    document.createElement = function (tag) {
      var el = origCreate(tag);
      if (String(tag).toLowerCase() === "script") {
        var desc = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src") ||
                   Object.getOwnPropertyDescriptor(HTMLElement.prototype, "src");
        if (desc && desc.set) {
          var current = "";
          Object.defineProperty(el, "src", {
            configurable: true,
            enumerable: true,
            get: function () { return current; },
            set: function (url) {
              current = url;
              desc.set.call(el, url);
              el.addEventListener("error", function onErr() {
                el.removeEventListener("error", onErr);
                try {
                  var name = String(url).split("/").pop();
                  if (name && /\.js$/i.test(name) && url.indexOf("turbowarp.org") < 0) {
                    console.warn("[Drift] chunk failed, falling back to CDN:", name);
                    desc.set.call(el, CDN + name);
                  }
                } catch (e) {}
              });
            }
          });
        }
      }
      return el;
    };
  })();

  // ========== 1. Force addons early ==========
  (function forceAddons() {
    var KEY = "tw:addons";
    var FLAG = "drift:addonDefaultsV1";
    try {
      if (localStorage.getItem(FLAG)) {
        // still ensure critical ones stay on
      }
      var data = {};
      try { data = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
      var force = {
        "custom-block-shape": { enabled: true, settings: { shape: "2" } },
        "columns": { enabled: true },
        "editor-theme3": { enabled: true },
        "sprite-properties": { enabled: true },
        "load-extensions": { enabled: true }
      };
      var changed = false;
      Object.keys(force).forEach(function (id) {
        if (!data[id] || data[id].enabled !== true) {
          data[id] = Object.assign({}, data[id] || {}, force[id], { enabled: true });
          changed = true;
        }
      });
      if (changed) localStorage.setItem(KEY, JSON.stringify(data));
      localStorage.setItem(FLAG, "1");
      console.log("[Drift] addon defaults applied");
    } catch (e) {
      console.warn("[Drift] addon force failed", e);
    }
  })();

  var STYLE_ID = "drift-mod-styles";
  var LOGO_ID = "drift-logo-img";
  var ASSET_BASE = (function () {
    // Work both at site root and under /editor/
    var path = location.pathname || "/";
    if (path.indexOf("/editor") >= 0) return "static/assets/";
    return "editor/static/assets/";
  })();
  // Also try relative from current HTML
  var ASSET_CANDIDATES = [
    "static/assets/",
    "editor/static/assets/",
    "/static/assets/",
    "/editor/static/assets/",
    "./static/assets/"
  ];

  function assetUrl(name) {
    // Prefer path next to current page
    return "static/assets/" + name;
  }

  // Embedded snails as ultimate fallback
  var SNAIL_A_B64 = "PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIxMzcuNjUzMDYiIGhlaWdodD0iODQuMjgwMTEiIHZpZXdCb3g9IjAsMCwxMzcuNjUzMDYsODQuMjgwMTEiPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0xNzEuMTczNDcsLTEzNy44NTk5NSkiPjxnIHN0cm9rZS1taXRlcmxpbWl0PSIxMCI+PGc+PGcgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ij48cGF0aCBkPSJNMjU2Ljk3MjcsMjA1LjA1MTU1Yy05LjY5ODY5LDYuMTQ0NjUgLTI4LjE4Nzg0LDguOTY1MDIgLTI3LjM3MTYxLDEwLjMxMDMxYzAuMzU0NzgsMC41ODQ3NCAxOS4wOTI1NSwwLjE1MTE1IDM2LjM1Mjc4LC00Ljc1OTk3YzE1LjUyNDAxLC00LjQxNzExIDI5Ljc4MDA4LC0xMy4yNTY1NyAyOS42MzMzNCwtMTQuNTYyOGMtMC41MTk3NywtNC42MjY3OCAtMTcuNTI2MTIsLTguNDY5NDcgLTI4LjgwNDMxLC00LjIzMzkyYy01LjU2MDA4LDIuMDg4MSAtMC4xMTE1LDcuMTAxNzQgLTkuODEwMiwxMy4yNDYzOXpNMjI0LjIxMDIxLDIxOC4yNzUyMWMtNC42NDI2NiwtMC4yNjg2OSAzLjY3NTE4LC0zLjcxNDc4IDkuODUxMzQsLTYuNjE3MTdjNi4wMDQwNCwtMi44MjE1IDE2LjM5OTI4LC01LjIyMDkyIDIyLjQxODY0LC0xMC44Mjk2NmM0LjA1NDU1LC0zLjc3Nzk3IDMuNjI4NzEsLTExLjMwMDI1IDcuOTY5MTUsLTEyLjczOTEyYzEwLjc4NDI0LC0zLjU3NTAxIDIzLjA3NzA2LDAuNTYwNTYgMjkuMDMwMDYsMi4xODA5M2MyLjQyNDM1LDAuNjU5ODkgNi4yNzMzNyw0LjY1MDc0IDIuNjAwNDEsOC41NTE1NmMtNS4zNDYwMSw1LjY3NzY3IC0yMC42Njc1MywxMi4wMTY0NCAtMzAuMDM0NTQsMTQuNjg3MzFjLTE1LjgwMjU3LDQuNTA1ODggLTM3LjE5MjQsNS4wMzQ4MyAtNDEuODM1MDYsNC43NjYxNHoiIGZpbGw9IiMwMDAwMDAiLz48cGF0aCBkPSJNMjU2Ljk3MjcxLDIwNS4wNTE1NmM5LjY5ODcsLTYuMTQ0NjUgNC4yNTAxMiwtMTEuMTU4MjkgOS44MTAyLC0xMy4yNDYzOWMxMS4yNzgxOSwtNC4yMzU1NSAyOC4yODQ1NCwtMC4zOTI4NiAyOC44MDQzMSw0LjIzMzkyYzAuMTQ2NzQsMS4zMDYyMyAtMTQuMTA5MzIsMTAuMTQ1NjkgLTI5LjYzMzM0LDE0LjU2MjgxYy0xNy4yNjAyMyw0LjkxMTEzIC0zNS45OTgsNS4zNDQ3MSAtMzYuMzUyNzgsNC43NTk5N2MtMC44MTYyMywtMS4zNDUyOSAxNy42NzI5MiwtNC4xNjU2NiAyNy4zNzE2MiwtMTAuMzEwMzF6IiBmaWxsPSIjZmZmY2IwIi8+PC9nPjxnIHN0cm9rZS1saW5lY2FwPSJidXR0Ij48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCI+PHBhdGggZD0iTTE3Ni40MDA1NywxNzguOTAzMDdjMCwxLjU4ODMzIDQuMzQ2MDIsMTAuODY1MjEgMTAuNDQwODUsMTkuMDc2NTdjNy43NTYzMywxMC40NDk4NSAxNS4wMjY3OSwyMi4xMzIyOCAyMy45OTQxMiwyMi4xMzIyOGMyNi4yOTI3OSwwIDYwLjc3OTY3LC0yMC44NjggNjAuNzc5NjcsLTQxLjIwODg3YzAsLTIwLjM0MDg3IC0yMS4zMTQ1MiwtMzYuODMwNCAtNDcuNjA3MzIsLTM2LjgzMDRjLTI2LjI5MjgsMCAtNDcuNjA3MzEsMTYuNDg5NTMgLTQ3LjYwNzMxLDM2LjgzMDR6TTE3MS4yMTY5LDE3OC4zNTEzNmMyLjUxNjA3LC0yMy4yOTI5NCAzMC4zOTQxMiwtNDIuMzU2MzggNjEuNjEzMTcsLTQwLjM0NTY0YzEzLjU0MDgxLDAuODcyMTQgNDkuMzk0MTEsMjcuNDM4NzYgNDMuNTA0ODQsNDYuMTAzMTFjLTYuODcxOTcsMjEuNzc4NzMgLTQwLjA2Nzk1LDM2LjI5ODA5IC02MC4xOTYwMSwzNy45NzQ4OGMtMjYuODE5MDYsMS42NTc2MiAtNDYuMDAyMjQsLTMzLjczMTggLTQ0LjkyMiwtNDMuNzMyMzV6IiBmaWxsPSIjMDAwMDAwIi8+PHBhdGggZD0iTTE3Ni40MDA1OCwxNzguOTAzMDZjMCwtMjAuMzQwODcgMjEuMzE0NTEsLTM2LjgzMDQgNDcuNjA3MzIsLTM2LjgzMDRjMjYuMjkyOCwwIDQ3LjYwNzMxLDE2LjQ4OTUzIDQ3LjYwNzMxLDM2LjgzMDRjMCwyMC4zNDA4NyAtMzQuNDg2ODgsNDEuMjA4ODcgLTYwLjc3OTY3LDQxLjIwODg3Yy04Ljk2NzM0LDAgLTE2LjIzNzgsLTExLjY4MjQzIC0yMy45OTQxMiwtMjIuMTMyMjhjLTYuMDk0ODMsLTguMjExMzcgLTEwLjQ0MDg0LC0xNy40ODgyNCAtMTAuNDQwODQsLTE5LjA3NjU3eiIgZmlsbD0iI2FkOTA3MCIvPjxwYXRoIGQ9Ik0xODEuNTk2ODksMTc3LjczMzY5YzAsLTE4Ljc1OTgzIDE5LjY1Nzc4LC0zMy45Njc2NiA0My45MDY5MSwtMzMuOTY3NjZjMjQuMjQ5MTIsMCA0My45MDY5MiwxNS4yMDc4MyA0My45MDY5MiwzMy45Njc2NmMwLDE4Ljc1OTgzIC0zMS44MDYzLDM4LjAwNTggLTU2LjA1NTQyLDM4LjAwNThjLTguMjcwMzIsMCA1NS41NTI4NiwtMjkuNDE3MTkgNTEuMzg0MzUsLTM1LjcyNDIyYy0xNS4wNDg4OSwtMjIuNzY5MiAtMjguNjk4MzcsLTMwLjU5Njk5IC00MC4zODc5NiwtMzAuODczMjRjLTEyLjY0MDAyLC0wLjI5ODcxIC0yMi45ODg0OCw4LjIzMTk3IC0zMC4zMzY3OSwxNi4yNDkxM2MtMC45OTI4NiwxLjA4MzI0IDAuMTIyMjksMTQuOTk0MDkgNC42OTY1MSwyNS40NjM4M2MwLjk4ODgyLDIuMjYzMjcgMTAuNDk1MTUsNi44OTc4MyAxOS45NDU1NSw0LjkxMzU1YzcuMzU3NDEsLTEuNTQ0ODIgMjIuOTM3NTYsLTE2LjM4NzAzIDE3LjgxMzI4LC0yNS43NTM5N2MtMy4wMjQwOSwtNS41Mjc5MSAtMjIuOTc3NDUsLTIuMDg2NjcgLTIxLjc4MTA3LC00LjY3ODEyYzAuOTYxOSwtMi4wODM1NSAyNi43MzA3MywtMS41MTMxNyAyNy4yMzQ0MiwtMC41OTQxMWMzLjk2NDMyLDcuMjMzNDUgLTYuMTAxNjMsMzIuNDMzNjEgLTEyLjg0MTAxLDM2LjI1ODExYy04Ljk0OTI2LDUuMDc4NTcgLTE4LjA4MTUzLDguODYzODMgLTE4LjIzMjY0LDkuMDUxOThjLTIuNTYzMDYsMy4xOTExMiAtMTIuNDcwMjksLTUuMDg3MzIgLTE5LjYyMzc0LC0xNC43MjQ5M2MtNS42MjEwOSwtNy41NzMxMSAtOS42MjkzLC0xNi4xMjg5MiAtOS42MjkzLC0xNy41OTM3OXoiIGZpbGw9IiMwMDAwMDAiLz48L2c+PGcgc3Ryb2tlLXdpZHRoPSIxLjUiPjxwYXRoIGQ9Ik0yMzQuMDk4OTUsMTgxLjY4Nzc1bC0yNi4zNzc0NSwzMS4zODc1MmMwLDAgLTQuMTUwMDUsLTIuMTc3OTYgLTEuNzk2MjIsLTUuNjUyNzJjMi4zNTM4NCwtMy40NzQ3NyAxOS44MzY3NCwtMjAuOTc4OTggMTkuODM2NzQsLTIwLjk3ODk4bC0xOS41OTY5NCwtMTMuNDA5MDJjMCwwIDE4LjQyNTUyLC0xOS4zNDcwNiAyMi44MzkxLC0yMi45MDQyMWMxLjgyOTkxLC0xLjQ3NDgyIDMuNjMxODksMS41Njk3NyAzLjYzMTg5LDEuNTY5NzdsLTE2LjMwNzAzLDIxLjUwMzc3eiIgZmlsbD0iIzAwMDAwMCIgc3Ryb2tlPSIjMDAwMDAwIi8+PHBhdGggZD0iTTIzMi40NzEsMTgxLjgwODQzbC0yNS40NzMwMywyNi4zODA2MWMwLDAgLTMuOTY5MTgsLTAuODI3ODUgLTEuNjE1MzQsLTMuOTg0OTdjMi4zNTM4MywtMy4xNTcxMiAxOS42NTU4NiwtMjAuMjEyMTUgMTkuNjU1ODYsLTIwLjIxMjE1bC0xOS41OTY5NCwtMTIuMTgzMjFjMCwwIDE4LjQyNTUyLC0xNy41Nzg0MiAyMi44MzkxLC0yMC44MTAzOGMxLjgyOTkxLC0xLjM0IDMuNjMxODksMS40MjYyNiAzLjYzMTg5LDEuNDI2MjZsLTE2LjMwNzAzLDE5LjUzNzk3eiIgZmlsbD0iI2ZmZmZmZiIgc3Ryb2tlPSIjZmZmZmZmIi8+PC9nPjwvZz48Zz48Zz48cGF0aCBkPSJNMjk4Ljk3NDc4LDE4OS4yMjc3NWMwLDAgMC4wMjc4LC0xLjQ3NDE1IDAuMDUzLC0yLjgxMDI3YzAuMDI4ODQsLTEuNTI5NDEgLTIuNTYzNjIsLTUuNzEzNTMgLTIuNDk0NjEsLTkuMzcyNzdjMC4wODA4OCwtNC4yODg2OSAyLjgyMjIyLC03Ljk5ODY3IDIuODIyMjIsLTcuOTk4NjciIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzAwMDAwMCIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiPjxwYXRoIGQ9Ik0zMDQuMjIzNDEsMTY0LjExMDMyYzAuNDQyLDIuNTM5IC0wLjM0Miw1LjQzOCAtMi40NDUsNS44MjhjLTUuNjgsMS4wNTQgLTcuMjkzLC03LjQgLTMuMzQ2LC05LjA2NGMyLjgxOCwtMS4xODcgNS4zMDQsMC40MzggNS43OTEsMy4yMzZ6IiBmaWxsPSIjZmZmZmZmIi8+PHBhdGggZD0iTTMwMS4wNzA0LDE2NS43NjUzMWMwLjQ0NywtMC45ODggMS43MDksLTEuMzEzIDIuODIyLC0wLjcyN2MxLjExMSwwLjU4NiAxLjY1MSwxLjg2MiAxLjIwNywyLjg1MWMtMC40NDUsMC45ODkgLTEuNzA5LDEuMzEzIC0yLjgyLDAuNzI3Yy0xLjExMywtMC41ODcgLTEuNjUzLC0xLjg2MyAtMS4yMDksLTIuODUxeiIgZmlsbD0iIzAwMDAwMCIvPjxwYXRoIGQ9Ik0zMDMuOTc5NDEsMTcxLjU2NDMyYy03LjI2Niw0LjU2NCAtMTMuMjYzLC02LjkxNSAtNy4xODIsLTEyLjA4M2MxLjY4NywtMS40MzUgNC43NjEsLTEuMzY0IDYuNTczLC0wLjI5NWM0LjEwNSwyLjQyNyA0Ljg1OSw5LjcwOCAwLjYwOSwxMi4zNzh6TTMwNC4yMjI0MSwxNjQuMTEwMzJjLTAuNDg2LC0yLjc5OCAtMi45NzMsLTQuNDIzIC01Ljc5MSwtMy4yMzZjLTMuOTQ3LDEuNjY0IC0yLjMzNCwxMC4xMTggMy4zNDYsOS4wNjRjMi4xMDMsLTAuMzkgMi44ODcsLTMuMjg5IDIuNDQ1LC01LjgyOHoiIGZpbGw9IiMwMDAwMDAiLz48L2c+PC9nPjxnPjxwYXRoIGQ9Ik0yODMuMjk5NiwxNzguNTE5NTJjMCwwIDAuMDI3OCwtMS40NzQxNSAwLjA1MywtMi44MTAyN2MwLjAyODg1LC0xLjUyOTQxIC0yLjU2MzYxLC01LjcxMzU0IC0yLjQ5NDYsLTkuMzcyNzhjMC4wODA4OCwtNC4yODg2OCAyLjgyMjIxLC03Ljk5ODY2IDIuODIyMjEsLTcuOTk4NjYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzAwMDAwMCIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiPjxwYXRoIGQ9Ik0yOTIuMjI5MTUsMTUyLjIwMTg5YzEuMjgxLDMuMDUyIC0wLjMxMiw2LjAzOSAtMi44NjksNy44OTRjLTIuODY2LDIuMDc4IC02Ljg1NCwyLjY5IC04Ljk3OSwwLjE4NmMtMi4zMzYsLTIuNzU0IC0wLjYzMSwtNy40NTIgMi4yNzQsLTEwLjE0NmMyLjk0NCwtMi43MjUgNy45NjQsLTEuNzYzIDkuNTc0LDIuMDY2eiIgZmlsbD0iI2ZmZmZmZiIvPjxwYXRoIGQ9Ik0yODYuOTk2MTUsMTU1LjQ3ODg3YzAuMjM3LC0xLjQ2IDEuNzY0LC0yLjM5IDMuNDA4LC0yLjA3N2MxLjY0NiwwLjMxNCAyLjc4NSwxLjc1MiAyLjU0NywzLjIxMmMtMC4yMzgsMS40NiAtMS43NjUsMi4zOSAtMy40MDgsMi4wNzZjLTEuNjQ2LC0wLjMxMyAtMi43ODgsLTEuNzUgLTIuNTQ3LC0zLjIxMXoiIGZpbGw9IiMwMDAwMDAiLz48cGF0aCBkPSJNMjc3LjIzMzE1LDE1OS42ODA4N2MtMi41OTcsLTYuODcgMy42MDUsLTE0LjM0MiAxMC4wODksLTEzLjQ0YzIuODUzLDAuMzk3IDYuMzgxLDMuMDQyIDcuMTk5LDYuMTZjMi45NDMsMTEuMjMyIC0xNC4xNjYsMTUuNTQzIC0xNy4yODgsNy4yOHpNMjkyLjIyNzE1LDE1Mi4yMDE4OWMtMS42MDksLTMuODI5IC02LjYyOSwtNC43OTEgLTkuNTczLC0yLjA2NmMtMi45MDUsMi42OTQgLTQuNjEsNy4zOTIgLTIuMjc0LDEwLjE0NmMyLjEyNSwyLjUwNCA2LjExNCwxLjg5MiA4Ljk3OSwtMC4xODZjMi41NTcsLTEuODU1IDQuMTUsLTQuODQyIDIuODY4LC03Ljg5NHoiIGZpbGw9IiMwMDAwMDAiLz48L2c+PC9nPjxnIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCI+PHBhdGggZD0iTTI3Ni42Mzg2MSwxNzMuMDYyODdjMTMuMTQ2NDksMCAyOS40Nzg5NCwxMS43MDgzMSAyOS40Nzg5NCwxNy45Nzk5MWMwLDYuMjcxNTkgLTE3Ljc1MTIxLDEzLjg3OTIzIC0zMC44OTc3MSwxMy44NzkyM2MtMTMuMTQ2NSwwIC0xNi43MDk5NywtNy42MDc2MyAtMTYuNzA5OTcsLTEzLjg3OTIzYzAsLTYuMjcxNiA0Ljk4MjI0LC0xNy45Nzk5MSAxOC4xMjg3NCwtMTcuOTc5OTF6IiBmaWxsPSIjZmZmY2IwIi8+PHBhdGggZD0iTTI1OC43NjkyNywxOTEuMDg0OWMwLDYuMTcyNDQgMy41MDcxMywxMy42NTk3OCAxNi40NDU3NiwxMy42NTk3OGMxMi45Mzg2NCwwIDMwLjQwOTE5LC03LjQ4NzM0IDMwLjQwOTE5LC0xMy42NTk3OGMwLC02LjE3MjQ1IC0xNi4wNzQyMSwtMTcuNjk1NjMgLTI5LjAxMjg1LC0xNy42OTU2M2MtMTIuOTM4NjUsMCAtMTcuODQyMSwxMS41MjMxOSAtMTcuODQyMSwxNy42OTU2M3pNMzA4LjgyNjUzLDE4OC42NTY2YzAsMC43MTA2NCAtMS44NTI3Nyw3LjAxNjE1IC02LjgyMjg5LDEwLjUyMjMyYy0zLjg5Nzc0LDIuNzQ5NjcgLTE0LjY5NTIsOC4yMjYgLTI0LjM5NzQ2LDguNzMyOTFjLTkuMzkyMzIsMC40OTA3MyAtMTcuNzM0NzcsLTMuOTExMTYgLTE5LjIwMzMsLTUuODkyNDhjLTQuOTYyNjQsLTYuNjk1NTMgMC43MDk5OSwtMTkuNjk5NzMgMy4zNjEyMywtMjQuOTQzNjNjMi44ODE1NywtNS42OTk0NyAxNC43OTU2MywtNy41MDUyNyAxNi45OTMwNSwtNy41MDUyN2M1LjQzNTUzLDAgMzAuMDY5MzUsMTMuNjUwNjIgMzAuMDY5MzUsMTkuMDg2MTR6IiBmaWxsPSIjMDAwMDAwIi8+PC9nPjwvZz48L2c+PC9nPjwvZz48L3N2Zz48IS0tcm90YXRpb25DZW50ZXI6NjguODI2NTMxMzc0MDg1MjI6NDIuMTQwMDUzMTAwNTIxNDEtLT4=";
  var SNAIL_B_B64 = "PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIxNDIuNzkxMTUiIGhlaWdodD0iODQuMjgwMTEiIHZpZXdCb3g9IjAsMCwxNDIuNzkxMTUsODQuMjgwMTEiPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0xNzEuMTczNDcsLTEzNy44NTk5NCkiPjxnIHN0cm9rZS1taXRlcmxpbWl0PSIxMCI+PGcgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ij48cGF0aCBkPSJNMjQ4LjAyODYxLDIwNS44MTMxNGMtOS42OTg2OSw2LjE0NDY1IC0yOC4xODc4NCw4Ljk2NTAyIC0yNy4zNzE2MSwxMC4zMTAzMWMwLjM1NDc4LDAuNTg0NzQgMTkuMDkyNTUsMC4xNTExNSAzNi4zNTI3OCwtNC43NTk5N2MxNS41MjQwMSwtNC40MTcxMSAyOS43ODAwOCwtMTMuMjU2NTcgMjkuNjMzMzQsLTE0LjU2MjhjLTAuNTE5NzcsLTQuNjI2NzggLTE3LjUyNjEyLC04LjQ2OTQ3IC0yOC44MDQzMSwtNC4yMzM5MmMtNS41NjAwOCwyLjA4ODEgLTAuMTExNSw3LjEwMTc0IC05LjgxMDIsMTMuMjQ2Mzl6TTIxNS4yNjYxMiwyMTkuMDM2OGMtNC42NDI2NiwtMC4yNjg2OSAzLjY3NTE4LC0zLjcxNDc4IDkuODUxMzQsLTYuNjE3MTdjNi4wMDQwNCwtMi44MjE1IDE2LjM5OTI4LC01LjIyMDkyIDIyLjQxODY0LC0xMC44Mjk2NmM0LjA1NDU1LC0zLjc3Nzk3IDMuNjI4NzEsLTExLjMwMDI1IDcuOTY5MTUsLTEyLjczOTEyYzEwLjc4NDI0LC0zLjU3NTAxIDIzLjA3NzA2LDAuNTYwNTYgMjkuMDMwMDYsMi4xODA5M2MyLjQyNDM1LDAuNjU5ODkgNi4yNzMzNyw0LjY1MDc0IDIuNjAwNDEsOC41NTE1NmMtNS4zNDYwMSw1LjY3NzY3IC0yMC42Njc1MywxMi4wMTY0NCAtMzAuMDM0NTQsMTQuNjg3MzFjLTE1LjgwMjU3LDQuNTA1ODggLTM3LjE5MjQsNS4wMzQ4MyAtNDEuODM1MDYsNC43NjYxNHoiIGZpbGw9IiMwMDAwMDAiLz48cGF0aCBkPSJNMjQ4LjAyODYyLDIwNS44MTMxNWM5LjY5ODcsLTYuMTQ0NjUgNC4yNTAxMiwtMTEuMTU4MjkgOS44MTAyLC0xMy4yNDYzOWMxMS4yNzgxOSwtNC4yMzU1NSAyOC4yODQ1NCwtMC4zOTI4NiAyOC44MDQzMSw0LjIzMzkyYzAuMTQ2NzQsMS4zMDYyMyAtMTQuMTA5MzIsMTAuMTQ1NjkgLTI5LjYzMzM0LDE0LjU2MjgxYy0xNy4yNjAyMyw0LjkxMTEzIC0zNS45OTgsNS4zNDQ3MSAtMzYuMzUyNzgsNC43NTk5N2MtMC44MTYyMywtMS4zNDUyOSAxNy42NzI5MiwtNC4xNjU2NiAyNy4zNzE2MiwtMTAuMzEwMzF6IiBmaWxsPSIjZmZmY2IwIi8+PC9nPjxnIHN0cm9rZS1saW5lY2FwPSJidXR0Ij48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCI+PHBhdGggZD0iTTE3Ni40MDA1NywxNzguOTAzMDdjMCwxLjU4ODMzIDQuMzQ2MDIsMTAuODY1MjEgMTAuNDQwODUsMTkuMDc2NTdjNy43NTYzMywxMC40NDk4NSAxNS4wMjY3OSwyMi4xMzIyOCAyMy45OTQxMiwyMi4xMzIyOGMyNi4yOTI3OSwwIDYwLjc3OTY3LC0yMC44NjggNjAuNzc5NjcsLTQxLjIwODg3YzAsLTIwLjM0MDg3IC0yMS4zMTQ1MiwtMzYuODMwNCAtNDcuNjA3MzIsLTM2LjgzMDRjLTI2LjI5MjgsMCAtNDcuNjA3MzEsMTYuNDg5NTMgLTQ3LjYwNzMxLDM2LjgzMDR6TTE3MS4yMTY5LDE3OC4zNTEzNmMyLjUxNjA3LC0yMy4yOTI5NCAzMC4zOTQxMiwtNDIuMzU2MzggNjEuNjEzMTcsLTQwLjM0NTY0YzEzLjU0MDgxLDAuODcyMTQgNDkuMzk0MTEsMjcuNDM4NzYgNDMuNTA0ODQsNDYuMTAzMTFjLTYuODcxOTcsMjEuNzc4NzMgLTQwLjA2Nzk1LDM2LjI5ODA5IC02MC4xOTYwMSwzNy45NzQ4OGMtMjYuODE5MDYsMS42NTc2MiAtNDYuMDAyMjQsLTMzLjczMTggLTQ0LjkyMiwtNDMuNzMyMzV6IiBmaWxsPSIjMDAwMDAwIi8+PHBhdGggZD0iTTE3Ni40MDA1OCwxNzguOTAzMDZjMCwtMjAuMzQwODcgMjEuMzE0NTEsLTM2LjgzMDQgNDcuNjA3MzIsLTM2LjgzMDRjMjYuMjkyOCwwIDQ3LjYwNzMxLDE2LjQ4OTUzIDQ3LjYwNzMxLDM2LjgzMDRjMCwyMC4zNDA4NyAtMzQuNDg2ODgsNDEuMjA4ODcgLTYwLjc3OTY3LDQxLjIwODg3Yy04Ljk2NzM0LDAgLTE2LjIzNzgsLTExLjY4MjQzIC0yMy45OTQxMiwtMjIuMTMyMjhjLTYuMDk0ODMsLTguMjExMzcgLTEwLjQ0MDg0LC0xNy40ODgyNCAtMTAuNDQwODQsLTE5LjA3NjU3eiIgZmlsbD0iI2FkOTA3MCIvPjxwYXRoIGQ9Ik0xODEuNTk2ODksMTc3LjczMzY5YzAsLTE4Ljc1OTgzIDE5LjY1Nzc4LC0zMy45Njc2NiA0My45MDY5MSwtMzMuOTY3NjZjMjQuMjQ5MTIsMCA0My45MDY5MiwxNS4yMDc4MyA0My45MDY5MiwzMy45Njc2NmMwLDE4Ljc1OTgzIC0zMS44MDYzLDM4LjAwNTggLTU2LjA1NTQyLDM4LjAwNThjLTguMjcwMzIsMCA1NS41NTI4NiwtMjkuNDE3MTkgNTEuMzg0MzUsLTM1LjcyNDIyYy0xNS4wNDg4OSwtMjIuNzY5MiAtMjguNjk4MzcsLTMwLjU5Njk5IC00MC4zODc5NiwtMzAuODczMjRjLTEyLjY0MDAyLC0wLjI5ODcxIC0yMi45ODg0OCw4LjIzMTk3IC0zMC4zMzY3OSwxNi4yNDkxM2MtMC45OTI4NiwxLjA4MzI0IDAuMTIyMjksMTQuOTk0MDkgNC42OTY1MSwyNS40NjM4M2MwLjk4ODgyLDIuMjYzMjcgMTAuNDk1MTUsNi44OTc4MyAxOS45NDU1NSw0LjkxMzU1YzcuMzU3NDEsLTEuNTQ0ODIgMjIuOTM3NTYsLTE2LjM4NzAzIDE3LjgxMzI4LC0yNS43NTM5N2MtMy4wMjQwOSwtNS41Mjc5MSAtMjIuOTc3NDUsLTIuMDg2NjcgLTIxLjc4MTA3LC00LjY3ODEyYzAuOTYxOSwtMi4wODM1NSAyNi43MzA3MywtMS41MTMxNyAyNy4yMzQ0MiwtMC41OTQxMWMzLjk2NDMyLDcuMjMzNDUgLTYuMTAxNjMsMzIuNDMzNjEgLTEyLjg0MTAxLDM2LjI1ODExYy04Ljk0OTI2LDUuMDc4NTcgLTE4LjA4MTUzLDguODYzODMgLTE4LjIzMjY0LDkuMDUxOThjLTIuNTYzMDYsMy4xOTExMiAtMTIuNDcwMjksLTUuMDg3MzIgLTE5LjYyMzc0LC0xNC43MjQ5M2MtNS42MjEwOSwtNy41NzMxMSAtOS42MjkzLC0xNi4xMjg5MiAtOS42MjkzLC0xNy41OTM3OXoiIGZpbGw9IiMwMDAwMDAiLz48L2c+PGcgc3Ryb2tlLXdpZHRoPSIxLjUiPjxwYXRoIGQ9Ik0yMzQuMDk4OTUsMTgxLjY4Nzc1bC0yNi4zNzc0NSwzMS4zODc1MmMwLDAgLTQuMTUwMDUsLTIuMTc3OTYgLTEuNzk2MjIsLTUuNjUyNzJjMi4zNTM4NCwtMy40NzQ3NyAxOS44MzY3NCwtMjAuOTc4OTggMTkuODM2NzQsLTIwLjk3ODk4bC0xOS41OTY5NCwtMTMuNDA5MDJjMCwwIDE4LjQyNTUyLC0xOS4zNDcwNiAyMi44MzkxLC0yMi45MDQyMWMxLjgyOTkxLC0xLjQ3NDgyIDMuNjMxODksMS41Njk3NyAzLjYzMTg5LDEuNTY5NzdsLTE2LjMwNzAzLDIxLjUwMzc3eiIgZmlsbD0iIzAwMDAwMCIgc3Ryb2tlPSIjMDAwMDAwIi8+PHBhdGggZD0iTTIzMi40NzEsMTgxLjgwODQzbC0yNS40NzMwMywyNi4zODA2MWMwLDAgLTMuOTY5MTgsLTAuODI3ODUgLTEuNjE1MzQsLTMuOTg0OTdjMi4zNTM4MywtMy4xNTcxMiAxOS42NTU4NiwtMjAuMjEyMTUgMTkuNjU1ODYsLTIwLjIxMjE1bC0xOS41OTY5NCwtMTIuMTgzMjFjMCwwIDE4LjQyNTUyLC0xNy41Nzg0MiAyMi44MzkxLC0yMC44MTAzOGMxLjgyOTkxLC0xLjM0IDMuNjMxODksMS40MjYyNiAzLjYzMTg5LDEuNDI2MjZsLTE2LjMwNzAzLDE5LjUzNzk3eiIgZmlsbD0iI2ZmZmZmZiIgc3Ryb2tlPSIjZmZmZmZmIi8+PC9nPjwvZz48Zz48Zz48cGF0aCBkPSJNMzA0LjExMjg3LDE4OC4wODU0YzAsMCAwLjAyNzgsLTEuNDc0MTUgMC4wNTMsLTIuODEwMjdjMC4wMjg4NCwtMS41Mjk0MSAtMi41NjM2MiwtNS43MTM1MyAtMi40OTQ2MSwtOS4zNzI3N2MwLjA4MDg4LC00LjI4ODY5IDIuODIyMjIsLTcuOTk4NjcgMi44MjIyMiwtNy45OTg2NyIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwMDAwIiBzdHJva2Utd2lkdGg9IjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxnIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2UtbGluZWNhcD0iYnV0dCI+PHBhdGggZD0iTTMwOS4zNjE1LDE2Mi45Njc5N2MwLjQ0MiwyLjUzOSAtMC4zNDIsNS40MzggLTIuNDQ1LDUuODI4Yy01LjY4LDEuMDU0IC03LjI5MywtNy40IC0zLjM0NiwtOS4wNjRjMi44MTgsLTEuMTg3IDUuMzA0LDAuNDM4IDUuNzkxLDMuMjM2eiIgZmlsbD0iI2ZmZmZmZiIvPjxwYXRoIGQ9Ik0zMDYuMjA4NDksMTY0LjYyMjk2YzAuNDQ3LC0wLjk4OCAxLjcwOSwtMS4zMTMgMi44MjIsLTAuNzI3YzEuMTExLDAuNTg2IDEuNjUxLDEuODYyIDEuMjA3LDIuODUxYy0wLjQ0NSwwLjk4OSAtMS43MDksMS4zMTMgLTIuODIsMC43MjdjLTEuMTEzLC0wLjU4NyAtMS42NTMsLTEuODYzIC0xLjIwOSwtMi44NTF6IiBmaWxsPSIjMDAwMDAwIi8+PHBhdGggZD0iTTMwOS4xMTc1LDE3MC40MjE5N2MtNy4yNjYsNC41NjQgLTEzLjI2MywtNi45MTUgLTcuMTgyLC0xMi4wODNjMS42ODcsLTEuNDM1IDQuNzYxLC0xLjM2NCA2LjU3MywtMC4yOTVjNC4xMDUsMi40MjcgNC44NTksOS43MDggMC42MDksMTIuMzc4ek0zMDkuMzYwNSwxNjIuOTY3OTdjLTAuNDg2LC0yLjc5OCAtMi45NzMsLTQuNDIzIC01Ljc5MSwtMy4yMzZjLTMuOTQ3LDEuNjY0IC0yLjMzNCwxMC4xMTggMy4zNDYsOS4wNjRjMi4xMDMsLTAuMzkgMi44ODcsLTMuMjg5IDIuNDQ1LC01LjgyOHoiIGZpbGw9IiMwMDAwMDAiLz48L2c+PC9nPjxnPjxwYXRoIGQ9Ik0yODguNDM3NjksMTc3LjM3NzE3YzAsMCAwLjAyNzgsLTEuNDc0MTUgMC4wNTMsLTIuODEwMjdjMC4wMjg4NSwtMS41Mjk0MSAtMi41NjM2MSwtNS43MTM1NCAtMi40OTQ2LC05LjM3Mjc4YzAuMDgwODgsLTQuMjg4NjggMi44MjIyMSwtNy45OTg2NiAyLjgyMjIxLC03Ljk5ODY2IiBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAwMDAiIHN0cm9rZS13aWR0aD0iNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGcgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1saW5lY2FwPSJidXR0Ij48cGF0aCBkPSJNMjk3LjM2NzI0LDE1MS4wNTk1NGMxLjI4MSwzLjA1MiAtMC4zMTIsNi4wMzkgLTIuODY5LDcuODk0Yy0yLjg2NiwyLjA3OCAtNi44NTQsMi42OSAtOC45NzksMC4xODZjLTIuMzM2LC0yLjc1NCAtMC42MzEsLTcuNDUyIDIuMjc0LC0xMC4xNDZjMi45NDQsLTIuNzI1IDcuOTY0LC0xLjc2MyA5LjU3NCwyLjA2NnoiIGZpbGw9IiNmZmZmZmYiLz48cGF0aCBkPSJNMjkyLjEzNDI0LDE1NC4zMzY1MmMwLjIzNywtMS40NiAxLjc2NCwtMi4zOSAzLjQwOCwtMi4wNzdjMS42NDYsMC4zMTQgMi43ODUsMS43NTIgMi41NDcsMy4yMTJjLTAuMjM4LDEuNDYgLTEuNzY1LDIuMzkgLTMuNDA4LDIuMDc2Yy0xLjY0NiwtMC4zMTMgLTIuNzg4LC0xLjc1IC0yLjU0NywtMy4yMTF6IiBmaWxsPSIjMDAwMDAwIi8+PHBhdGggZD0iTTI4Mi4zNzEyNCwxNTguNTM4NTJjLTIuNTk3LC02Ljg3IDMuNjA1LC0xNC4zNDIgMTAuMDg5LC0xMy40NGMyLjg1MywwLjM5NyA2LjM4MSwzLjA0MiA3LjE5OSw2LjE2YzIuOTQzLDExLjIzMiAtMTQuMTY2LDE1LjU0MyAtMTcuMjg4LDcuMjh6TTI5Ny4zNjUyNCwxNTEuMDU5NTRjLTEuNjA5LC0zLjgyOSAtNi42MjksLTQuNzkxIC05LjU3MywtMi4wNjZjLTIuOTA1LDIuNjk0IC00LjYxLDcuMzkyIC0yLjI3NCwxMC4xNDZjMi4xMjUsMi41MDQgNi4xMTQsMS44OTIgOC45NzksLTAuMTg2YzIuNTU3LC0xLjg1NSA0LjE1LC00Ljg0MiAyLjg2OCwtNy44OTR6IiBmaWxsPSIjMDAwMDAwIi8+PC9nPjwvZz48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiPjxwYXRoIGQ9Ik0yODEuNzc2NywxNzEuOTIwNTJjMTMuMTQ2NDksMCAyOS40Nzg5NCwxMS43MDgzMSAyOS40Nzg5NCwxNy45Nzk5MWMwLDYuMjcxNTkgLTE3Ljc1MTIxLDEzLjg3OTIzIC0zMC44OTc3MSwxMy44NzkyM2MtMTMuMTQ2NSwwIC0xNi43MDk5NywtNy42MDc2MyAtMTYuNzA5OTcsLTEzLjg3OTIzYzAsLTYuMjcxNiA0Ljk4MjI0LC0xNy45Nzk5MSAxOC4xMjg3NCwtMTcuOTc5OTF6IiBmaWxsPSIjZmZmY2IwIi8+PHBhdGggZD0iTTI2My45MDczNiwxODkuOTQyNTVjMCw2LjE3MjQ0IDMuNTA3MTMsMTMuNjU5NzggMTYuNDQ1NzYsMTMuNjU5NzhjMTIuOTM4NjQsMCAzMC40MDkxOSwtNy40ODczNCAzMC40MDkxOSwtMTMuNjU5NzhjMCwtNi4xNzI0NSAtMTYuMDc0MjEsLTE3LjY5NTYzIC0yOS4wMTI4NSwtMTcuNjk1NjNjLTEyLjkzODY1LDAgLTE3Ljg0MjEsMTEuNTIzMTkgLTE3Ljg0MjEsMTcuNjk1NjN6TTMxMy45NjQ2MiwxODcuNTE0MjVjMCwwLjcxMDY0IC0xLjg1Mjc3LDcuMDE2MTUgLTYuODIyODksMTAuNTIyMzJjLTMuODk3NzQsMi43NDk2NyAtMTQuNjk1Miw4LjIyNiAtMjQuMzk3NDYsOC43MzI5MWMtOS4zOTIzMiwwLjQ5MDczIC0xNy43MzQ3NywtMy45MTExNiAtMTkuMjAzMywtNS44OTI0OGMtNC45NjI2NCwtNi42OTU1MyAwLjcwOTk5LC0xOS42OTk3MyAzLjM2MTIzLC0yNC45NDM2M2MyLjg4MTU3LC01LjY5OTQ3IDE0Ljc5NTYzLC03LjUwNTI3IDE2Ljk5MzA1LC03LjUwNTI3YzUuNDM1NTMsMCAzMC4wNjkzNSwxMy42NTA2MiAzMC4wNjkzNSwxOS4wODYxNHoiIGZpbGw9IiMwMDAwMDAiLz48L2c+PC9nPjwvZz48L2c+PC9zdmc+PCEtLXJvdGF0aW9uQ2VudGVyOjY4LjgyNjUzMjc0ODE3MDQ6NDIuMTQwMDU1NTY5MjEwMjktLT4=";

  // ========== 2. CSS ==========
  var CSS = [
    'div[class*="monitor_monitor-container_"], .sc-monitor-root {',
    '  background-color: #ffffff !important;',
    '  border-color: #999999 !important;',
    '  color: #000000 !important;',
    '}',
    'div[class*="monitor_value_"], div[class*="monitor_large-value_"],',
    '.sc-monitor-value, .sc-monitor-large-value {',
    '  background-color: #7bd3ff !important;',
    '  color: #000000 !important;',
    '}',
    'div[class*="monitor_list-header_"], div[class*="monitor_list-footer_"],',
    '.sc-monitor-list-label, .sc-monitor-list-footer {',
    '  background-color: #ffffff !important;',
    '  color: #000000 !important;',
    '}',
    'div[class*="monitor_list-value_"], .sc-monitor-row-value-outer {',
    '  background-color: #7bd3ff !important;',
    '  color: #000000 !important;',
    '}',
    'div[class*="monitor_"] { color: #000000 !important; }',
    '#drift-logo-img {',
    '  height: 26px !important; width: auto !important;',
    '  margin: 0 10px 0 6px !important; vertical-align: middle !important;',
    '  object-fit: contain !important; align-self: center !important; flex-shrink: 0 !important;',
    '}',
    '[class*="library"] [data-id="driftstyles"],',
    '[class*="library"] [data-id="driftui"],',
    '[class*="library"] [data-id="driftblocks"] { display: none !important; }'
  ].join("\n");

  function injectStyles() {
    var el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement("style");
      el.id = STYLE_ID;
      document.head.appendChild(el);
    }
    el.textContent = CSS;
  }

  // ========== 3. Logo ==========
  function injectLogo() {
    if (document.getElementById(LOGO_ID)) return;
    var selectors = [
      '[class*="menu-bar_menu-bar_"]',
      '[class*="menu-bar_main-menu_"]',
      '[class*="menu-bar_"]'
    ];
    var menuBar = null;
    for (var i = 0; i < selectors.length; i++) {
      menuBar = document.querySelector(selectors[i]);
      if (menuBar) break;
    }
    if (!menuBar) return;
    var logo = document.createElement("img");
    logo.id = LOGO_ID;
    logo.src = assetUrl("drift-logo.svg");
    logo.alt = "Drift";
    logo.title = "Drift";
    logo.draggable = false;
    var children = Array.prototype.slice.call(menuBar.children);
    if (children.length >= 2) {
      menuBar.insertBefore(logo, children[children.length - 1]);
    } else {
      menuBar.appendChild(logo);
    }
  }

  // ========== 4. Control icons ==========
  function replaceControlIcons() {
    var map = {
      flag: assetUrl("green-flag.svg"),
      stop: assetUrl("stop.svg"),
      pause: assetUrl("pause.svg"),
      resume: assetUrl("resume.svg")
    };
    document.querySelectorAll("button, [role='button'], [class*='green-flag'], [class*='stop-all']").forEach(function (el) {
      var label = ((el.getAttribute("title") || "") + " " +
        (el.getAttribute("aria-label") || "") + " " +
        (el.className || "")).toLowerCase();
      var src = null;
      if (label.indexOf("flag") >= 0 || label.indexOf("green-flag") >= 0) src = map.flag;
      else if (label.indexOf("stop") >= 0) src = map.stop;
      else if (label.indexOf("pause") >= 0) src = map.pause;
      else if (label.indexOf("resume") >= 0) src = map.resume;
      if (src) {
        var img = el.querySelector("img");
        if (img && !img.dataset.driftReplaced) {
          img.src = src;
          img.dataset.driftReplaced = "1";
        }
      }
    });
  }

  // ========== 5. Starter costumes (BoltScratch pattern) ==========
  function b64ToU8(b64) {
    var bin = atob(b64);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function fetchSvgBytes(name, b64Fallback) {
    // Try multiple paths then fall back to embedded base64
    var paths = ASSET_CANDIDATES.map(function (p) { return p + name; });
    var i = 0;
    function next() {
      if (i >= paths.length) {
        return Promise.resolve(b64ToU8(b64Fallback).buffer);
      }
      var url = paths[i++];
      return fetch(url, { cache: "no-store" }).then(function (r) {
        if (!r.ok) throw new Error("missing " + url);
        return r.arrayBuffer();
      }).catch(function () { return next(); });
    }
    return next();
  }

  function driftReplaceStarterCostumes(vm) {
    try {
      if (!vm || !vm.runtime) return;
      if (window.__driftStarterDone) return;

      var targets = vm.runtime.targets || [];
      var sprite = null;
      for (var i = 0; i < targets.length; i++) {
        if (!targets[i].isStage) { sprite = targets[i]; break; }
      }
      if (!sprite) return;

      var storage = vm.runtime.storage;
      if (!storage || !storage.createAsset) return;

      Promise.all([
        fetchSvgBytes("Snail-a.svg", SNAIL_A_B64),
        fetchSvgBytes("Snail-b.svg", SNAIL_B_B64)
      ]).then(function (bufs) {
        var assetA = storage.createAsset(
          storage.AssetType.ImageVector,
          storage.DataFormat.SVG,
          new Uint8Array(bufs[0]),
          null,
          true
        );
        var assetB = storage.createAsset(
          storage.AssetType.ImageVector,
          storage.DataFormat.SVG,
          new Uint8Array(bufs[1]),
          null,
          true
        );

        function costumeFrom(asset, name) {
          return {
            name: name,
            dataFormat: "svg",
            asset: asset,
            bitmapResolution: 1,
            rotationCenterX: Math.floor((asset.size && asset.size[0] ? asset.size[0] : 100) / 2),
            rotationCenterY: Math.floor((asset.size && asset.size[1] ? asset.size[1] : 100) / 2)
          };
        }

        var c1 = costumeFrom(assetA, "costume1");
        var c2 = costumeFrom(assetB, "costume2");

        return vm.addCostume(assetA.assetId + ".svg", c1, sprite.id).then(function () {
          return vm.addCostume(assetB.assetId + ".svg", c2, sprite.id);
        }).then(function () {
          // Delete older costumes so only snails remain
          var n = 0;
          try { n = sprite.getCostumes().length; } catch (e) {
            try { n = sprite.sprite.costumes.length; } catch (e2) { n = 0; }
          }
          // We just added 2; delete from the front until 2 left
          while (n > 2) {
            try { vm.deleteCostume(0); } catch (e3) { break; }
            n--;
          }
          try {
            var cos = sprite.getCostumes();
            if (cos[0]) cos[0].name = "costume1";
            if (cos[1]) cos[1].name = "costume2";
          } catch (e4) {}
          try { sprite.setCostume(0); } catch (e5) {}
          window.__driftStarterDone = true;
          console.log("[Drift] starter costumes set to Snail-a / Snail-b");
        });
      }).catch(function (err) {
        console.warn("[Drift] starter costumes failed:", err);
        if (!window.__driftStarterRetry) {
          window.__driftStarterRetry = true;
          setTimeout(function () {
            window.__driftStarterDone = false;
            driftReplaceStarterCostumes(vm);
          }, 2000);
        }
      });
    } catch (e) {
      console.warn("[Drift] starter", e);
    }
  }

  function findVm() {
    if (window.vm && window.vm.runtime) return window.vm;
    if (window.Scratch && window.Scratch.vm) return window.Scratch.vm;
    try {
      var keys = Object.keys(window);
      for (var k = 0; k < keys.length; k++) {
        var val = window[keys[k]];
        if (val && val.runtime && typeof val.loadProject === "function") return val;
      }
    } catch (e) {}
    return null;
  }

  function tryCostumes() {
    var vm = findVm();
    if (vm) driftReplaceStarterCostumes(vm);
  }

  // ========== Main ==========
  function run() {
    injectStyles();
    injectLogo();
    replaceControlIcons();
    tryCostumes();
  }

  run();
  setTimeout(run, 500);
  setTimeout(run, 1500);
  setTimeout(run, 3000);
  setTimeout(run, 6000);

  // Hook VM events when available
  function hookVm() {
    var vm = findVm();
    if (!vm || !vm.runtime || vm.__driftHooks) return;
    vm.__driftHooks = true;
    window.vm = vm;
    vm.runtime.on("PROJECT_LOADED", function () {
      window.__driftStarterDone = false;
      setTimeout(tryCostumes, 300);
    });
    console.log("[Drift] VM hooks installed");
    tryCostumes();
  }
  setTimeout(hookVm, 1000);
  setTimeout(hookVm, 3000);
  setTimeout(hookVm, 6000);

  var obs = new MutationObserver(function () {
    injectLogo();
    replaceControlIcons();
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });

  window.addEventListener("load", run);
  window.DriftMod = { run: run, tryCostumes: tryCostumes };

  console.log("[Drift] mod loaded");
})();
