// Maps $TLS to the standard Sienci ATC macros on the controller's SD card.
// Only P numbers that mean the same thing in the Sienci set and greg-atc are used.
// M6 is never touched: it goes to the controller and runs tc.macro.

// Called by ncSender at load. There is nothing to configure.
function buildInitialConfig(raw) {
  return {};
}

function tlsSequence(tool) {
  return [
    'G65 P508',          // homing guard, first so a fault leaves the stored length alone
    'M5',                // greg-atc P301 does not stop the spindle for a tool already loaded
    `G65 P301 Q${tool}`, // pick and measure, only measures when the tool is already loaded
    '$#'                 // report the new length to ncSender
  ];
}

function onBeforeCommand(commands, context, settings) {
  const index = commands.findIndex(cmd =>
    cmd.isOriginal && cmd.command.trim().toUpperCase() === '$TLS'
  );
  if (index === -1) return commands;

  // P301 needs a real tool number.
  // Throwing makes ncSender refuse $TLS without sending anything.
  const tool = Number(context?.machineState?.tool);
  if (!Number.isInteger(tool) || tool < 1) {
    throw new Error('no tool in the spindle to measure');
  }

  const expanded = tlsSequence(tool).map((command, i) => ({
    command,
    displayCommand: i === 0 ? `$TLS (${command})` : command,
    isOriginal: false
  }));
  commands.splice(index, 1, ...expanded);
  return commands;
}
