// Maps $TLS to the greg-atc macros on the controller's SD card.
// M6 is never touched: it goes to the controller and runs tc.macro.

// Called by ncSender at load. There is nothing to configure.
function buildInitialConfig(raw) {
  return {};
}

function tlsSequence(tool) {
  return [
    'G65 P508',          // homing guard, first so a fault leaves the stored length alone
    'G65 P110',          // stop the spindle and wait, P500 does not do this itself
    `G65 P160 Q${tool}`, // forget the stored length so P500 has to measure
    `G65 P500 Q${tool}`, // probe on the G59.3 setter, store the length, apply G43
    '$#'                 // P160 reported the cleared length, report the new one
  ];
}

function onBeforeCommand(commands, context, settings) {
  const index = commands.findIndex(cmd =>
    cmd.isOriginal && cmd.command.trim().toUpperCase() === '$TLS'
  );
  if (index === -1) return commands;

  // P160 without a tool number clears EVERY stored length, so never send it one.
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
