# Daily Rhythm: How to build a habit tracker and daily journal in Notion (4 steps)

I wanted to track my morning workouts, how many pages I read, and how much water I drink in the same place I write my daily journal. A checkbox works for a workout, but if I’ve read 14 of my 20 pages, I want to see those 14 pages.

So I built **Daily Rhythm**. I use squares for workouts, bars for reading, and a line chart for water. For my journal, I click a date and write directly in a Notion page. If I come back that evening, the same date opens the same page.

![Daily Rhythm in dark mode with a numbered journal calendar, workout squares, reading bars and water chart](screenshots/dark.png)

You can build this directly in **Notion AI** or use **your own coding agent**. Both methods use the code in this repo and store your data in your own Notion workspace.

[Skip to the prompt](#step-3-paste-the-prompt) · [See screenshots](#screenshots) · [Developer setup](#development)

## Before you start

- You'll need a [Business or Enterprise workspace with Custom Blocks](https://www.notion.com/help/custom-blocks), [Workers](https://www.notion.com/help/run-custom-code-with-workers) turned on, and permission to create a Worker.
- Start on a **private page**. Anyone with access to your Journal database may be able to read your entries.
- New to custom blocks? Try the [interactive Custom Blocks guide](https://ntn.so/custom-blocks-guide).

## Step 1: Choose where and how to build

Type `/custom` in Notion. Pick **Custom page** if you want Daily Rhythm to fill the page like the screenshot above, or **Custom block** to put it inside an existing dashboard. You may also see **Custom view** for a database tab. For this walkthrough, choose a page or block so you can start with two fresh databases.

In **Build new custom UI**, choose one of these two routes:

### Method 1: Build directly in Notion AI

This is the quickest way. Keep the setup window open and leave the target mention in the chat. That tells Notion AI where to put your tracker. You don’t need to clone the repo or open a terminal.

### Method 2: Develop locally with your coding agent

Choose **Develop locally**. Copy the setup prompt Notion gives you and paste it into your coding agent. Let it finish setting up the Notion CLI and connecting to your workspace first. Then use the Daily Rhythm prompt in Step 3 in that same conversation.

I’d pick this route if you want to change the React components or preview your own design before deploying it to Notion.

## Step 2: Set up your habits and journal

**Starting from scratch?** Skip the manual setup. The prompt in Step 3 asks your agent to create two private databases for you:

- **Habits** stores one row per habit, including its daily goal, icon, chart style, order, and check-in history.
- **Journal** stores one page per date. It only needs a title and a date. You write in the page body, so there’s no separate text field to fill out.

**Already have databases?** Compare them with the [database setup](#database-setup) below. Copy each database link and use the optional instruction in Step 3. If your existing tracker uses one row per day, start fresh rather than overwriting it.

## Step 3: Paste the prompt

Paste this into the Notion AI setup window or your local coding agent. The same prompt works for both.

```text
Build Daily Rhythm in the Notion target I selected using the actual code from https://github.com/keeeeeb/daily-rhythm. Follow PROMPT.md in the repo and keep my selected custom page or inline block format.

Create and connect private Habits and Journal databases in my workspace. Start with the five habits in the README, no check-in history, and an empty journal. Keep the numbered journal calendar, habit grids, counters, Insights, and light and dark modes.

Deploy it to Notion, verify both database connections, and send me links to the tracker and databases. Tell me what you tested and anything I still need to do.
```

If you’re using existing databases, **replace the instruction to create and seed databases** with this:

```text
Use my existing Habits database [HABITS LINK] and Journal database [JOURNAL LINK] instead of creating or seeding new ones. Check their properties against src/index.ts first. Ask me before changing any schema, data, or sharing settings.
```

If your agent can’t open GitHub, [download the ZIP](https://github.com/keeeeeb/daily-rhythm/archive/refs/heads/main.zip), attach it, and ask it to use the attached source instead. The [full setup prompt](PROMPT.md) is also included.

## Step 4: Try it out and make it yours

When the build finishes, try checking off a workout. Then tap **+** on Reading or click the number and enter `20`. The bar should fill all the way. Open **Write entry**, write a few lines, then click today’s date again to check that it reopens the same page.

From there, you can change the icons, colors, goals, and chart styles without editing code. Hold a habit’s icon and drag it to put your most-used habits first.

For example, if you’re learning guitar, try changing **Guitar practice** from a check-off to **15 minutes a day** with a bar chart. Now you can see the difference between picking up the guitar for five minutes and playing for half an hour.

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

For a manual deployment, check `ntn workers availability --json`, run the development checks below, then `ntn workers deploy --name daily-rhythm --json` on first deploy. Place the custom block with `ntn workers customblocks make --key dailyPractice --target <target-block-id> --json`. Use the returned definition’s settings to connect the two data sources. For updates, keep your local Worker link and use `ntn workers deploy --json` without creating another instance.

**Privacy and limits:** Anyone with backend access may see the same journal pages and habit history. Position changes are shared. Journal activity uses the page edit timestamp as a proxy, not a body-content check: title edits can count and immediate edits can be missed. The date lookup is not an atomic uniqueness constraint across simultaneous clients. Each source is limited to 999 rows in this version.

## Credits

Bundled [Lucide](https://github.com/lucide-icons/lucide) icons and [Motion](https://github.com/motiondivision/motion) animation patterns: see [LUCIDE-LICENSE](LUCIDE-LICENSE) and [MOTION-LICENSE](MOTION-LICENSE).
