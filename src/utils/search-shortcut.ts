type ShortcutTarget = { tagName: string; isContentEditable: boolean };

type ShortcutEvent = {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
  target: ShortcutTarget | null;
};

const editableTags = new Set(["INPUT", "TEXTAREA", "SELECT"]);

export function isSearchShortcut(event: ShortcutEvent) {
  if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) {
    return false;
  }
  if (event.defaultPrevented) {
    return false;
  }
  const target = event.target;
  return target === null || (!editableTags.has(target.tagName) && !target.isContentEditable);
}
