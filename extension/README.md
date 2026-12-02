# Nodevisa for VSCode

Editor support for Nodevisa Embedded projects.

The extension runs the language server in the `nodevisa-embedded` binary,
which must be **installed independently**.
Install either:

- the `nodevisa-embedded` package, or
- the `nodevisa` metapackage.

They can be installed:

- globally, with `pixi global`, or
- locally, in a project's [pixi](https://pixi.prefix.dev) environment,
such that it uses the same version of `nodevisa-embedded` that the project uses.

Nodevisa's build files are TOML files,
but their highlighting is out of scope of this extension.
Install your preferred tool.
We recommend [Tombi](https://marketplace.visualstudio.com/items?itemName=tombi-toml.tombi).

## Finding the server

The extension runs the first of these that it finds:

1. The `nodevisa.lsp.command` setting.
2. `pixi run --frozen nodevisa-embedded lsp`.
3. `nodevisa-embedded lsp`.
4. `nodevisa embedded lsp`.

## Settings

| Setting | Default | |
| --- | --- | --- |
| `nodevisa.lsp.command` | `[]` | The command that runs the language server. |
| `nodevisa.lsp.trace.server` | `off` | `messages` or `verbose` logs what VSCode and the server send each other, in the output channel **Nodevisa Language Server**. |
| `nodevisa.pixi.path` | `""` | The `pixi` program, such as `~/.pixi/bin/pixi`, if it is not on `PATH`. VSCode started from the Dock or a launcher may not have the `PATH` of a shell. |
| `nodevisa.pixi.environment` | `""` | The pixi environment with `nodevisa-embedded`, if not `default`. |

Changing the `lsp.command` or `pixi` settings restarts the server,
as does **Nodevisa: Restart Language Server** from the command palette.
