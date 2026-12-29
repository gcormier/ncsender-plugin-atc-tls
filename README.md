# ATC Tool Length

ncSender plugin that maps `$TLS` (and the TLS button) to the greg-atc macros on
the controller's SD card. `M6` is left alone and still runs `tc.macro`.

`$TLS` re-measures the tool in the spindle:

| Line | Purpose |
|---|---|
| `G65 P508` | Stop here if the machine is not homed |
| `G65 P110` | Stop the spindle and wait for zero speed |
| `G65 P160 Q<tool>` | Clear the stored length |
| `G65 P500 Q<tool>` | Probe on the G59.3 setter, store and apply the length |
| `$#` | Refresh offsets in ncSender |

ncSender then returns to the starting XY, at safe Z.

- With no tool in the spindle (T0), `$TLS` is refused and nothing is sent.
- If `P500` faults, the stored length is already cleared. Fix the fault and run
  `$TLS` again before cutting.
- ncSender's return move leaves the controller in G21. Do not put `$TLS` inside
  a G20 program.

## Install

Install the zip from ncSender's Plugins page, then turn on the TLS button in
the Tool Changer settings. Do not enable a tool changer plugin alongside it:
those also handle `$TLS`, and take over `M6`.

## Test

    node commands.test.js
