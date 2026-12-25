# r2n808builder-cli

REA + BYO CLI-anything build engine.

## Install

```sh
bun install
bun run build
```

## Usage

```sh
r2n808builder-cli list
r2n808builder-cli hunt "angular dashboard"
r2n808builder-cli rea ./my-project
r2n808builder-cli plan create angularjs -d -o ./my-app
r2n808builder-cli approve <plan-id>
r2n808builder-cli generate <plan-id>
r2n808builder-cli byo validate manifest.json
r2n808builder-cli byo import manifest.json
r2n808builder-cli keys add API_URL '{{API_URL}}'
r2n808builder-cli export prompt-pack "build a todo app"
```

## Development

```sh
bun install
bun test
bun run typecheck
bun run build
```

## Tests

- Hunter scoring: tests/hunter.test.ts
- Manifest validation/escaping: tests/manifest.test.ts
- Approval gating: tests/approval.test.ts

## Limits

- BYO templates are validated and previewed as text only. Imported code is never executed.
- BYO keys are stored as labelled placeholders. No real secrets, no network calls.
- AI Studio is not edited; only a twin mirror prompt is exported.
