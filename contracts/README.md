# API contract

`openapi.yaml` is the single source of truth for the DubCrafty engine API. The frontend, the mock engine and the backend all follow it.

- **Frontend types** are generated from it: `npm run api:types` (CI fails if they are stale: `npm run api:types:check`).
- **Mock engine** (`frontend/mock-api`): `npm run mock:api` serves the same contract on `http://127.0.0.1:8765`. Its responses are validated against the contract in tests.
- **Backend** implements the contract independently. It must not need the frontend to run.

## Status of each operation (`x-status`)

| Value | Meaning |
| --- | --- |
| `existing` | The current engine already behaves this way. |
| `extended` | The engine has it, but needs added fields. |
| `new` | The engine does not have it yet. The mock implements it. |

`x-new` lists the specific fields or behaviour the backend must add.

## Changing the contract

1. Edit `openapi.yaml` and say why in the pull request.
2. Run `npm run api:types` and commit the result.
3. Update the mock so its tests pass.
4. Tell the backend owner what changed, using the `x-status` / `x-new` markers.

The frontend never invents behaviour that is not in this file.
