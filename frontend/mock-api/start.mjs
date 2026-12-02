#!/usr/bin/env node
/** Starts the mock engine: `npm run mock:api` (default http://127.0.0.1:8765, the engine's own port). */
import { createMockServer } from "./server.mjs";

const port = Number(process.env.PORT || 8765);
const { server } = createMockServer({ tickMs: Number(process.env.MOCK_TICK_MS || 700) });
server.listen(port, "127.0.0.1", () => console.log(`Mock DubCrafty engine on http://127.0.0.1:${port}`));
