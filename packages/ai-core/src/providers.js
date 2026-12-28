export function createAIProvider(config) {
  if (config.provider === "ollama") {
    return {
      status: { configured: true, provider: "ollama", model: config.ollamaModel, label: "Ollama (lokal)" },
      async chat(messages) {
        const response = await fetch(config.ollamaBase + "/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: config.ollamaModel,
            stream: false,
            messages: [
              { role: "system", content: "Du bist Open Assistant OS, ein hilfreicher, klarer und sicherheitsbewusster Assistent. Antworte in der Sprache des Nutzers. Führe keine externen Aktionen aus." },
              ...messages
            ]
          }),
          signal: AbortSignal.timeout(120_000)
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || `Ollama meldet HTTP ${response.status}.`);
        return data.message?.content || "Ich konnte leider keine Antwort erzeugen.";
      }
    };
  }

  if (config.provider === "openai" && config.openaiKey) {
    return {
      status: { configured: true, provider: "openai", model: config.openaiModel, label: "OpenAI" },
      async chat(messages) {
        const response = await fetch(config.openaiBase + "/chat/completions", {
          method: "POST",
          headers: { "Authorization": `Bearer ${config.openaiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: config.openaiModel,
            messages: [
              { role: "system", content: "Du bist Open Assistant OS, ein hilfreicher, klarer und sicherheitsbewusster Assistent. Antworte in der Sprache des Nutzers. Führe keine externen Aktionen aus und behaupte nicht, etwas ausgeführt zu haben." },
              ...messages
            ],
            temperature: 0.7
          }),
          signal: AbortSignal.timeout(60_000)
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error?.message || `OpenAI meldet HTTP ${response.status}.`);
        return data.choices?.[0]?.message?.content || "Ich konnte leider keine Antwort erzeugen.";
      }
    };
  }

  return {
    status: { configured: false, provider: config.provider, model: null, label: "Nicht konfiguriert" },
    async chat() { throw new Error("KI-Anbieter ist nicht konfiguriert."); }
  };
}
