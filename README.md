# ATC Tool Length

ncSender plugin that maps `$TLS` (and the TLS button) to the standard Sienci ATC
macros on the controller's SD card. Also works with greg-atc, which uses the
same numbers for these macros. `M6` is left alone and still runs `tc.macro`.

`$TLS` re-measures the tool in the spindle:

| Line | Purpose |
|---|---|
| `G65 P508` | Stop here if the machine is not homed |
| `M5` | Stop the spindle. Set `$340` above 0 so it waits for zero speed |
| `G65 P301 Q<tool>` | Measure the loaded tool, store and apply the length |
| `$#` | Refresh offsets in ncSender |

ncSender then returns to the starting XY, at safe Z.

- With no tool in the spindle (T0), `$TLS` is refused and nothing is sent.
- If `P301` faults, the stored length may already be cleared. Fix the fault and run
  `$TLS` again before cutting.
- ncSender's return move leaves the controller in G21. Do not put `$TLS` inside
  a G20 program.

## Install

Install the zip from ncSender's Plugins page, then turn on the TLS button in
the Tool Changer settings. Do not enable a tool changer plugin alongside it:
those also handle `$TLS`, and take over `M6`.

## Test

    node commands.test.js
