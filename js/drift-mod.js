/**
 * Drift Mod – TurboWarp built editor
 * Chunk/asset CDN fallback, icons (BoltScratch-style), logo left of settings,
 * Comic Sans logo, 1.x-ish theme CSS, snail costumes, monitor colors
 */
(function () {
  "use strict";

  // ===== 0. Chunk + static asset CDN fallback (run first) =====
  (function patchLoaders() {
    var CHUNK_CDN = "https://turbowarp.org/js/pentapod/";
    var ASSET_CDN = "https://turbowarp.org/static/assets/";
    var origCreate = document.createElement.bind(document);
    document.createElement = function (tag) {
      var el = origCreate(tag);
      var t = String(tag).toLowerCase();
      if (t === "script") {
        var desc = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src") ||
                   Object.getOwnPropertyDescriptor(HTMLElement.prototype, "src");
        if (desc && desc.set) {
          var cur = "";
          Object.defineProperty(el, "src", {
            configurable: true, enumerable: true,
            get: function () { return cur; },
            set: function (url) {
              cur = url;
              desc.set.call(el, url);
              el.addEventListener("error", function onErr() {
                el.removeEventListener("error", onErr);
                try {
                  var name = String(url).split("/").pop();
                  if (name && /\.js$/i.test(name) && String(url).indexOf("turbowarp.org") < 0) {
                    console.warn("[Drift] chunk CDN fallback:", name);
                    desc.set.call(el, CHUNK_CDN + name);
                  }
                } catch (e) {}
              });
            }
          });
        }
      }
      if (t === "img") {
        el.addEventListener("error", function onImgErr() {
          try {
            var src = el.getAttribute("src") || "";
            if (!src || src.indexOf("turbowarp.org") >= 0 || src.indexOf("data:") === 0) return;
            var m = src.match(/static\/assets\/([a-f0-9]+\.(?:svg|png|gif|jpg|jpeg|webp))/i);
            if (m) {
              el.removeEventListener("error", onImgErr);
              el.src = ASSET_CDN + m[1];
            }
          } catch (e) {}
        }, true);
      }
      return el;
    };

    // Also fix already-failed or relative asset URLs after load
    function rewriteBrokenAssets() {
      document.querySelectorAll("img").forEach(function (img) {
        var src = img.getAttribute("src") || "";
        var m = src.match(/static\/assets\/([a-f0-9]+\.(?:svg|png|gif|jpg))/i);
        if (m && img.naturalWidth === 0 && src.indexOf("turbowarp.org") < 0) {
          img.src = ASSET_CDN + m[1];
        }
      });
    }
    setTimeout(rewriteBrokenAssets, 2000);
    setTimeout(rewriteBrokenAssets, 5000);
  })();

  // ===== 1. Force addons (theme + shape + columns + collapsing) =====
  (function forceAddons() {
    var KEY = "tw:addons";
    try {
      var data = {};
      try { data = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
      var force = {
        "custom-block-shape": { enabled: true, settings: { shape: "2" } },
        "columns": { enabled: true },
        "editor-theme3": { enabled: true },
        "sprite-properties": { enabled: true },
        "load-extensions": { enabled: true },
        "editor-stage-left": { enabled: false },
        "editor-compact": { enabled: false }
      };
      Object.keys(force).forEach(function (id) {
        data[id] = Object.assign({}, data[id] || {}, force[id], { enabled: force[id].enabled });
      });
      localStorage.setItem(KEY, JSON.stringify(data));
      localStorage.setItem("drift:addonDefaultsV2", "1");
      console.log("[Drift] addons forced (theme3, shape 2.0, columns, sprite-properties)");
    } catch (e) {
      console.warn("[Drift] addon force failed", e);
    }
  })();

  var STYLE_ID = "drift-mod-styles";
  var LOGO_ID = "drift-logo-wrap";

  // Control icons as data URIs (BoltScratch approach)
  var DRIFT_ICONS = {
    flag: "data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSI0NC42MzMiIGhlaWdodD0iNTAiIHZpZXdCb3g9IjAsMCw0NC42MzMsNTAiPjxkZWZzPjxsaW5lYXJHcmFkaWVudCB4MT0iMjM5Ljk2NzAxIiB5MT0iMTU1LjgxNzM3IiB4Mj0iMjM5Ljk2NzAxIiB5Mj0iMjAzLjI2OTU0IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzhjZmYxOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhjZmYxOSIgc3RvcC1vcGFjaXR5PSIwIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTIxNy42NjcsLTE1NSkiPjxnIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIj48cGF0aCBkPSJNMjYyLjMsMTYwLjZ2MjUuMmMwLDAuNSAtMC4yLDEgLTAuNiwxLjJjLTMuMiwyLjggLTcuMiw0LjIgLTExLjMsNC4yYy00LjEsMCAtOC4xLC0xLjUgLTExLjMsLTQuMmMtMi42LC0yLjIgLTUuOCwtMy41IC05LjIsLTMuNWMtMy4xLDAgLTYuMSwxIC04LjYsM3YxNi43YzAsMSAtMC44LDEuOCAtMS44LDEuOGMtMSwwIC0xLjgsLTAuOCAtMS44LC0xLjh2LTQyLjZjMCwtMC44IDAuNSwtMS4zIDEsLTEuNmMzLjIsLTIuNiA3LC00IDExLC00YzQuMSwwIDguMiwxLjUgMTEuNCw0LjJjMi42LDIuMiA1LjgsMy40IDkuMiwzLjRjMy40LDAgNi42LC0xLjIgOS4yLC0zLjRjMC42LC0wLjQgMS4zLC0wLjUgMS45LC0wLjJjMC42LDAuMyAwLjksMC45IDAuOSwxLjZ6IiBmaWxsPSIjNTQ5YTEwIi8+PHBhdGggZD0iTTI2Mi4yNjcwMSwxNjEuMTMyMDFjMCwwIC0yOSwyMS43MzMwOSAtMzIuNCwyMS43MzMwOWMtMy4xLDAgLTEyLjIsLTIxLjczMzA5IC0xMi4yLC0yMS43MzMwOWMwLC0wLjc1OTIzIDAuNSwtMS4yMzM3NiAxLC0xLjUxODQ3YzMuMiwtMi40Njc1MSA3LC0zLjc5NjE3IDExLC0zLjc5NjE3YzQuMSwwIDguMiwxLjQyMzU3IDExLjQsMy45ODU5OGMyLjYsMi4wODc5IDUuOCwzLjIyNjc1IDkuMiwzLjIyNjc1YzMuNCwwIDYuNiwtMS4xMzg4NSA5LjIsLTMuMjI2NzVjMC42LC0wLjM3OTYyIDEuMywtMC40NzQ1MiAxLjksLTAuMTg5ODFjMC42LDAuMjg0NzEgMC45LDAuODU0MTQgMC45LDEuNTE4NDd6IiBmaWxsPSJ1cmwoI2NvbG9yLTEpIi8+PC9nPjwvZz48L3N2Zz48IS0tcm90YXRpb25DZW50ZXI6MjIuMzMyOTk1MDAwMDAwMDE6MjUtLT4=",
    stop: "data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSI1MCIgaGVpZ2h0PSI1MCIgdmlld0JveD0iMCwwLDUwLDUwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgeDE9IjIzOS44MDUyNSIgeTE9IjE1NS4yNzQ5OSIgeDI9IjIzOS44MDUyNSIgeTI9IjIwNC44ODU0OSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci0xIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNlZDlhOGYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNlZDlhOGYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0yMTUsLTE1NSkiPjxnIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIj48cGF0aCBkPSJNMjI5LjYsMjA1bC0xNC42LC0xNC42di0yMC44bDE0LjYsLTE0LjZoMjAuN2wxNC43LDE0LjZ2MjAuN2wtMTQuNiwxNC43eiIgZmlsbD0iI2VjNTAzYiIvPjxwYXRoIGQ9Ik0yMTUsMTY5Ljc2MTI1bDE0LjQ4NjI3LC0xNC40ODYyN2gyMC41Mzg3NWwxNC41ODU0OSwxNC40ODYyN3YyMC41Mzg3NXoiIGZpbGw9InVybCgjY29sb3ItMSkiLz48L2c+PC9nPjwvc3ZnPjwhLS1yb3RhdGlvbkNlbnRlcjoyNToyNS0tPg==",
    pause: "data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIzNi42NjA3NyIgaGVpZ2h0PSI1MC4zNjkyNiIgdmlld0JveD0iMCwwLDM2LjY2MDc3LDUwLjM2OTI2Ij48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMjIxLjY2OTYyLC0xNTQuODE1MzcpIj48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCI+PHBhdGggZD0iTTIyMS42Njk2MywxNTQuODE1MzdoMTMuMzMxMTl2NTAuMzY5MjZoLTEzLjMzMTE5eiIgZmlsbD0iI2ZmZDI0YiIvPjxwYXRoIGQ9Ik0yNDQuOTk5MjEsMTU0LjgxNTM3aDEzLjMzMTE5djUwLjM2OTI2aC0xMy4zMzExOXoiIGZpbGw9IiNmZmQyNGIiLz48ZyBmaWxsPSIjZmZkZTdhIj48cGF0aCBkPSJNMjIxLjY2OTYzLDE1Ni40NjQzaDEzLjMzMTE5YzAsMCAwLDEyLjE1OTUyIDAsMTkuMTk3NzdjMCw4LjU5OTc4IC0xMy4zMzExOSwtMi4yMjcyIC0xMy4zMzExOSwtMTAuNTc1NzJjMCwtMy45MTM1MSAwLC04LjYyMjA1IDAsLTguNjIyMDV6Ii8+PHBhdGggZD0iTTI0NC45OTkyMSwxNTYuNDY0M2gxMy4zMzExOWMwLDAgMCwxOS44Mjc3OCAwLDI4LjQwMjU3YzAsNy4wOTcwNCAtMTMuMzMxMTksMC42MjA5IC0xMy4zMzExOSwtNy44MzM5YzAsLTcuMzQwMDkgMCwtMjAuNTY4NjcgMCwtMjAuNTY4Njd6Ii8+PC9nPjwvZz48L2c+PC9zdmc+PCEtLXJvdGF0aW9uQ2VudGVyOjE4LjMzMDM3NTAwMDAwMDAwNDoyNS4xODQ2My0tPg==",
    resume: "data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIzOS45OTM1NyIgaGVpZ2h0PSI1MC4zNjkyNiIgdmlld0JveD0iMCwwLDM5Ljk5MzU3LDUwLjM2OTI2Ij48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMjIwLjAwMzIyLC0xNTQuODE1MzcpIj48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCI+PHBhdGggZD0iTTIyMC4wMDMyMywxNTQuODE1MzdsMzkuOTkzNTcsMjUuMTg0NjNsLTM5Ljk5MzU3LDI1LjE4NDYzeiIgZmlsbD0iI2ZmZDI0YiIvPjxwYXRoIGQ9Ik0yMjAuMDAzMjMsMTU2LjA1MjA4bDM5Ljk5MzU3LDIzLjk0NzkyYzAsMCAtMzkuOTkzNTcsLTEuOTIwNTMgLTM5Ljk5MzU3LC0xMC43NDQ4NWMwLC01LjQ0Mzc2IDAsLTEzLjIwMzA3IDAsLTEzLjIwMzA3eiIgZmlsbD0iI2ZmZGU3YSIvPjwvZz48L2c+PC9zdmc+PCEtLXJvdGF0aW9uQ2VudGVyOjE5Ljk5Njc3NTAwMDAwMDAxNDoyNS4xODQ2My0tPg=="
  };

  var LOGO_SVG = "<svg version=\"1.1\" xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" width=\"86.334\" height=\"148.5825\" viewBox=\"0,0,86.334,148.5825\"><defs><linearGradient x1=\"237.14243\" y1=\"118.35189\" x2=\"237.14243\" y2=\"239.73942\" gradientTransform=\"translate(-79.3327,58.79963) scale(0.39542,-0.39542)\" gradientUnits=\"userSpaceOnUse\" id=\"color-1\"><stop offset=\"0\" stop-color=\"#000000\"/><stop offset=\"1\" stop-color=\"#000000\" stop-opacity=\"0\"/></linearGradient><linearGradient x1=\"237.14243\" y1=\"118.35189\" x2=\"237.14243\" y2=\"239.73942\" gradientTransform=\"translate(-79.3327,58.79963) scale(0.39542,-0.39542)\" gradientUnits=\"userSpaceOnUse\" id=\"color-2\"><stop offset=\"0\" stop-color=\"#000000\"/><stop offset=\"1\" stop-color=\"#000000\" stop-opacity=\"0\"/></linearGradient><linearGradient x1=\"242.85133\" y1=\"120.25586\" x2=\"242.85133\" y2=\"241.64338\" gradientTransform=\"translate(-81.59016,59.5525) scale(0.39542,-0.39542)\" gradientUnits=\"userSpaceOnUse\" id=\"color-3\"><stop offset=\"0\" stop-color=\"#000000\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#000000\"/></linearGradient><linearGradient x1=\"242.85133\" y1=\"120.25586\" x2=\"242.85133\" y2=\"241.64338\" gradientTransform=\"translate(-81.59016,59.5525) scale(0.39542,-0.39542)\" gradientUnits=\"userSpaceOnUse\" id=\"color-4\"><stop offset=\"0\" stop-color=\"#000000\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#000000\"/></linearGradient><linearGradient x1=\"238.03983\" y1=\"137.67807\" x2=\"238.03983\" y2=\"221.01403\" gradientTransform=\"translate(-122.6666,91.30005) scale(0.57598,-0.57598)\" gradientUnits=\"userSpaceOnUse\" id=\"color-5\"><stop offset=\"0\" stop-color=\"#000000\"/><stop offset=\"1\" stop-color=\"#000000\" stop-opacity=\"0\"/></linearGradient><linearGradient x1=\"238.03983\" y1=\"137.67807\" x2=\"238.03983\" y2=\"221.01403\" gradientTransform=\"translate(-122.6666,91.30005) scale(0.57598,-0.57598)\" gradientUnits=\"userSpaceOnUse\" id=\"color-6\"><stop offset=\"0\" stop-color=\"#000000\"/><stop offset=\"1\" stop-color=\"#000000\" stop-opacity=\"0\"/></linearGradient><linearGradient x1=\"241.95913\" y1=\"138.98517\" x2=\"241.95913\" y2=\"222.32114\" gradientTransform=\"translate(-124.92406,92.05293) scale(0.57598,-0.57598)\" gradientUnits=\"userSpaceOnUse\" id=\"color-7\"><stop offset=\"0\" stop-color=\"#000000\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#000000\"/></linearGradient><linearGradient x1=\"241.95913\" y1=\"138.98517\" x2=\"241.95913\" y2=\"222.32114\" gradientTransform=\"translate(-124.92406,92.05293) scale(0.57598,-0.57598)\" gradientUnits=\"userSpaceOnUse\" id=\"color-8\"><stop offset=\"0\" stop-color=\"#000000\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#000000\"/></linearGradient></defs><g transform=\"translate(-198.09871,-116.30621)\"><g stroke-width=\"2\" stroke-miterlimit=\"10\" font-family=\"Comic Sans MS, Comic Sans, cursive, sans-serif\" font-weight=\"400\" font-size=\"40\"><g><text transform=\"translate(200.62765,148.70073) scale(2.52894,-2.52894)\" font-size=\"40\" xml:space=\"preserve\" fill=\"url(#color-1)\" stroke=\"url(#color-2)\"><tspan x=\"0\" dy=\"0\">D</tspan></text><text transform=\"translate(206.33663,150.60471) scale(2.52894,-2.52894)\" font-size=\"40\" xml:space=\"preserve\" fill=\"url(#color-3)\" stroke=\"url(#color-4)\"><tspan x=\"0\" dy=\"0\">D</tspan></text></g><g><text transform=\"translate(212.97008,158.51241) scale(1.73617,-1.73617)\" font-size=\"40\" xml:space=\"preserve\" fill=\"url(#color-5)\" stroke=\"url(#color-6)\"><tspan x=\"0\" dy=\"0\">D</tspan></text><text transform=\"translate(216.88941,159.81953) scale(1.73617,-1.73617)\" font-size=\"40\" xml:space=\"preserve\" fill=\"url(#color-7)\" stroke=\"url(#color-8)\"><tspan x=\"0\" dy=\"0\">D</tspan></text></g></g></g></svg><!--rotationCenter:41.90129118560793:63.69378898040773-->";

  var SNAIL_A_B64 = "PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIxMzcuNjUzMDYiIGhlaWdodD0iODQuMjgwMTEiIHZpZXdCb3g9IjAsMCwxMzcuNjUzMDYsODQuMjgwMTEiPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0xNzEuMTczNDcsLTEzNy44NTk5NSkiPjxnIHN0cm9rZS1taXRlcmxpbWl0PSIxMCI+PGc+PGcgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ij48cGF0aCBkPSJNMjU2Ljk3MjcsMjA1LjA1MTU1Yy05LjY5ODY5LDYuMTQ0NjUgLTI4LjE4Nzg0LDguOTY1MDIgLTI3LjM3MTYxLDEwLjMxMDMxYzAuMzU0NzgsMC41ODQ3NCAxOS4wOTI1NSwwLjE1MTE1IDM2LjM1Mjc4LC00Ljc1OTk3YzE1LjUyNDAxLC00LjQxNzExIDI5Ljc4MDA4LC0xMy4yNTY1NyAyOS42MzMzNCwtMTQuNTYyOGMtMC41MTk3NywtNC42MjY3OCAtMTcuNTI2MTIsLTguNDY5NDcgLTI4LjgwNDMxLC00LjIzMzkyYy01LjU2MDA4LDIuMDg4MSAtMC4xMTE1LDcuMTAxNzQgLTkuODEwMiwxMy4yNDYzOXpNMjI0LjIxMDIxLDIxOC4yNzUyMWMtNC42NDI2NiwtMC4yNjg2OSAzLjY3NTE4LC0zLjcxNDc4IDkuODUxMzQsLTYuNjE3MTdjNi4wMDQwNCwtMi44MjE1IDE2LjM5OTI4LC01LjIyMDkyIDIyLjQxODY0LC0xMC44Mjk2NmM0LjA1NDU1LC0zLjc3Nzk3IDMuNjI4NzEsLTExLjMwMDI1IDcuOTY5MTUsLTEyLjczOTEyYzEwLjc4NDI0LC0zLjU3NTAxIDIzLjA3NzA2LDAuNTYwNTYgMjkuMDMwMDYsMi4xODA5M2MyLjQyNDM1LDAuNjU5ODkgNi4yNzMzNyw0LjY1MDc0IDIuNjAwNDEsOC41NTE1NmMtNS4zNDYwMSw1LjY3NzY3IC0yMC42Njc1MywxMi4wMTY0NCAtMzAuMDM0NTQsMTQuNjg3MzFjLTE1LjgwMjU3LDQuNTA1ODggLTM3LjE5MjQsNS4wMzQ4MyAtNDEuODM1MDYsNC43NjYxNHoiIGZpbGw9IiMwMDAwMDAiLz48cGF0aCBkPSJNMjU2Ljk3MjcxLDIwNS4wNTE1NmM5LjY5ODcsLTYuMTQ0NjUgNC4yNTAxMiwtMTEuMTU4MjkgOS44MTAyLC0xMy4yNDYzOWMxMS4yNzgxOSwtNC4yMzU1NSAyOC4yODQ1NCwtMC4zOTI4NiAyOC44MDQzMSw0LjIzMzkyYzAuMTQ2NzQsMS4zMDYyMyAtMTQuMTA5MzIsMTAuMTQ1NjkgLTI5LjYzMzM0LDE0LjU2MjgxYy0xNy4yNjAyMyw0LjkxMTEzIC0zNS45OTgsNS4zNDQ3MSAtMzYuMzUyNzgsNC43NTk5N2MtMC44MTYyMywtMS4zNDUyOSAxNy42NzI5MiwtNC4xNjU2NiAyNy4zNzE2MiwtMTAuMzEwMzF6IiBmaWxsPSIjZmZmY2IwIi8+PC9nPjxnIHN0cm9rZS1saW5lY2FwPSJidXR0Ij48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCI+PHBhdGggZD0iTTE3Ni40MDA1NywxNzguOTAzMDdjMCwxLjU4ODMzIDQuMzQ2MDIsMTAuODY1MjEgMTAuNDQwODUsMTkuMDc2NTdjNy43NTYzMywxMC40NDk4NSAxNS4wMjY3OSwyMi4xMzIyOCAyMy45OTQxMiwyMi4xMzIyOGMyNi4yOTI3OSwwIDYwLjc3OTY3LC0yMC44NjggNjAuNzc5NjcsLTQxLjIwODg3YzAsLTIwLjM0MDg3IC0yMS4zMTQ1MiwtMzYuODMwNCAtNDcuNjA3MzIsLTM2LjgzMDRjLTI2LjI5MjgsMCAtNDcuNjA3MzEsMTYuNDg5NTMgLTQ3LjYwNzMxLDM2LjgzMDR6TTE3MS4yMTY5LDE3OC4zNTEzNmMyLjUxNjA3LC0yMy4yOTI5NCAzMC4zOTQxMiwtNDIuMzU2MzggNjEuNjEzMTcsLTQwLjM0NTY0YzEzLjU0MDgxLDAuODcyMTQgNDkuMzk0MTEsMjcuNDM4NzYgNDMuNTA0ODQsNDYuMTAzMTFjLTYuODcxOTcsMjEuNzc4NzMgLTQwLjA2Nzk1LDM2LjI5ODA5IC02MC4xOTYwMSwzNy45NzQ4OGMtMjYuODE5MDYsMS42NTc2MiAtNDYuMDAyMjQsLTMzLjczMTggLTQ0LjkyMiwtNDMuNzMyMzV6IiBmaWxsPSIjMDAwMDAwIi8+PHBhdGggZD0iTTE3Ni40MDA1OCwxNzguOTAzMDZjMCwtMjAuMzQwODcgMjEuMzE0NTEsLTM2LjgzMDQgNDcuNjA3MzIsLTM2LjgzMDRjMjYuMjkyOCwwIDQ3LjYwNzMxLDE2LjQ4OTUzIDQ3LjYwNzMxLDM2LjgzMDRjMCwyMC4zNDA4NyAtMzQuNDg2ODgsNDEuMjA4ODcgLTYwLjc3OTY3LDQxLjIwODg3Yy04Ljk2NzM0LDAgLTE2LjIzNzgsLTExLjY4MjQzIC0yMy45OTQxMiwtMjIuMTMyMjhjLTYuMDk0ODMsLTguMjExMzcgLTEwLjQ0MDg0LC0xNy40ODgyNCAtMTAuNDQwODQsLTE5LjA3NjU3eiIgZmlsbD0iI2FkOTA3MCIvPjxwYXRoIGQ9Ik0xODEuNTk2ODksMTc3LjczMzY5YzAsLTE4Ljc1OTgzIDE5LjY1Nzc4LC0zMy45Njc2NiA0My45MDY5MSwtMzMuOTY3NjZjMjQuMjQ5MTIsMCA0My45MDY5MiwxNS4yMDc4MyA0My45MDY5MiwzMy45Njc2NmMwLDE4Ljc1OTgzIC0zMS44MDYzLDM4LjAwNTggLTU2LjA1NTQyLDM4LjAwNThjLTguMjcwMzIsMCA1NS41NTI4NiwtMjkuNDE3MTkgNTEuMzg0MzUsLTM1LjcyNDIyYy0xNS4wNDg4OSwtMjIuNzY5MiAtMjguNjk4MzcsLTMwLjU5Njk5IC00MC4zODc5NiwtMzAuODczMjRjLTEyLjY0MDAyLC0wLjI5ODcxIC0yMi45ODg0OCw4LjIzMTk3IC0zMC4zMzY3OSwxNi4yNDkxM2MtMC45OTI4NiwxLjA4MzI0IDAuMTIyMjksMTQuOTk0MDkgNC42OTY1MSwyNS40NjM4M2MwLjk4ODgyLDIuMjYzMjcgMTAuNDk1MTUsNi44OTc4MyAxOS45NDU1NSw0LjkxMzU1YzcuMzU3NDEsLTEuNTQ0ODIgMjIuOTM3NTYsLTE2LjM4NzAzIDE3LjgxMzI4LC0yNS43NTM5N2MtMy4wMjQwOSwtNS41Mjc5MSAtMjIuOTc3NDUsLTIuMDg2NjcgLTIxLjc4MTA3LC00LjY3ODEyYzAuOTYxOSwtMi4wODM1NSAyNi43MzA3MywtMS41MTMxNyAyNy4yMzQ0MiwtMC41OTQxMWMzLjk2NDMyLDcuMjMzNDUgLTYuMTAxNjMsMzIuNDMzNjEgLTEyLjg0MTAxLDM2LjI1ODExYy04Ljk0OTI2LDUuMDc4NTcgLTE4LjA4MTUzLDguODYzODMgLTE4LjIzMjY0LDkuMDUxOThjLTIuNTYzMDYsMy4xOTExMiAtMTIuNDcwMjksLTUuMDg3MzIgLTE5LjYyMzc0LC0xNC43MjQ5M2MtNS42MjEwOSwtNy41NzMxMSAtOS42MjkzLC0xNi4xMjg5MiAtOS42MjkzLC0xNy41OTM3OXoiIGZpbGw9IiMwMDAwMDAiLz48L2c+PGcgc3Ryb2tlLXdpZHRoPSIxLjUiPjxwYXRoIGQ9Ik0yMzQuMDk4OTUsMTgxLjY4Nzc1bC0yNi4zNzc0NSwzMS4zODc1MmMwLDAgLTQuMTUwMDUsLTIuMTc3OTYgLTEuNzk2MjIsLTUuNjUyNzJjMi4zNTM4NCwtMy40NzQ3NyAxOS44MzY3NCwtMjAuOTc4OTggMTkuODM2NzQsLTIwLjk3ODk4bC0xOS41OTY5NCwtMTMuNDA5MDJjMCwwIDE4LjQyNTUyLC0xOS4zNDcwNiAyMi44MzkxLC0yMi45MDQyMWMxLjgyOTkxLC0xLjQ3NDgyIDMuNjMxODksMS41Njk3NyAzLjYzMTg5LDEuNTY5NzdsLTE2LjMwNzAzLDIxLjUwMzc3eiIgZmlsbD0iIzAwMDAwMCIgc3Ryb2tlPSIjMDAwMDAwIi8+PHBhdGggZD0iTTIzMi40NzEsMTgxLjgwODQzbC0yNS40NzMwMywyNi4zODA2MWMwLDAgLTMuOTY5MTgsLTAuODI3ODUgLTEuNjE1MzQsLTMuOTg0OTdjMi4zNTM4MywtMy4xNTcxMiAxOS42NTU4NiwtMjAuMjEyMTUgMTkuNjU1ODYsLTIwLjIxMjE1bC0xOS41OTY5NCwtMTIuMTgzMjFjMCwwIDE4LjQyNTUyLC0xNy41Nzg0MiAyMi44MzkxLC0yMC44MTAzOGMxLjgyOTkxLC0xLjM0IDMuNjMxODksMS40MjYyNiAzLjYzMTg5LDEuNDI2MjZsLTE2LjMwNzAzLDE5LjUzNzk3eiIgZmlsbD0iI2ZmZmZmZiIgc3Ryb2tlPSIjZmZmZmZmIi8+PC9nPjwvZz48Zz48Zz48cGF0aCBkPSJNMjk4Ljk3NDc4LDE4OS4yMjc3NWMwLDAgMC4wMjc4LC0xLjQ3NDE1IDAuMDUzLC0yLjgxMDI3YzAuMDI4ODQsLTEuNTI5NDEgLTIuNTYzNjIsLTUuNzEzNTMgLTIuNDk0NjEsLTkuMzcyNzdjMC4wODA4OCwtNC4yODg2OSAyLjgyMjIyLC03Ljk5ODY3IDIuODIyMjIsLTcuOTk4NjciIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzAwMDAwMCIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiPjxwYXRoIGQ9Ik0zMDQuMjIzNDEsMTY0LjExMDMyYzAuNDQyLDIuNTM5IC0wLjM0Miw1LjQzOCAtMi40NDUsNS44MjhjLTUuNjgsMS4wNTQgLTcuMjkzLC03LjQgLTMuMzQ2LC05LjA2NGMyLjgxOCwtMS4xODcgNS4zMDQsMC40MzggNS43OTEsMy4yMzZ6IiBmaWxsPSIjZmZmZmZmIi8+PHBhdGggZD0iTTMwMS4wNzA0LDE2NS43NjUzMWMwLjQ0NywtMC45ODggMS43MDksLTEuMzEzIDIuODIyLC0wLjcyN2MxLjExMSwwLjU4NiAxLjY1MSwxLjg2MiAxLjIwNywyLjg1MWMtMC40NDUsMC45ODkgLTEuNzA5LDEuMzEzIC0yLjgyLDAuNzI3Yy0xLjExMywtMC41ODcgLTEuNjUzLC0xLjg2MyAtMS4yMDksLTIuODUxeiIgZmlsbD0iIzAwMDAwMCIvPjxwYXRoIGQ9Ik0zMDMuOTc5NDEsMTcxLjU2NDMyYy03LjI2Niw0LjU2NCAtMTMuMjYzLC02LjkxNSAtNy4xODIsLTEyLjA4M2MxLjY4NywtMS40MzUgNC43NjEsLTEuMzY0IDYuNTczLC0wLjI5NWM0LjEwNSwyLjQyNyA0Ljg1OSw5LjcwOCAwLjYwOSwxMi4zNzh6TTMwNC4yMjI0MSwxNjQuMTEwMzJjLTAuNDg2LC0yLjc5OCAtMi45NzMsLTQuNDIzIC01Ljc5MSwtMy4yMzZjLTMuOTQ3LDEuNjY0IC0yLjMzNCwxMC4xMTggMy4zNDYsOS4wNjRjMi4xMDMsLTAuMzkgMi44ODcsLTMuMjg5IDIuNDQ1LC01LjgyOHoiIGZpbGw9IiMwMDAwMDAiLz48L2c+PC9nPjxnPjxwYXRoIGQ9Ik0yODMuMjk5NiwxNzguNTE5NTJjMCwwIDAuMDI3OCwtMS40NzQxNSAwLjA1MywtMi44MTAyN2MwLjAyODg1LC0xLjUyOTQxIC0yLjU2MzYxLC01LjcxMzU0IC0yLjQ5NDYsLTkuMzcyNzhjMC4wODA4OCwtNC4yODg2OCAyLjgyMjIxLC03Ljk5ODY2IDIuODIyMjEsLTcuOTk4NjYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzAwMDAwMCIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiPjxwYXRoIGQ9Ik0yOTIuMjI5MTUsMTUyLjIwMTg5YzEuMjgxLDMuMDUyIC0wLjMxMiw2LjAzOSAtMi44NjksNy44OTRjLTIuODY2LDIuMDc4IC02Ljg1NCwyLjY5IC04Ljk3OSwwLjE4NmMtMi4zMzYsLTIuNzU0IC0wLjYzMSwtNy40NTIgMi4yNzQsLTEwLjE0NmMyLjk0NCwtMi43MjUgNy45NjQsLTEuNzYzIDkuNTc0LDIuMDY2eiIgZmlsbD0iI2ZmZmZmZiIvPjxwYXRoIGQ9Ik0yODYuOTk2MTUsMTU1LjQ3ODg3YzAuMjM3LC0xLjQ2IDEuNzY0LC0yLjM5IDMuNDA4LC0yLjA3N2MxLjY0NiwwLjMxNCAyLjc4NSwxLjc1MiAyLjU0NywzLjIxMmMtMC4yMzgsMS40NiAtMS43NjUsMi4zOSAtMy40MDgsMi4wNzZjLTEuNjQ2LC0wLjMxMyAtMi43ODgsLTEuNzUgLTIuNTQ3LC0zLjIxMXoiIGZpbGw9IiMwMDAwMDAiLz48cGF0aCBkPSJNMjc3LjIzMzE1LDE1OS42ODA4N2MtMi41OTcsLTYuODcgMy42MDUsLTE0LjM0MiAxMC4wODksLTEzLjQ0YzIuODUzLDAuMzk3IDYuMzgxLDMuMDQyIDcuMTk5LDYuMTZjMi45NDMsMTEuMjMyIC0xNC4xNjYsMTUuNTQzIC0xNy4yODgsNy4yOHpNMjkyLjIyNzE1LDE1Mi4yMDE4OWMtMS42MDksLTMuODI5IC02LjYyOSwtNC43OTEgLTkuNTczLC0yLjA2NmMtMi45MDUsMi42OTQgLTQuNjEsNy4zOTIgLTIuMjc0LDEwLjE0NmMyLjEyNSwyLjUwNCA2LjExNCwxLjg5MiA4Ljk3OSwtMC4xODZjMi41NTcsLTEuODU1IDQuMTUsLTQuODQyIDIuODY4LC03Ljg5NHoiIGZpbGw9IiMwMDAwMDAiLz48L2c+PC9nPjxnIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCI+PHBhdGggZD0iTTI3Ni42Mzg2MSwxNzMuMDYyODdjMTMuMTQ2NDksMCAyOS40Nzg5NCwxMS43MDgzMSAyOS40Nzg5NCwxNy45Nzk5MWMwLDYuMjcxNTkgLTE3Ljc1MTIxLDEzLjg3OTIzIC0zMC44OTc3MSwxMy44NzkyM2MtMTMuMTQ2NSwwIC0xNi43MDk5NywtNy42MDc2MyAtMTYuNzA5OTcsLTEzLjg3OTIzYzAsLTYuMjcxNiA0Ljk4MjI0LC0xNy45Nzk5MSAxOC4xMjg3NCwtMTcuOTc5OTF6IiBmaWxsPSIjZmZmY2IwIi8+PHBhdGggZD0iTTI1OC43NjkyNywxOTEuMDg0OWMwLDYuMTcyNDQgMy41MDcxMywxMy42NTk3OCAxNi40NDU3NiwxMy42NTk3OGMxMi45Mzg2NCwwIDMwLjQwOTE5LC03LjQ4NzM0IDMwLjQwOTE5LC0xMy42NTk3OGMwLC02LjE3MjQ1IC0xNi4wNzQyMSwtMTcuNjk1NjMgLTI5LjAxMjg1LC0xNy42OTU2M2MtMTIuOTM4NjUsMCAtMTcuODQyMSwxMS41MjMxOSAtMTcuODQyMSwxNy42OTU2M3pNMzA4LjgyNjUzLDE4OC42NTY2YzAsMC43MTA2NCAtMS44NTI3Nyw3LjAxNjE1IC02LjgyMjg5LDEwLjUyMjMyYy0zLjg5Nzc0LDIuNzQ5NjcgLTE0LjY5NTIsOC4yMjYgLTI0LjM5NzQ2LDguNzMyOTFjLTkuMzkyMzIsMC40OTA3MyAtMTcuNzM0NzcsLTMuOTExMTYgLTE5LjIwMzMsLTUuODkyNDhjLTQuOTYyNjQsLTYuNjk1NTMgMC43MDk5OSwtMTkuNjk5NzMgMy4zNjEyMywtMjQuOTQzNjNjMi44ODE1NywtNS42OTk0NyAxNC43OTU2MywtNy41MDUyNyAxNi45OTMwNSwtNy41MDUyN2M1LjQzNTUzLDAgMzAuMDY5MzUsMTMuNjUwNjIgMzAuMDY5MzUsMTkuMDg2MTR6IiBmaWxsPSIjMDAwMDAwIi8+PC9nPjwvZz48L2c+PC9nPjwvZz48L3N2Zz48IS0tcm90YXRpb25DZW50ZXI6NjguODI2NTMxMzc0MDg1MjI6NDIuMTQwMDUzMTAwNTIxNDEtLT4=";
  var SNAIL_B_B64 = "PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIxNDIuNzkxMTUiIGhlaWdodD0iODQuMjgwMTEiIHZpZXdCb3g9IjAsMCwxNDIuNzkxMTUsODQuMjgwMTEiPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0xNzEuMTczNDcsLTEzNy44NTk5NCkiPjxnIHN0cm9rZS1taXRlcmxpbWl0PSIxMCI+PGcgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ij48cGF0aCBkPSJNMjQ4LjAyODYxLDIwNS44MTMxNGMtOS42OTg2OSw2LjE0NDY1IC0yOC4xODc4NCw4Ljk2NTAyIC0yNy4zNzE2MSwxMC4zMTAzMWMwLjM1NDc4LDAuNTg0NzQgMTkuMDkyNTUsMC4xNTExNSAzNi4zNTI3OCwtNC43NTk5N2MxNS41MjQwMSwtNC40MTcxMSAyOS43ODAwOCwtMTMuMjU2NTcgMjkuNjMzMzQsLTE0LjU2MjhjLTAuNTE5NzcsLTQuNjI2NzggLTE3LjUyNjEyLC04LjQ2OTQ3IC0yOC44MDQzMSwtNC4yMzM5MmMtNS41NjAwOCwyLjA4ODEgLTAuMTExNSw3LjEwMTc0IC05LjgxMDIsMTMuMjQ2Mzl6TTIxNS4yNjYxMiwyMTkuMDM2OGMtNC42NDI2NiwtMC4yNjg2OSAzLjY3NTE4LC0zLjcxNDc4IDkuODUxMzQsLTYuNjE3MTdjNi4wMDQwNCwtMi44MjE1IDE2LjM5OTI4LC01LjIyMDkyIDIyLjQxODY0LC0xMC44Mjk2NmM0LjA1NDU1LC0zLjc3Nzk3IDMuNjI4NzEsLTExLjMwMDI1IDcuOTY5MTUsLTEyLjczOTEyYzEwLjc4NDI0LC0zLjU3NTAxIDIzLjA3NzA2LDAuNTYwNTYgMjkuMDMwMDYsMi4xODA5M2MyLjQyNDM1LDAuNjU5ODkgNi4yNzMzNyw0LjY1MDc0IDIuNjAwNDEsOC41NTE1NmMtNS4zNDYwMSw1LjY3NzY3IC0yMC42Njc1MywxMi4wMTY0NCAtMzAuMDM0NTQsMTQuNjg3MzFjLTE1LjgwMjU3LDQuNTA1ODggLTM3LjE5MjQsNS4wMzQ4MyAtNDEuODM1MDYsNC43NjYxNHoiIGZpbGw9IiMwMDAwMDAiLz48cGF0aCBkPSJNMjQ4LjAyODYyLDIwNS44MTMxNWM5LjY5ODcsLTYuMTQ0NjUgNC4yNTAxMiwtMTEuMTU4MjkgOS44MTAyLC0xMy4yNDYzOWMxMS4yNzgxOSwtNC4yMzU1NSAyOC4yODQ1NCwtMC4zOTI4NiAyOC44MDQzMSw0LjIzMzkyYzAuMTQ2NzQsMS4zMDYyMyAtMTQuMTA5MzIsMTAuMTQ1NjkgLTI5LjYzMzM0LDE0LjU2MjgxYy0xNy4yNjAyMyw0LjkxMTEzIC0zNS45OTgsNS4zNDQ3MSAtMzYuMzUyNzgsNC43NTk5N2MtMC44MTYyMywtMS4zNDUyOSAxNy42NzI5MiwtNC4xNjU2NiAyNy4zNzE2MiwtMTAuMzEwMzF6IiBmaWxsPSIjZmZmY2IwIi8+PC9nPjxnIHN0cm9rZS1saW5lY2FwPSJidXR0Ij48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCI+PHBhdGggZD0iTTE3Ni40MDA1NywxNzguOTAzMDdjMCwxLjU4ODMzIDQuMzQ2MDIsMTAuODY1MjEgMTAuNDQwODUsMTkuMDc2NTdjNy43NTYzMywxMC40NDk4NSAxNS4wMjY3OSwyMi4xMzIyOCAyMy45OTQxMiwyMi4xMzIyOGMyNi4yOTI3OSwwIDYwLjc3OTY3LC0yMC44NjggNjAuNzc5NjcsLTQxLjIwODg3YzAsLTIwLjM0MDg3IC0yMS4zMTQ1MiwtMzYuODMwNCAtNDcuNjA3MzIsLTM2LjgzMDRjLTI2LjI5MjgsMCAtNDcuNjA3MzEsMTYuNDg5NTMgLTQ3LjYwNzMxLDM2LjgzMDR6TTE3MS4yMTY5LDE3OC4zNTEzNmMyLjUxNjA3LC0yMy4yOTI5NCAzMC4zOTQxMiwtNDIuMzU2MzggNjEuNjEzMTcsLTQwLjM0NTY0YzEzLjU0MDgxLDAuODcyMTQgNDkuMzk0MTEsMjcuNDM4NzYgNDMuNTA0ODQsNDYuMTAzMTFjLTYuODcxOTcsMjEuNzc4NzMgLTQwLjA2Nzk1LDM2LjI5ODA5IC02MC4xOTYwMSwzNy45NzQ4OGMtMjYuODE5MDYsMS42NTc2MiAtNDYuMDAyMjQsLTMzLjczMTggLTQ0LjkyMiwtNDMuNzMyMzV6IiBmaWxsPSIjMDAwMDAwIi8+PHBhdGggZD0iTTE3Ni40MDA1OCwxNzguOTAzMDZjMCwtMjAuMzQwODcgMjEuMzE0NTEsLTM2LjgzMDQgNDcuNjA3MzIsLTM2LjgzMDRjMjYuMjkyOCwwIDQ3LjYwNzMxLDE2LjQ4OTUzIDQ3LjYwNzMxLDM2LjgzMDRjMCwyMC4zNDA4NyAtMzQuNDg2ODgsNDEuMjA4ODcgLTYwLjc3OTY3LDQxLjIwODg3Yy04Ljk2NzM0LDAgLTE2LjIzNzgsLTExLjY4MjQzIC0yMy45OTQxMiwtMjIuMTMyMjhjLTYuMDk0ODMsLTguMjExMzcgLTEwLjQ0MDg0LC0xNy40ODgyNCAtMTAuNDQwODQsLTE5LjA3NjU3eiIgZmlsbD0iI2FkOTA3MCIvPjxwYXRoIGQ9Ik0xODEuNTk2ODksMTc3LjczMzY5YzAsLTE4Ljc1OTgzIDE5LjY1Nzc4LC0zMy45Njc2NiA0My45MDY5MSwtMzMuOTY3NjZjMjQuMjQ5MTIsMCA0My45MDY5MiwxNS4yMDc4MyA0My45MDY5MiwzMy45Njc2NmMwLDE4Ljc1OTgzIC0zMS44MDYzLDM4LjAwNTggLTU2LjA1NTQyLDM4LjAwNThjLTguMjcwMzIsMCA1NS41NTI4NiwtMjkuNDE3MTkgNTEuMzg0MzUsLTM1LjcyNDIyYy0xNS4wNDg4OSwtMjIuNzY5MiAtMjguNjk4MzcsLTMwLjU5Njk5IC00MC4zODc5NiwtMzAuODczMjRjLTEyLjY0MDAyLC0wLjI5ODcxIC0yMi45ODg0OCw4LjIzMTk3IC0zMC4zMzY3OSwxNi4yNDkxM2MtMC45OTI4NiwxLjA4MzI0IDAuMTIyMjksMTQuOTk0MDkgNC42OTY1MSwyNS40NjM4M2MwLjk4ODgyLDIuMjYzMjcgMTAuNDk1MTUsNi44OTc4MyAxOS45NDU1NSw0LjkxMzU1YzcuMzU3NDEsLTEuNTQ0ODIgMjIuOTM3NTYsLTE2LjM4NzAzIDE3LjgxMzI4LC0yNS43NTM5N2MtMy4wMjQwOSwtNS41Mjc5MSAtMjIuOTc3NDUsLTIuMDg2NjcgLTIxLjc4MTA3LC00LjY3ODEyYzAuOTYxOSwtMi4wODM1NSAyNi43MzA3MywtMS41MTMxNyAyNy4yMzQ0MiwtMC41OTQxMWMzLjk2NDMyLDcuMjMzNDUgLTYuMTAxNjMsMzIuNDMzNjEgLTEyLjg0MTAxLDM2LjI1ODExYy04Ljk0OTI2LDUuMDc4NTcgLTE4LjA4MTUzLDguODYzODMgLTE4LjIzMjY0LDkuMDUxOThjLTIuNTYzMDYsMy4xOTExMiAtMTIuNDcwMjksLTUuMDg3MzIgLTE5LjYyMzc0LC0xNC43MjQ5M2MtNS42MjEwOSwtNy41NzMxMSAtOS42MjkzLC0xNi4xMjg5MiAtOS42MjkzLC0xNy41OTM3OXoiIGZpbGw9IiMwMDAwMDAiLz48L2c+PGcgc3Ryb2tlLXdpZHRoPSIxLjUiPjxwYXRoIGQ9Ik0yMzQuMDk4OTUsMTgxLjY4Nzc1bC0yNi4zNzc0NSwzMS4zODc1MmMwLDAgLTQuMTUwMDUsLTIuMTc3OTYgLTEuNzk2MjIsLTUuNjUyNzJjMi4zNTM4NCwtMy40NzQ3NyAxOS44MzY3NCwtMjAuOTc4OTggMTkuODM2NzQsLTIwLjk3ODk4bC0xOS41OTY5NCwtMTMuNDA5MDJjMCwwIDE4LjQyNTUyLC0xOS4zNDcwNiAyMi44MzkxLC0yMi45MDQyMWMxLjgyOTkxLC0xLjQ3NDgyIDMuNjMxODksMS41Njk3NyAzLjYzMTg5LDEuNTY5NzdsLTE2LjMwNzAzLDIxLjUwMzc3eiIgZmlsbD0iIzAwMDAwMCIgc3Ryb2tlPSIjMDAwMDAwIi8+PHBhdGggZD0iTTIzMi40NzEsMTgxLjgwODQzbC0yNS40NzMwMywyNi4zODA2MWMwLDAgLTMuOTY5MTgsLTAuODI3ODUgLTEuNjE1MzQsLTMuOTg0OTdjMi4zNTM4MywtMy4xNTcxMiAxOS42NTU4NiwtMjAuMjEyMTUgMTkuNjU1ODYsLTIwLjIxMjE1bC0xOS41OTY5NCwtMTIuMTgzMjFjMCwwIDE4LjQyNTUyLC0xNy41Nzg0MiAyMi44MzkxLC0yMC44MTAzOGMxLjgyOTkxLC0xLjM0IDMuNjMxODksMS40MjYyNiAzLjYzMTg5LDEuNDI2MjZsLTE2LjMwNzAzLDE5LjUzNzk3eiIgZmlsbD0iI2ZmZmZmZiIgc3Ryb2tlPSIjZmZmZmZmIi8+PC9nPjwvZz48Zz48Zz48cGF0aCBkPSJNMzA0LjExMjg3LDE4OC4wODU0YzAsMCAwLjAyNzgsLTEuNDc0MTUgMC4wNTMsLTIuODEwMjdjMC4wMjg4NCwtMS41Mjk0MSAtMi41NjM2MiwtNS43MTM1MyAtMi40OTQ2MSwtOS4zNzI3N2MwLjA4MDg4LC00LjI4ODY5IDIuODIyMjIsLTcuOTk4NjcgMi44MjIyMiwtNy45OTg2NyIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwMDAwIiBzdHJva2Utd2lkdGg9IjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxnIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2UtbGluZWNhcD0iYnV0dCI+PHBhdGggZD0iTTMwOS4zNjE1LDE2Mi45Njc5N2MwLjQ0MiwyLjUzOSAtMC4zNDIsNS40MzggLTIuNDQ1LDUuODI4Yy01LjY4LDEuMDU0IC03LjI5MywtNy40IC0zLjM0NiwtOS4wNjRjMi44MTgsLTEuMTg3IDUuMzA0LDAuNDM4IDUuNzkxLDMuMjM2eiIgZmlsbD0iI2ZmZmZmZiIvPjxwYXRoIGQ9Ik0zMDYuMjA4NDksMTY0LjYyMjk2YzAuNDQ3LC0wLjk4OCAxLjcwOSwtMS4zMTMgMi44MjIsLTAuNzI3YzEuMTExLDAuNTg2IDEuNjUxLDEuODYyIDEuMjA3LDIuODUxYy0wLjQ0NSwwLjk4OSAtMS43MDksMS4zMTMgLTIuODIsMC43MjdjLTEuMTEzLC0wLjU4NyAtMS42NTMsLTEuODYzIC0xLjIwOSwtMi44NTF6IiBmaWxsPSIjMDAwMDAwIi8+PHBhdGggZD0iTTMwOS4xMTc1LDE3MC40MjE5N2MtNy4yNjYsNC41NjQgLTEzLjI2MywtNi45MTUgLTcuMTgyLC0xMi4wODNjMS42ODcsLTEuNDM1IDQuNzYxLC0xLjM2NCA2LjU3MywtMC4yOTVjNC4xMDUsMi40MjcgNC44NTksOS43MDggMC42MDksMTIuMzc4ek0zMDkuMzYwNSwxNjIuOTY3OTdjLTAuNDg2LC0yLjc5OCAtMi45NzMsLTQuNDIzIC01Ljc5MSwtMy4yMzZjLTMuOTQ3LDEuNjY0IC0yLjMzNCwxMC4xMTggMy4zNDYsOS4wNjRjMi4xMDMsLTAuMzkgMi44ODcsLTMuMjg5IDIuNDQ1LC01LjgyOHoiIGZpbGw9IiMwMDAwMDAiLz48L2c+PC9nPjxnPjxwYXRoIGQ9Ik0yODguNDM3NjksMTc3LjM3NzE3YzAsMCAwLjAyNzgsLTEuNDc0MTUgMC4wNTMsLTIuODEwMjdjMC4wMjg4NSwtMS41Mjk0MSAtMi41NjM2MSwtNS43MTM1NCAtMi40OTQ2LC05LjM3Mjc4YzAuMDgwODgsLTQuMjg4NjggMi44MjIyMSwtNy45OTg2NiAyLjgyMjIxLC03Ljk5ODY2IiBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAwMDAiIHN0cm9rZS13aWR0aD0iNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGcgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1saW5lY2FwPSJidXR0Ij48cGF0aCBkPSJNMjk3LjM2NzI0LDE1MS4wNTk1NGMxLjI4MSwzLjA1MiAtMC4zMTIsNi4wMzkgLTIuODY5LDcuODk0Yy0yLjg2NiwyLjA3OCAtNi44NTQsMi42OSAtOC45NzksMC4xODZjLTIuMzM2LC0yLjc1NCAtMC42MzEsLTcuNDUyIDIuMjc0LC0xMC4xNDZjMi45NDQsLTIuNzI1IDcuOTY0LC0xLjc2MyA5LjU3NCwyLjA2NnoiIGZpbGw9IiNmZmZmZmYiLz48cGF0aCBkPSJNMjkyLjEzNDI0LDE1NC4zMzY1MmMwLjIzNywtMS40NiAxLjc2NCwtMi4zOSAzLjQwOCwtMi4wNzdjMS42NDYsMC4zMTQgMi43ODUsMS43NTIgMi41NDcsMy4yMTJjLTAuMjM4LDEuNDYgLTEuNzY1LDIuMzkgLTMuNDA4LDIuMDc2Yy0xLjY0NiwtMC4zMTMgLTIuNzg4LC0xLjc1IC0yLjU0NywtMy4yMTF6IiBmaWxsPSIjMDAwMDAwIi8+PHBhdGggZD0iTTI4Mi4zNzEyNCwxNTguNTM4NTJjLTIuNTk3LC02Ljg3IDMuNjA1LC0xNC4zNDIgMTAuMDg5LC0xMy40NGMyLjg1MywwLjM5NyA2LjM4MSwzLjA0MiA3LjE5OSw2LjE2YzIuOTQzLDExLjIzMiAtMTQuMTY2LDE1LjU0MyAtMTcuMjg4LDcuMjh6TTI5Ny4zNjUyNCwxNTEuMDU5NTRjLTEuNjA5LC0zLjgyOSAtNi42MjksLTQuNzkxIC05LjU3MywtMi4wNjZjLTIuOTA1LDIuNjk0IC00LjYxLDcuMzkyIC0yLjI3NCwxMC4xNDZjMi4xMjUsMi41MDQgNi4xMTQsMS44OTIgOC45NzksLTAuMTg2YzIuNTU3LC0xLjg1NSA0LjE1LC00Ljg0MiAyLjg2OCwtNy44OTR6IiBmaWxsPSIjMDAwMDAwIi8+PC9nPjwvZz48ZyBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiPjxwYXRoIGQ9Ik0yODEuNzc2NywxNzEuOTIwNTJjMTMuMTQ2NDksMCAyOS40Nzg5NCwxMS43MDgzMSAyOS40Nzg5NCwxNy45Nzk5MWMwLDYuMjcxNTkgLTE3Ljc1MTIxLDEzLjg3OTIzIC0zMC44OTc3MSwxMy44NzkyM2MtMTMuMTQ2NSwwIC0xNi43MDk5NywtNy42MDc2MyAtMTYuNzA5OTcsLTEzLjg3OTIzYzAsLTYuMjcxNiA0Ljk4MjI0LC0xNy45Nzk5MSAxOC4xMjg3NCwtMTcuOTc5OTF6IiBmaWxsPSIjZmZmY2IwIi8+PHBhdGggZD0iTTI2My45MDczNiwxODkuOTQyNTVjMCw2LjE3MjQ0IDMuNTA3MTMsMTMuNjU5NzggMTYuNDQ1NzYsMTMuNjU5NzhjMTIuOTM4NjQsMCAzMC40MDkxOSwtNy40ODczNCAzMC40MDkxOSwtMTMuNjU5NzhjMCwtNi4xNzI0NSAtMTYuMDc0MjEsLTE3LjY5NTYzIC0yOS4wMTI4NSwtMTcuNjk1NjNjLTEyLjkzODY1LDAgLTE3Ljg0MjEsMTEuNTIzMTkgLTE3Ljg0MjEsMTcuNjk1NjN6TTMxMy45NjQ2MiwxODcuNTE0MjVjMCwwLjcxMDY0IC0xLjg1Mjc3LDcuMDE2MTUgLTYuODIyODksMTAuNTIyMzJjLTMuODk3NzQsMi43NDk2NyAtMTQuNjk1Miw4LjIyNiAtMjQuMzk3NDYsOC43MzI5MWMtOS4zOTIzMiwwLjQ5MDczIC0xNy43MzQ3NywtMy45MTExNiAtMTkuMjAzMywtNS44OTI0OGMtNC45NjI2NCwtNi42OTU1MyAwLjcwOTk5LC0xOS42OTk3MyAzLjM2MTIzLC0yNC45NDM2M2MyLjg4MTU3LC01LjY5OTQ3IDE0Ljc5NTYzLC03LjUwNTI3IDE2Ljk5MzA1LC03LjUwNTI3YzUuNDM1NTMsMCAzMC4wNjkzNSwxMy42NTA2MiAzMC4wNjkzNSwxOS4wODYxNHoiIGZpbGw9IiMwMDAwMDAiLz48L2c+PC9nPjwvZz48L2c+PC9zdmc+PCEtLXJvdGF0aW9uQ2VudGVyOjY4LjgyNjUzMjc0ODE3MDQ6NDIuMTQwMDU1NTY5MjEwMjktLT4=";

  // ===== 2. CSS: monitors + 1.x-ish theme chrome =====
  var CSS = [
    /* Monitors */
    'div[class*="monitor_monitor-container_"], .sc-monitor-root {',
    '  background-color: #ffffff !important; border-color: #999999 !important; color: #000000 !important;',
    '}',
    'div[class*="monitor_value_"], div[class*="monitor_large-value_"], .sc-monitor-value, .sc-monitor-large-value {',
    '  background-color: #7bd3ff !important; color: #000000 !important;',
    '}',
    'div[class*="monitor_list-header_"], div[class*="monitor_list-footer_"], .sc-monitor-list-label, .sc-monitor-list-footer {',
    '  background-color: #ffffff !important; color: #000000 !important;',
    '}',
    'div[class*="monitor_list-value_"], .sc-monitor-row-value-outer {',
    '  background-color: #7bd3ff !important; color: #000000 !important;',
    '}',
    'div[class*="monitor_"] { color: #000000 !important; }',

    /* Logo */
    '#drift-logo-wrap {',
    '  display: inline-flex !important; align-items: center !important;',
    '  height: 100% !important; margin: 0 8px !important; flex-shrink: 0 !important;',
    '}',
    '#drift-logo-wrap svg {',
    '  height: 28px !important; width: auto !important; display: block !important;',
    '  font-family: "Comic Sans MS", "Comic Sans", cursive, sans-serif !important;',
    '}',

    /* Scratch 1.x-ish chrome (backup if theme3 addon is slow) */
    '[class*="menu-bar_menu-bar_"], [class*="menu-bar_main-menu_"] {',
    '  background: linear-gradient(#6b6b6b, #4a4a4a) !important;',
    '}',
    '[class*="gui_body-wrapper_"], [class*="gui_flex-wrapper_"] {',
    '  background-color: #C0C0C0 !important;',
    '}',
    '[class*="blocks_blocks_"] {',
    '  background-color: #C0C0C0 !important;',
    '}',
    '[class*="stage-header_stage-menu-wrapper_"], [class*="stage-header_stage-header-wrapper_"] {',
    '  background-color: #d0d0d0 !important;',
    '}',
    '[class*="sprite-selector_scroll-wrapper_"], [class*="sprite-selector_items-wrapper_"] {',
    '  background-color: #e8e8e8 !important;',
    '}',
    '[class*="target-pane_target-pane_"] {',
    '  background-color: #dcdcdc !important;',
    '}',

    /* Hide Drift extension cards if shown */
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

  // ===== 3. Logo: LEFT of settings (right cluster), Y-centered, inline SVG for Comic Sans =====
  function injectLogo() {
    if (document.getElementById(LOGO_ID)) return;

    var menuBar = document.querySelector(
      '[class*="menu-bar_menu-bar_"], [class*="menu-bar_main-menu_"], [class*="menu-bar_"]'
    );
    if (!menuBar) return;

    var wrap = document.createElement("div");
    wrap.id = LOGO_ID;
    wrap.title = "Drift";
    wrap.innerHTML = LOGO_SVG;
    // Force font on any text nodes inside
    wrap.querySelectorAll("text, tspan").forEach(function (n) {
      n.setAttribute("font-family", "Comic Sans MS, Comic Sans, cursive, sans-serif");
      n.style.fontFamily = '"Comic Sans MS", "Comic Sans", cursive, sans-serif';
    });

    // Prefer: immediately before settings / account / save group on the RIGHT
    var settingsBtn =
      menuBar.querySelector('[class*="settings-menu"]') ||
      menuBar.querySelector('[class*="menu-bar_account-info"]') ||
      menuBar.querySelector('div[class*="menu-bar"] button[class*="settings"]') ||
      null;

    // Walk up to a direct child of menuBar
    var anchor = settingsBtn;
    while (anchor && anchor.parentElement && anchor.parentElement !== menuBar) {
      anchor = anchor.parentElement;
    }

    if (anchor && anchor.parentElement === menuBar) {
      menuBar.insertBefore(wrap, anchor);
    } else {
      // Fallback: second-to-last group (usually right-side tools before last item)
      var kids = Array.prototype.slice.call(menuBar.children);
      if (kids.length >= 2) {
        menuBar.insertBefore(wrap, kids[kids.length - 1]);
      } else {
        menuBar.appendChild(wrap);
      }
    }
  }

  // ===== 4. Control icons – BoltScratch-style full img scan =====
  function replaceStageControlIcons(root) {
    root = root || document;
    var imgs = root.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      var parent = img.parentElement;
      var bag = (
        (img.className || "") + " " +
        (parent && parent.className || "") + " " +
        (parent && parent.getAttribute && (parent.getAttribute("title") || "") || "") + " " +
        (img.alt || "") + " " +
        (img.src || "")
      ).toLowerCase();

      if (bag.indexOf("green-flag") >= 0 || bag.indexOf("greenflag") >= 0) {
        if (img.getAttribute("src") !== DRIFT_ICONS.flag) img.setAttribute("src", DRIFT_ICONS.flag);
        img.style.filter = "none";
        continue;
      }
      if (bag.indexOf("stop-all") >= 0 || bag.indexOf("stopall") >= 0 || bag.indexOf("stop-sign") >= 0) {
        if (img.getAttribute("src") !== DRIFT_ICONS.stop) img.setAttribute("src", DRIFT_ICONS.stop);
        img.style.filter = "none";
        img.style.opacity = "1";
        continue;
      }
      if (bag.indexOf("pause") >= 0 && bag.indexOf("full") < 0) {
        var title = ((parent && (parent.title || parent.getAttribute("title"))) || img.title || "").toLowerCase();
        var showResume = title.indexOf("resume") >= 0 || title.indexOf("unpause") >= 0 ||
          bag.indexOf("is-paused") >= 0 || bag.indexOf("resume") >= 0;
        var next = showResume ? DRIFT_ICONS.resume : DRIFT_ICONS.pause;
        if (img.getAttribute("src") !== next) img.setAttribute("src", next);
        img.style.filter = "none";
        continue;
      }
    }
  }

  // ===== 5. Snail costumes (proven pattern) =====
  function b64ToU8(b64) {
    var bin = atob(b64);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function driftReplaceStarterCostumes(vm) {
    try {
      if (!vm || !vm.runtime || window.__driftStarterDone) return;
      var targets = vm.runtime.targets || [];
      var sprite = null;
      for (var i = 0; i < targets.length; i++) {
        if (!targets[i].isStage) { sprite = targets[i]; break; }
      }
      if (!sprite) return;
      var storage = vm.runtime.storage;
      if (!storage || !storage.createAsset) return;

      function makeAsset(b64) {
        return storage.createAsset(
          storage.AssetType.ImageVector,
          storage.DataFormat.SVG,
          b64ToU8(b64),
          null,
          true
        );
      }
      var assetA = makeAsset(SNAIL_A_B64);
      var assetB = makeAsset(SNAIL_B_B64);
      function cos(asset, name) {
        return {
          name: name,
          dataFormat: "svg",
          asset: asset,
          bitmapResolution: 1,
          rotationCenterX: Math.floor((asset.size && asset.size[0] ? asset.size[0] : 100) / 2),
          rotationCenterY: Math.floor((asset.size && asset.size[1] ? asset.size[1] : 100) / 2)
        };
      }
      var c1 = cos(assetA, "costume1");
      var c2 = cos(assetB, "costume2");

      return vm.addCostume(assetA.assetId + ".svg", c1, sprite.id).then(function () {
        return vm.addCostume(assetB.assetId + ".svg", c2, sprite.id);
      }).then(function () {
        var n = 0;
        try { n = sprite.getCostumes().length; } catch (e) {
          try { n = sprite.sprite.costumes.length; } catch (e2) { n = 0; }
        }
        while (n > 2) {
          try { vm.deleteCostume(0); } catch (e3) { break; }
          n--;
        }
        try {
          var list = sprite.getCostumes();
          if (list[0]) list[0].name = "costume1";
          if (list[1]) list[1].name = "costume2";
        } catch (e4) {}
        try { sprite.setCostume(0); } catch (e5) {}
        window.__driftStarterDone = true;
        console.log("[Drift] starter costumes → Snail-a / Snail-b");
      }).catch(function (err) {
        console.warn("[Drift] costumes failed", err);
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

  function run() {
    injectStyles();
    injectLogo();
    replaceStageControlIcons(document);
    tryCostumes();
  }

  run();
  [400, 1200, 2500, 5000, 8000].forEach(function (t) { setTimeout(run, t); });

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
  [1000, 3000, 6000].forEach(function (t) { setTimeout(hookVm, t); });

  var obs = new MutationObserver(function () {
    injectLogo();
    replaceStageControlIcons(document);
  });
  obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "class", "title"] });

  window.addEventListener("load", run);
  window.DriftMod = { run: run, replaceStageControlIcons: replaceStageControlIcons, tryCostumes: tryCostumes };
  console.log("[Drift] mod loaded v3");
})();
