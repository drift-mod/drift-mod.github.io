// Name: Drift Styles
// ID: driftstyles
// Description: Forces Drift monitor colors and basic visual theme. Load as unsandboxed.
// By: Drift
// License: MIT

(function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("Drift Styles must be loaded unsandboxed");
  }

  const styleId = "drift-styles-injected";

  const css = `
    /* Variable / List monitors - Drift theme */
    div[class*="monitor_monitor-container_"],
    .sc-monitor-root {
      background-color: #ffffff !important;
      border-color: #999999 !important;
      color: #000000 !important;
    }

    div[class*="monitor_value_"],
    div[class*="monitor_large-value_"],
    .sc-monitor-value,
    .sc-monitor-large-value {
      background-color: #7bd3ff !important;
      color: #000000 !important;
      border-radius: 4px;
    }

    div[class*="monitor_list-header_"],
    div[class*="monitor_list-footer_"],
    .sc-monitor-list-label,
    .sc-monitor-list-footer {
      background-color: #ffffff !important;
      color: #000000 !important;
    }

    div[class*="monitor_list-value_"],
    .sc-monitor-row-value-outer {
      background-color: #7bd3ff !important;
      color: #000000 !important;
    }

    div[class*="monitor_list-index_"],
    .sc-monitor-row-index {
      color: #000000 !important;
    }

    /* Force black text on monitors */
    div[class*="monitor_"] {
      color: #000000 !important;
    }
  `;

  function inject() {
    let el = document.getElementById(styleId);
    if (!el) {
      el = document.createElement("style");
      el.id = styleId;
      document.head.appendChild(el);
    }
    el.textContent = css;
  }

  // Inject immediately and also on project load
  inject();
  if (Scratch.vm) {
    Scratch.vm.runtime.on("PROJECT_LOADED", inject);
    Scratch.vm.runtime.on("PROJECT_START", inject);
  }

  // Also watch for DOM changes (monitors can be created later)
  const observer = new MutationObserver(() => inject());
  observer.observe(document.body, { childList: true, subtree: true });

  class DriftStyles {
    getInfo() {
      return {
        id: "driftstyles",
        name: "Drift Styles",
        color1: "#7bd3ff",
        color2: "#5bb8e6",
        color3: "#3a9acc",
        blocks: [
          {
            opcode: "reapply",
            blockType: Scratch.BlockType.COMMAND,
            text: "reapply Drift monitor styles"
          }
        ]
      };
    }

    reapply() {
      inject();
    }
  }

  Scratch.extensions.register(new DriftStyles());
})(Scratch);
