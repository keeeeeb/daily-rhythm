# Recreate Daily Rhythm in Notion

Start a custom block in Notion and paste the following into its setup chat. Keep the target block mention.

```text
Install Daily Rhythm from https://github.com/keeeeeb/daily-rhythm as a working Notion custom block in my workspace. Use the supplied target block. If there is no target, ask me where to put it before deploying.

Check Workers and custom block availability and follow the current Notion SDK setup instructions. Inspect the source before running it. Use the actual React UI, styles, icons, mascot, and Worker manifest from the repo. Do not replace the app with a table, embed, or mockup. If you cannot access the source, ask me for the ZIP.

Create a fresh Worker project with its own deployment identity. In a private backend page, create Habits and Journal using the exact property names and types in src/index.ts. Bind the dailyPractice capability’s habits and journal keys to those new data sources. Do not publish pages, grant workspace access, or connect to an existing journal without asking me. If resuming a partial installation, reuse the resources you already created for this installation instead of duplicating them.

Seed only the five starter habits in the README, with empty history. Keep Journal empty. The journal card is built in: never add a journal habit row or an Entry property. Reopen the page for the selected local date if it exists; write in the page body.

Run type checks and preview both layouts at phone and desktop widths. Deploy, place the block in the requested target, and verify both bindings and privacy. Test check-in and undo, counters, long-press icon reordering, and opening the same journal date twice. Use only disposable records for write tests. Report what you actually verified, anything still requiring my action, and link the block and both databases.
```
