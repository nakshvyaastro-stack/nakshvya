/**
 * Token-Oriented Object Notation (TOON) Engine
 * 
 * TOON is a compact, token-efficient serialization format engineered specifically for LLM prompts.
 * Compared to JSON, TOON eliminates quotation marks, redundant commas, and verbose curly braces,
 * saving 35%–55% prompt tokens while improving attention sharpness across frontier & open-source models.
 */

/**
 * Converts any JavaScript object / dictionary into clean, token-efficient TOON format
 */
export function objectToToon(obj: any, indent = ""): string {
  if (obj === null || obj === undefined) return "null";
  if (typeof obj !== "object") return String(obj);

  const lines: string[] = [];

  if (Array.isArray(obj)) {
    if (obj.length === 0) return "[]";
    const isAllPrimitive = obj.every(
      (x) => typeof x !== "object" || x === null
    );
    if (isAllPrimitive) {
      return obj.join(", ");
    }
    for (const item of obj) {
      if (typeof item === "object" && item !== null) {
        lines.push(`${indent}- ${objectToToon(item, indent + "  ").trimStart()}`);
      } else {
        lines.push(`${indent}- ${String(item)}`);
      }
    }
    return lines.join("\n");
  }

  for (const [key, val] of Object.entries(obj)) {
    if (val === null || val === undefined) continue;

    if (Array.isArray(val)) {
      if (val.length === 0) {
        lines.push(`${indent}${key}[0]: none`);
      } else if (val.every((x) => typeof x !== "object" || x === null)) {
        lines.push(`${indent}${key}[${val.length}]: ${val.join(", ")}`);
      } else {
        lines.push(`${indent}${key}[${val.length}]:\n${objectToToon(val, indent + "  ")}`);
      }
    } else if (typeof val === "object") {
      lines.push(`${indent}${key}:\n${objectToToon(val, indent + "  ")}`);
    } else {
      lines.push(`${indent}${key}: ${String(val)}`);
    }
  }

  return lines.join("\n");
}

/**
 * Universal Post-Processing Sanitizer
 * Ensures that across different fallback AI models (Groq Llama, Gemini, SambaNova DeepSeek,
 * OpenRouter, Sarvam), formatting never breaks or leaks internal reasoning/syntax artifacts.
 */
export function sanitizeLLMReply(raw: string, counsellorName = "Acharya"): string {
  if (!raw || typeof raw !== "string") {
    return "Pranam. Graha aur dasha aapke paksh mein aayenge.";
  }

  let text = raw.trim();

  // 1. Strip reasoning blocks from reasoning/compound models (<think>...</think>, <thought>...</thought>, [REASONING]...)
  text = text.replace(/<(think|thought|reasoning)>[\s\S]*?<\/\1>/gi, "").trim();
  text = text.replace(/\[REASONING\][\s\S]*?\[\/REASONING\]/gi, "").trim();

  // 2. Unwrap markdown code fences (```json ... ``` or ```toon ... ``` or ``` ...)
  const codeBlockMatch = text.match(/^```(?:json|toon|yaml|markdown|text)?\s*([\s\S]*?)\s*```$/i);
  if (codeBlockMatch) {
    text = codeBlockMatch[1].trim();
  }

  // 3. Extract clean text if model returned raw JSON string
  if (text.startsWith("{") && text.endsWith("}")) {
    try {
      const parsed = JSON.parse(text);
      if (parsed.text) text = String(parsed.text);
      else if (parsed.reply) text = String(parsed.reply);
      else if (parsed.message) text = String(parsed.message);
      else if (parsed.response) text = String(parsed.response);
      else if (parsed.content) text = String(parsed.content);
    } catch {
      // not strict JSON, keep text
    }
  }

  // 4. Strip single TOON key echo e.g., 'response: ...', 'text: ...', 'reply: ...'
  text = text.replace(/^(?:response|reply|text|answer|prediction|analysis):\s*"?([^"]+)"?$/i, "$1").trim();

  // 5. Strip speaker prefixes like 'Acharya Vikramaditya: ', 'Astrologer: ', 'AI Astrologer: '
  const safeName = counsellorName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const prefixRegex = new RegExp(`^(?:${safeName}|astrologer|ai astrologer|acharya ji|pandit ji|guruji):\\s*`, "i");
  text = text.replace(prefixRegex, "").trim();

  // 6. Clean stray outer quotes
  if (
    (text.startsWith('"') && text.endsWith('"')) ||
    (text.startsWith("'") && text.endsWith("'"))
  ) {
    text = text.slice(1, -1).trim();
  }

  // 7. Ensure graceful sentence completion if cut off mid-thought
  if (text && !/[.!?।॥]$/.test(text)) {
    text = text + "।";
  }

  return text;
}
