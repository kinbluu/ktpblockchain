# backend

A Hyper app. The framework source lives under `src/hyper/<component>/` —
managed by the `hyper` CLI.

## Develop

```bash
bun install
bun run dev
```

## Manage components

The `hyper` CLI is a devDependency. Run it via `bunx` or `bun run`:

```bash
bunx hyper list            # browse the registry
bunx hyper add             # interactive component picker
bunx hyper add cors        # add a component directly
bunx hyper diff            # inspect drift on installed components
bunx hyper update          # pull the latest registry versions
bunx hyper doctor          # verify project health
```
