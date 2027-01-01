const log = require("./log");

const SEVERITY_NAMES = ["off", "warn", "error"];

function printSeverity(chalk, severity) {
  const printWithColor =
    SEVERITY_NAMES[severity] === "error" ? chalk.red : chalk.yellow;
  return printWithColor(SEVERITY_NAMES[severity]);
}

module.exports = async function print(url, results) {
  const { default: chalk } = await import("chalk");
  log(chalk.underline.white(url));
  results.forEach((result) => {
    const { line, column, message, severity } = result;
    log(
      `  ${chalk.dim(`${line}:${column}`)}  ${printSeverity(
        chalk,
        severity
      )}  ${message}`
    );
  });
};
