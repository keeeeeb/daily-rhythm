# Daily Rhythm

A habit tracker and daily journal built as a Notion custom block. Check off a day, log a quantity, or open a dated Notion page to write. The app stores your data in two databases in **your own workspace**.

[Copy the setup prompt](PROMPT.md) · [See screenshots](#screenshots) · [Database setup](#database-setup)

![Daily Rhythm in dark mode with the journal, check-ins, reading bars and water trend](screenshots/dark.png)

## Installation

**Requirements:** A [Business or Enterprise workspace](https://www.notion.com/help/custom-blocks) with Workers enabled and permission to create Workers.

On a private Notion page, type `/custom`. Select **Custom block** for an inline tracker or **Custom page** for a full-page tracker. In **Build new custom UI**, choose one of the following methods.

### Option 1: Build with Notion AI

1. Paste the [setup prompt](#setup-prompt) into the Notion AI chat. Keep the target mention Notion adds.
2. Once deployed, open the tracker and verify that both **Habits** and **Journal** are connected.

### Option 2: Develop locally with a coding agent

1. Select **Develop locally** and copy the setup prompt provided by Notion.
2. Paste it into your coding agent and complete the CLI and workspace setup.
3. Paste the [Daily Rhythm setup prompt](#setup-prompt) into the same conversation. Keep the original Notion target.
4. Review the local preview, deploy to Notion, and verify both database connections. See [Development](#development) for CLI commands.

### Setup prompt

Use the same prompt for either method. If your agent cannot access GitHub, select **Code → Download ZIP**, attach the ZIP, and replace the repository URL with “the attached ZIP”.

```text
Install Daily Rhythm from https://github.com/keeeeeb/daily-rhythm as a working Notion custom block in my workspace. Use the supplied target block. If there is no target, ask me where to put it before deploying.

Check Workers and custom block availability and follow the current Notion SDK setup instructions. Inspect the source before running it. Use the actual React UI, styles, icons, mascot, and Worker manifest from the repo. Do not replace the app with a table, embed, or mockup. If you cannot access the source, ask me for the ZIP.

Create a fresh Worker project with its own deployment identity. In a private backend page, create Habits and Journal using the exact property names and types in src/index.ts. Bind the dailyPractice capability’s habits and journal keys to those new data sources. Do not publish pages, grant workspace access, or connect to an existing journal without asking me. If resuming a partial installation, reuse the resources you already created for this installation instead of duplicating them.

Seed only the five starter habits in the README, with empty history. Keep Journal empty. The journal card is built in: never add a journal habit row or an Entry property. Reopen the page for the selected local date if it exists; write in the page body.

Run type checks and preview both layouts at phone and desktop widths. Deploy, place the block in the requested target, and verify both bindings and privacy. Test check-in and undo, counters, long-press icon reordering, and opening the same journal date twice. Use only disposable records for write tests. Report what you actually verified, anything still requiring my action, and link the block and both databases.
```

## Screenshots

Local previews with illustrative data. Your installation starts with empty check-in history.

| Light mode | Insights |
| --- | --- |
| ![Habit cards](screenshots/light.png) | ![30-day progress by habit](screenshots/insights.png) |

| Mobile list | Habit editor |
| --- | --- |
| ![Compact weekly view](screenshots/mobile.png) | ![Edit a habit, search icons and choose a color](screenshots/editor.png) |

## Database setup

Use **two separate Notion databases**. The binding keys are case-sensitive. Bind the data sources, not the parent page or view IDs. Verify the installed block can read both databases, add pages to both, and update Habits. The app opens Journal pages in Notion for you to edit directly.

| Binding | Title | Text | Number | Checkbox | Date |
| --- | --- | --- | --- | --- | --- |
| `habits` | Name | Color, Chart, Description, History, Icon, Unit | Goal, Position | Hidden | — |
| `journal` | Name | — | — | — | Day (date only) |

For a manual deployment, check `ntn workers availability --json`, run the development checks below, then `ntn workers deploy --name daily-rhythm --json` on first deploy. Place the custom block with `ntn workers customblocks make --key dailyPractice --target <target-block-id> --json`. Use the returned definition’s settings to connect the two data sources. For updates, keep your local Worker link and use `ntn workers deploy --json` without creating another instance.

## Starter habits

Set `History` to the text `{}`, `Hidden` to unchecked, and leave `Description` empty. Blank cells below are empty text. Do not import personal history.

| Name | Icon | Color | Goal | Unit | Chart | Position |
| --- | --- | --- | ---: | --- | --- | ---: |
| Morning workout | dumbbell | orange | 1 | | | 0 |
| Reading | book-open | green | 20 | pages | bar | 1 |
| Drink water | droplets | blue | 8 | glasses | line | 2 |
| Meditation | flower-2 | pink | 1 | | | 3 |
| Guitar practice | guitar | yellow | 1 | | | 4 |

## Using the tracker

- **Today:** Tap a square to toggle a day. Dates run left to right. Use −/+ for quantities or select the number to enter an exact amount.
- **Organize:** Hold an icon briefly and drag. Keyboard: focus a habit name and press Alt + ↑ or ↓. Select the name to see its calendar and streaks.
- **Journal:** Select a numbered day or **Write entry**. Write in the Notion page itself. There is no automatic recording or Meeting Notes template in this release.
- **Insights:** Compare the last 7, 30, or 90 days. Rates use the full selected period, including days before a habit was created.

## Development

The [Worker manifest](src/index.ts) defines the database contract and grants. The [React client](blocks/hello-world/src/index.tsx) uses the Notion host bridge, not a standalone web API. Use a compatible Node version (see `package.json`), pnpm, and the Notion CLI. Install with `pnpm install --frozen-lockfile`, run `pnpm check`, then use `ntn workers customblocks dev` for a local preview. The preview uses local data, not production records. Create your own Worker link on first deployment. Never commit `workers.json`, credentials, or local data.

**Privacy and limits:** Anyone with backend access may see the same journal pages and habit history. Position changes are shared. Journal activity uses the page edit timestamp as a proxy, not a body-content check: title edits can count and immediate edits can be missed. The date lookup is not an atomic uniqueness constraint across simultaneous clients. Each source is limited to 999 rows in this version.

## Credits

Bundled [Lucide](https://github.com/lucide-icons/lucide) icons and [Motion](https://github.com/motiondivision/motion) animation patterns: see [LUCIDE-LICENSE](LUCIDE-LICENSE) and [MOTION-LICENSE](MOTION-LICENSE).
