import assert from "node:assert/strict";
import { smartRoute } from "../../src/backend/agent/smart-route.ts";

const base = { provider: "codex", providerAccountId: "local", model: "full", reasoningEffort: "medium" };
const mini = { ...base, model: "tiny-mini", reasoningEffort: "low" };
const agent = {
  ...base,
  backupModels: {
    automatic: true,
    order: [
      { ...mini, model: "foreign-mini", provider: "claude" },
      { ...mini, model: "different-mini", providerAccountId: "other" },
      mini,
    ],
  },
};
const route = (mode, text, from = agent) => smartRoute(from, text, mode, () => true);
assert.equal(route("balanced", "merhaba").model, mini.model);
assert.equal(route("balanced", "merhaba").reasoningEffort, "low");
assert.equal(route("balanced", "kod geliştir"), agent);
assert.equal(route("balanced", "x".repeat(451)), agent);
assert.equal(route("custom", "merhaba").model, mini.model);
assert.equal(route("custom", "debug"), agent);
assert.equal(route("economy", "analiz").model, mini.model);
assert.equal(route("quality", "selam", { ...mini, backupModels: { automatic: true, order: [base] } }).model, "full");
assert.equal(route("off", "selam"), agent);
assert.equal(route("economy", "/compact"), agent);
assert.equal(
  smartRoute(agent, "merhaba", "balanced", () => false),
  agent,
);
assert.equal(
  route("balanced", "selam", { ...agent, backupModels: { ...agent.backupModels, automatic: false } }).model,
  "full",
);
assert.equal(agent.model, "full");
