# Nodevisa for VSCode

The VSCode extension for Nodevisa Embedded projects.
What it does and how it finds the language server are in [`extension/README.md`](extension/README.md),
which is also its page on the VSCode Marketplace and Open VSX.

- `extension/` is the extension, as it is packaged: its code, `package.json`, icon and README.
- `example/` is a workspace to try it on.
- The rest is the repository's tooling: pixi tasks, linters and the publish workflow.

## Development

Install [pixi](https://pixi.sh).

To open an example project in a VSCode window running the extension from source,
with an isolated profile (`.vscode-test/`) that has Tombi:

```sh
pixi run vscode
```

`example/` is a pixi workspace with:

- `nodevisa-cli` and `nodevisa-embedded` from nodevisa's channel,
- `minimal/`, a valid project, and
- `minimal-invalid/`, that has an error that `nodevisa-embedded lsp` reports.

It needs the `code` command on `PATH` (a shell alias is not enough, as pixi tasks don't see aliases):
run **Shell Command: Install 'code' command in PATH** from the command palette.

`pixi run package` builds `extension/nodevisa.vsix`, which `code --install-extension` installs.

## Publishing

Run the workflow `.github/workflows/publish.yml`.
It publishes to:

- [VSCode Marketplace](https://marketplace.visualstudio.com/manage/publishers/nodevisa) and
- [Open VSX](https://open-vsx.org) (for VSCodium, Cursor and others).

The workflow skips a version they already have, so a failed run can be run again.
