// Lightweight, theme-aware tokenizer for JS/TS/Python/JSON/CSS/HTML lines
const TOKEN_REGEX =
  /(\/\/.*$|#.*$|\/\*.*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|export|from|default|const|let|var|function|async|await|return|if|else|for|while|switch|case|break|try|catch|finally|throw|new|class|extends|def|class|elif|pass|with|as|in|not|and|or|true|false|null|undefined|None|True|False)\b|\b\d+(?:\.\d+)?\b)/g;

const KEYWORDS = new Set([
  "import", "export", "from", "default", "const", "let", "var", "function",
  "async", "await", "return", "if", "else", "for", "while", "switch", "case",
  "break", "try", "catch", "finally", "throw", "new", "class", "extends",
  "def", "elif", "pass", "with", "as", "in", "not", "and", "or",
]);

const LITERALS = new Set(["true", "false", "null", "undefined", "None", "True", "False"]);

export function highlightLine(line) {
  if (!line) return " ";
  const parts = [];
  let lastIdx = 0;
  let match;
  TOKEN_REGEX.lastIndex = 0;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIdx) {
      parts.push(line.slice(lastIdx, match.index));
    }
    const token = match[0];
    let color = "var(--text-primary)";
    let italic = false;

    if (token.startsWith("//") || token.startsWith("/*") || token.startsWith("#")) {
      color = "var(--text-tertiary)";
      italic = true;
    } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith("`")) {
      color = "var(--success)";
    } else if (KEYWORDS.has(token)) {
      color = "var(--accent)";
    } else if (LITERALS.has(token) || /^\d/.test(token)) {
      color = "var(--warning)";
    }

    parts.push(
      <span
        key={`${match.index}-${token}`}
        style={{ color, fontStyle: italic ? "italic" : "normal" }}
      >
        {token}
      </span>
    );
    lastIdx = TOKEN_REGEX.lastIndex;
  }

  if (lastIdx < line.length) {
    parts.push(line.slice(lastIdx));
  }

  return parts.length > 0 ? parts : line;
}
