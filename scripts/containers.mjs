// Weblate preserves standalone HTML comments. A `title` marker reserves the
// next paragraph for a separately translatable label, not part of the body.
const types = "tip|info|warning|danger|details|code-group";
export const containerMarker = new RegExp(`^<!-- (/?)(${types})( title)? -->$`);

// Keep the original directive syntax in Markdown downloads and LLM exports.
const portableMarker = new RegExp(
  `^<!-- (/?)(${types})(?: title -->\\r?\\n\\r?\\n(.+(?:\\r?\\n.+)*)| -->)$`,
  "gm",
);
export function portableContainers(text) {
  return text.replace(portableMarker, (_, close, type, title) => {
    if (close) return ":::";
    return title ? `::: ${type} ${title.replace(/\r?\n/g, " ")}` : `::: ${type}`;
  });
}
