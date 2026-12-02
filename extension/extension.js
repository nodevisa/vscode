const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vscode = require("vscode");
const { LanguageClient } = require("vscode-languageclient/node");

let client;

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand("nodevisa.lsp.restart", restart),
    // The client reads `nodevisa.lsp.trace.server` itself, without a restart.
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (
        event.affectsConfiguration("nodevisa.lsp.command") ||
        event.affectsConfiguration("nodevisa.pixi")
      ) {
        return restart();
      }
    }),
  );
  return start();
}

function deactivate() {
  return stop();
}

async function start() {
  const cwd = vscode.workspace.workspaceFolders[0].uri.fsPath;
  const server = serverCommand(cwd);
  if (typeof server === "string") {
    vscode.window.showErrorMessage(`Nodevisa: ${server}`);
    return;
  }
  // The id is the settings' prefix, for `nodevisa.lsp.trace.server`.
  client = new LanguageClient(
    "nodevisa.lsp",
    "Nodevisa Language Server",
    { command: server.command, args: server.args, options: { cwd } },
    // By pattern rather than language, so it does not depend on which TOML extension is installed.
    // The server ignores the files that are not in a project.
    { documentSelector: [{ scheme: "file", pattern: "**/*.toml" }] },
  );
  await client.start();
}

async function stop() {
  const stopping = client;
  client = undefined;
  try {
    await stopping?.stop();
  } catch {
    // It never started, as with a wrong `nodevisa.pixi.path`: nothing to stop.
  }
}

async function restart() {
  await stop();
  await start();
}

/**
 * Finds how to run `nodevisa embedded lsp`, trying in order:
 * 1. the `nodevisa.lsp.command` setting;
 * 2. the workspace's pixi environment, when its manifest depends on `nodevisa-embedded`,
 *    so that the server matches the builder version the project pins,
 *    with pixi from `nodevisa.pixi.path` or PATH, in the environment `nodevisa.pixi.environment`;
 * 3. `nodevisa-embedded` on PATH;
 * 4. `nodevisa` on PATH (from a global `nodevisa-cli` install), as `nodevisa embedded`.
 * Returns `{ command, args }`, or a message saying what was tried.
 *
 * Keep it in sync with `language_server_command` in nodevisa/zed's extension/src/lib.rs.
 */
function serverCommand(root) {
  const config = vscode.workspace.getConfiguration("nodevisa");
  const [command, ...args] = config.get("lsp.command") ?? [];
  if (command) {
    return { command, args };
  }

  const manifest = pixiManifest(root);
  const pixi = expandHome(config.get("pixi.path")) || which("pixi");
  if (manifest && pixi) {
    const environment = config.get("pixi.environment");
    return {
      command: pixi,
      args: [
        "run",
        "--frozen",
        "--manifest-path",
        manifest,
        ...(environment ? ["--environment", environment] : []),
        "nodevisa-embedded",
        "lsp",
      ],
    };
  }

  const build = which("nodevisa-embedded");
  if (build) {
    return { command: build, args: ["lsp"] };
  }

  const cli = which("nodevisa");
  if (cli) {
    return { command: cli, args: ["embedded", "lsp"] };
  }

  const pixiHint = manifest
    ? " (pixi is not on PATH: set `nodevisa.pixi.path`)"
    : "";
  return (
    "could not find the language server. Add `nodevisa-embedded` to the workspace's pixi manifest" +
    pixiHint +
    ", put `nodevisa-embedded` or `nodevisa` on PATH, or set `nodevisa.lsp.command`."
  );
}

/** The pixi manifest at the workspace root that depends on `nodevisa-embedded`, if any. */
function pixiManifest(root) {
  for (const name of ["pixi.toml", "pyproject.toml"]) {
    const file = path.join(root, name);
    try {
      if (fs.readFileSync(file, "utf8").includes("nodevisa-embedded")) {
        return file;
      }
    } catch {
      // Missing or unreadable: try the next one.
    }
  }
}

/** `file` with a leading `~` as the home directory. */
function expandHome(file) {
  return file?.replace(/^~(?=$|[/\\])/, os.homedir());
}

/** The full path of `name` on PATH, if any, with Windows' executable extensions. */
function which(name) {
  const exts =
    process.platform === "win32"
      ? (process.env.PATHEXT ?? ".EXE;.CMD;.BAT").split(";")
      : [""];
  for (const dir of (process.env.PATH ?? "").split(path.delimiter)) {
    for (const ext of exts) {
      const file = path.join(dir, name + ext);
      try {
        fs.accessSync(file, fs.constants.X_OK);
        if (fs.statSync(file).isFile()) {
          return file;
        }
      } catch {
        // Not here.
      }
    }
  }
}

module.exports = { activate, deactivate };
