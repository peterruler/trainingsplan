import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Worktrees der Helfer liegen unter .claude/worktrees und bringen eigene Kopien der Tests mit.
    exclude: [...configDefaults.exclude, ".claude/**"],
  },
});
