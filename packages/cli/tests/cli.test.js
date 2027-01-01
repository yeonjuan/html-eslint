const { execFile } = require("child_process");
const http = require("http");
const path = require("path");

const CLI_PATH = path.join(__dirname, "../lib/cli.js");

/**
 * @param {string} html
 * @param {string[]} [args]
 * @returns {Promise<{
 *   url: string;
 *   code: number;
 *   stdout: string;
 *   stderr: string;
 * }>}
 */
async function runCLI(html, args = []) {
  const server = http.createServer((_, res) => res.end(html));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  try {
    return await new Promise((resolve) => {
      execFile(
        process.execPath,
        [CLI_PATH, url, ...args],
        {
          cwd: path.join(__dirname, "fixtures"),
          env: {
            ...process.env,
            FORCE_COLOR: "0",
            NO_PROXY: "127.0.0.1",
            no_proxy: "127.0.0.1",
          },
        },
        (error, stdout, stderr) =>
          resolve({ url, code: error ? error.code : 0, stdout, stderr })
      );
    });
  } finally {
    server.close();
  }
}

test("prints the errors and exits with 1", async () => {
  const { url, code, stdout, stderr } = await runCLI("<html></html>");

  expect(stderr).toBe("");
  expect(stdout).toBe(
    `${url}\n  1:1  error  Missing \`lang\` attribute in \`<html>\` tag.\n`
  );
  expect(code).toBe(1);
});

test("exits with 0 when there is no error", async () => {
  const { url, code, stdout, stderr } = await runCLI('<html lang="en"></html>');

  expect(stderr).toBe("");
  expect(stdout).toBe(`${url}\n`);
  expect(code).toBe(0);
});

test("fails when the config file has no rules", async () => {
  const { code, stderr } = await runCLI("<html></html>", [
    "--config",
    "no-rules.js",
  ]);

  expect(stderr).toContain("Cannot find `rules` in config file.");
  expect(code).toBe(1);
});
