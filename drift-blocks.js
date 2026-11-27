// Name: Drift Blocks
// ID: driftblocks
// Description: Restored / classic blocks (forever if, user id, hide all sprites, set text, set font). Load unsandboxed.
// By: Drift
// License: MIT

(function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("Drift Blocks must be loaded unsandboxed");
  }

  const vm = Scratch.vm;
  const runtime = vm.runtime;

  class DriftBlocks {
    getInfo() {
      return {
        id: "driftblocks",
        name: "Drift Blocks",
        color1: "#FFAB19",
        color2: "#EC9C13",
        color3: "#CF8B17",
        blocks: [
          // ===== Control =====
          {
            opcode: "foreverIf",
            blockType: Scratch.BlockType.COMMAND,
            text: "forever if [CONDITION]",
            arguments: {
              CONDITION: {
                type: Scratch.ArgumentType.BOOLEAN
              }
            },
            isTerminal: false,
            branchCount: 1
          },

          // ===== Sensing =====
          {
            opcode: "userId",
            blockType: Scratch.BlockType.REPORTER,
            text: "user id",
            disableMonitor: false
          },

          // ===== Looks =====
          {
            opcode: "hideAllSprites",
            blockType: Scratch.BlockType.COMMAND,
            text: "hide all sprites"
          },
          {
            opcode: "setText",
            blockType: Scratch.BlockType.COMMAND,
            text: "set text [TEXT]",
            arguments: {
              TEXT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "Hello!"
              }
            }
          },
          {
            opcode: "setFont",
            blockType: Scratch.BlockType.COMMAND,
            text: "set font [FONT] color [COLOR]",
            arguments: {
              FONT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: "Comic Sans MS",
                menu: "fonts"
              },
              COLOR: {
                type: Scratch.ArgumentType.COLOR,
                defaultValue: "#000000"
              }
            }
          }
        ],
        menus: {
          fonts: {
            acceptReporters: true,
            items: [
              "Comic Sans MS",
              "Arial",
              "Helvetica",
              "Times New Roman",
              "Courier New",
              "Verdana",
              "Georgia"
            ]
          }
        }
      };
    }

    // forever if  →  classic Scratch 1.4 style
    // Implementation: keep looping while the condition is true, yield each frame
    foreverIf(args, util) {
      if (util.stackFrame === undefined || util.stackFrame === null) {
        // first entry
      }
      // Re-evaluate the condition every frame
      const condition = Scratch.Cast.toBoolean(args.CONDITION);
      if (condition) {
        // Run the inner branch, then loop back
        util.startBranch(1, true); // true = loop
      }
      // if false we simply do nothing and the block ends
    }

    // user id – classic Scratch sensing reporter
    // In modern Scratch this is no longer available for privacy reasons.
    // We return a stable per-browser value so projects still work.
    userId() {
      try {
        let id = localStorage.getItem("drift-user-id");
        if (!id) {
          id = "user-" + Math.random().toString(36).slice(2, 12);
          localStorage.setItem("drift-user-id", id);
        }
        return id;
      } catch (_) {
        return "user-anonymous";
      }
    }

    // hide all sprites
    hideAllSprites() {
      const targets = runtime.targets;
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        if (t.isStage) continue;
        t.setVisible(false);
      }
      runtime.requestRedraw();
    }

    // set text – early 2.0 prealpha style (sprite shows text instead of costume)
    // Modern equivalent is closer to "say" or Animated Text, but we emulate the old idea
    // by temporarily replacing the costume rendering with a text skin if possible.
    setText(args, util) {
      const text = Scratch.Cast.toString(args.TEXT);
      const target = util.target;
      // Store original costume so we can restore later if needed
      if (!target._driftOriginalCostume) {
        target._driftOriginalCostume = target.currentCostume;
      }
      // Simple approach: use the say bubble system but make it permanent-ish
      // Real "set text" from 2.0 prealpha replaced the costume with rendered text.
      // For a built editor we approximate with a long-lived say.
      runtime.emit("SAY", target, "say", text);
      // Also store the text on the target for any future render hooks
      target._driftText = text;
    }

    // set font / color – companion to set text
    setFont(args, util) {
      const font = Scratch.Cast.toString(args.FONT);
      const color = Scratch.Cast.toString(args.COLOR);
      const target = util.target;
      target._driftFont = font;
      target._driftFontColor = color;
      // If we already have text, re-emit so a future renderer could pick it up
      if (target._driftText) {
        runtime.emit("SAY", target, "say", target._driftText);
      }
    }
  }

  Scratch.extensions.register(new DriftBlocks());
})(Scratch);
