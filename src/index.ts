import { Worker } from "@notionhq/workers";
const worker = new Worker();
export default worker;
worker.customBlock("dailyPractice", {
  name: "Habits & journal",
  description: "Log daily habits and open a shared journal by date.",
  path: "./blocks/hello-world",
  command: "npx vite build",
  output: "dist",
  version: 1,
  slashCommand: "daily-practice",
  icon: { type: "emoji", emoji: "📓" },
  dataSources: {
    habits: {
      name: "Habits",
      properties: {
        color: { name: "Color", type: "rich_text" },
        chart: { name: "Chart", type: "rich_text" },
        description: { name: "Description", type: "rich_text" },
        goal: { name: "Goal", type: "number" },
        hidden: { name: "Hidden", type: "checkbox" },
        history: { name: "History", type: "rich_text" },
        icon: { name: "Icon", type: "rich_text" },
        name: { name: "Name", type: "title" },
        position: { name: "Position", type: "number" },
        unit: { name: "Unit", type: "rich_text" },
      },
    },
    journal: {
      name: "Journal",
      properties: {
        day: { name: "Day", type: "date" },
        name: { name: "Name", type: "title" },
      },
    },
  },
  grants: [
    { action: "page.read", resource: "data_sources" },
    { action: "page.insert", resource: "data_sources" },
    { action: "page.update", resource: "data_source:habits" },
  ],
});
