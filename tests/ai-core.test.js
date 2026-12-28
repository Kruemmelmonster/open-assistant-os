import test from "node:test";
import assert from "node:assert/strict";
import { createAIProvider } from "../packages/ai-core/src/providers.js";

const originalFetch = globalThis.fetch;

test.afterEach(() => { globalThis.fetch = originalFetch; });

test("OpenAI adapter keeps its API key out of public status and sends chat", async () => {
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, options };
    return new Response(JSON.stringify({ choices: [{ message: { content: "Hallo aus OpenAI" } }] }), { status: 200 });
  };
  const provider = createAIProvider({
    provider: "openai", openaiKey: "secret-test-key", openaiModel: "test-model",
    openaiBase: "https://example.test/v1"
  });
  assert.equal(provider.status.configured, true);
  assert.equal(provider.status.model, "test-model");
  assert.equal(JSON.stringify(provider.status).includes("secret-test-key"), false);
  const answer = await provider.chat([{ role: "user", content: "Hallo" }]);
  assert.equal(answer, "Hallo aus OpenAI");
  assert.equal(request.url, "https://example.test/v1/chat/completions");
  assert.equal(request.options.headers.Authorization, "Bearer secret-test-key");
});

test("Ollama adapter calls its local chat endpoint", async () => {
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, options };
    return new Response(JSON.stringify({ message: { content: "Hallo lokal" } }), { status: 200 });
  };
  const provider = createAIProvider({
    provider: "ollama", ollamaModel: "llama-test", ollamaBase: "http://127.0.0.1:11434"
  });
  assert.equal(provider.status.configured, true);
  assert.equal(await provider.chat([{ role: "user", content: "Hallo" }]), "Hallo lokal");
  assert.equal(request.url, "http://127.0.0.1:11434/api/chat");
  assert.equal(JSON.parse(request.options.body).model, "llama-test");
});

test("unknown or unconfigured providers fail closed", async () => {
  const provider = createAIProvider({ provider: "unknown" });
  assert.equal(provider.status.configured, false);
  await assert.rejects(() => provider.chat([]), /nicht konfiguriert/);
});
