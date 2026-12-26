import stride from "./stride.webp";
import "@notionhq/custom-blocks/nds.css";
import { NotionCustomBlock, useTheme } from "@notionhq/custom-blocks/react";
import { NotionDataSource } from "@notionhq/custom-blocks/data-sources";
import { createPage } from "@notionhq/custom-blocks/pages";
import { openPage } from "@notionhq/custom-blocks/navigation";
import { createRoot } from "react-dom/client";
import { useState as state, useEffect, useRef } from "react";
import icons from "./icons.json";
import "./index.css";
import "./rhythm.css";
// https://github.com/lucide-icons/lucide — locally bundled SVG paths, see LUCIDE-LICENSE.
function I({ n, s = 17 }: { n: string; s?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={s}
      height={s}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      dangerouslySetInnerHTML={{
        __html: Object.hasOwn(icons, n)
          ? icons[n as keyof typeof icons]
          : icons.star,
      }}
    />
  );
}
import keywords from "./keywords.json";
const popular =
  "dumbbell book-open droplets flower-2 person-running moon coffee heart notebook-pen guitar person-cycling apple brain footprints sun leaf headphones camera pencil pill code star person-swimming bed salad glass-water person-walking flame timer languages sprout dog".split(
    " ",
  );
const catalog = Array.from(new Set([...popular, ...Object.keys(icons)])).filter(
  (k) => Object.hasOwn(icons, k),
);
const lookupIcons = catalog.map((key) => ({
  key,
  name: key.replaceAll("-", " "),
  words: ((keywords as Record<string, string>)[key] || "").toLowerCase(),
}));
const iconTitle = (key: string) =>
  key.replaceAll("-", " ").replace(/^./, (x) => x.toUpperCase());
function IconPicker({
  selected,
  onPick,
}: {
  selected: string;
  onPick: (key: string) => void;
}) {
  const [q, search] = state(""),
    [take, limit] = state(64);
  const grid = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null);
  const query = q.trim().toLowerCase().replaceAll("-", " ");
  const tokens = query.split(/\s+/);
  const score = ({ name, words }: (typeof lookupIcons)[number]) =>
    name === query
      ? 0
      : name.startsWith(query)
        ? 1
        : name.includes(query)
          ? 2
          : words.split(" ").includes(query)
            ? 3
            : 4;
  const matches = query
    ? lookupIcons
        .filter(({ name, words }) =>
          tokens.every((t) => (name + " " + words).includes(t)),
        )
        .sort((a, b) => score(a) - score(b))
    : lookupIcons;
  function change(v: string) {
    search(v);
    limit(64);
    if (grid.current) grid.current.scrollTop = 0;
  }
  return (
    <div className="iconPick">
      <div className="pickHead">
        <label htmlFor="findIcon">Icon</label>
        <span>
          <I n={selected} s={16} />
          {iconTitle(selected)}
        </span>
      </div>
      <div className="iconQuery">
        <I n="search" s={16} />
        <input
          ref={input}
          id="findIcon"
          aria-label="Search icons"
          type="text"
          autoComplete="off"
          placeholder="Search icons by name or activity"
          value={q}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && q) {
              e.preventDefault();
              e.stopPropagation();
              change("");
            }
            if (e.key === "Enter" && matches.length) {
              e.preventDefault();
              onPick(matches[0].key);
            }
            if (e.key === "ArrowDown") {
              e.preventDefault();
              grid.current?.querySelector("button")?.focus();
            }
          }}
        />
        {q && (
          <button
            type="button"
            aria-label="Clear icon search"
            onClick={() => {
              change("");
              input.current?.focus();
            }}
          >
            <I n="x" s={15} />
          </button>
        )}
      </div>
      <div
        ref={grid}
        className="iconGrid"
        role="group"
        aria-label="Habit icons"
        onScroll={(e) => {
          const g = e.currentTarget;
          if (
            g.scrollHeight - g.scrollTop - g.clientHeight < 70 &&
            take < matches.length
          )
            limit(take + 64);
        }}
      >
        {matches.slice(0, take).map(({ key }) => (
          <button
            key={key}
            type="button"
            aria-label={iconTitle(key)}
            title={iconTitle(key)}
            aria-pressed={key === selected}
            onClick={() => onPick(key)}
          >
            <I n={key} s={19} />
          </button>
        ))}
        {!matches.length && (
          <p role="status">No icons found. Try “water” or “sleep”.</p>
        )}
      </div>
    </div>
  );
}

const colors = [
    "purple",
    "orange",
    "green",
    "blue",
    "pink",
    "yellow",
    "teal",
    "red",
    "brown",
  ],
  range = (n: number) => Array.from({ length: n }, (_, i) => i),
  iso = (d: Date) =>
    [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-"),
  date = (d: string) => new Date(d + "T12:00:00"),
  add = (d: string, i: number) => {
    let a = date(d);
    a.setDate(a.getDate() + i);
    return iso(a);
  },
  fmt = (
    d: string,
    options: Intl.DateTimeFormatOptions = {
      month: "long",
      day: "numeric",
      year: "numeric",
    },
  ) => date(d).toLocaleDateString("en-US", options),
  ds = (k: string) => NotionDataSource.fromKey(k);
function parts(s: string) {
  if (typeof s !== "string") throw Error("Expected text");
  return (s.match(/[\s\S]{1,950}/gu) || []).map((content) => ({
    type: "text",
    text: { content },
  }));
}
const rich = (s: string) => ({
    type: "rich_text" as const,
    richText: parts(s),
  }),
  title = (s: string) => ({ type: "title" as const, title: parts(s) }),
  num = (number: number) => ({ type: "number" as const, number }),
  get = (r: any, k: string) => {
    let p = r.data.getPropertyByKey(k);
    if (p?.restricted) throw Error("Restricted property: " + k);
    return p?.type === "title" || p?.type === "rich_text"
      ? (p.title ?? p.richText ?? [])
          .map((t: any) => t.plainText ?? t.text?.content ?? "")
          .join("")
      : p?.[p.type];
  };
function ok(r: any) {
  if (r.status === "error") throw Error(r.error.message || r.error.code);
  return r;
}
function habit(r: any) {
  let history = JSON.parse(get(r, "history") || "{}");
  if (
    !history ||
    Array.isArray(history) ||
    typeof history !== "object" ||
    Object.values(history).some((v) => typeof v !== "number")
  )
    throw Error("Invalid habit history. Check the History column.");
  return {
    r,
    name: get(r, "name") || "Untitled",
    description: get(r, "description") || "",
    chart:
      get(r, "chart") === "line"
        ? "line"
        : get(r, "chart") === "bar"
          ? "bar"
          : get(r, "icon") === "droplets"
            ? "line"
            : "bar",
    icon: get(r, "icon") || "star",
    color: colors.includes(get(r, "color")) ? get(r, "color") : "blue",
    goal: Math.max(1, get(r, "goal") || 1),
    unit: get(r, "unit") || "",
    history,
    hidden: get(r, "hidden"),
    pos: get(r, "position") || 0,
  };
}
// The bridge exposes properties and edit timestamps, not body blocks.
function journal(rows: any[]) {
  const history: Record<string, number> = {},
    pages: Record<string, any> = {};
  for (const r of rows) {
    const d = get(r, "day")?.start?.slice(0, 10);
    if (!d) continue;
    const written =
      Date.parse(r.data.lastEditedTime) > Date.parse(r.data.createdTime);
    if (written) history[d] = 1;
    if (!pages[d] || written) pages[d] = r.page;
  }
  return {
    name: "Daily journal",
    icon: "notebook-pen",
    color: "purple",
    history,
    pages,
    goal: 1,
    unit: "",
    j: true,
  };
}
function lookup(day: string) {
  return new Promise<any>((resolve, reject) => {
    let stop = () => {};
    stop = ds("journal")
      .createQuery({ filter: { key: "day", date: { equals: day } } })
      .subscribe({
        limit: 5,
        onSnapshot(s) {
          if (s.status === "loading") return;
          queueMicrotask(() => stop());
          if (s.status === "error") reject(Error(s.error.message));
          else resolve(s.items[0]?.page);
        },
        onError(e) {
          reject(Error(e.message));
        },
      });
  });
}
function App() {
  const [today, setToday] = state(iso(new Date())),
    day = today,
    [list, setList] = state(false),
    [insights, report] = state(false),
    [period, span] = state(7),
    [remaining, filter] = state(false),
    [data, set] = state<any>({}),
    [err, error] = state(""),
    [busy, wait] = state(false),
    [modal, show] = state(""),
    [h, choose] = state<any>({}),
    [month, move] = state(""),
    [val, value] = state(""),
    [reload, retry] = state(0);
  type Change = { id: string; d: string; v: number };
  const [pending, put] = state<Change[]>([]),
    queues = useRef(new Map<string, Promise<void>>());
  const latest = useRef(new Map<string, object>());
  const lock = useRef(false),
    cache = useRef<any>({}),
    dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let id = setInterval(() => setToday(iso(new Date())), 20000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    let off = false,
      stops: Function[] = [];
    for (let key of ["habits", "journal"]) {
      const source = ds(key);
      source
        .get()
        .then((result) => {
          if (off) return;
          if (ok(result).type !== "available")
            throw Error("Check access and binding for " + key);
          stops.push(
            source.createQuery().subscribe({
              limit: 999,
              onSnapshot(s) {
                if (off || s.status === "loading") return;
                try {
                  ok(s);
                  if (s.hasMore)
                    throw Error(
                      "More than 999 rows in " +
                        key +
                        ". Narrow the database before continuing.",
                    );
                  const v =
                    key === "habits"
                      ? s.items.map(habit).sort((a, b) => a.pos - b.pos)
                      : journal(s.items);
                  set((old: any) => ({ ...old, [key]: v }));
                } catch (e: any) {
                  error(e.message);
                }
              },
              onError: (e) => error(e.message),
            }),
          );
        })
        .catch((e) => error(e.message));
    }
    return () => {
      off = true;
      stops.forEach((fn) => fn());
    };
  }, [reload]);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal]);
  const backdropPress = useRef(false);
  function outside(e: React.MouseEvent<HTMLDialogElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return e.target === e.currentTarget &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  }
  const close = () => {
    show("");
    error("");
  };
  async function run(fn: () => Promise<void>) {
    if (lock.current) return;
    wait(true);
    lock.current = true;
    error("");
    try {
      await fn();
      show("");
    } catch (e: any) {
      error(e.message || "Could not save. Check access and refresh.");
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  const [ordering, order] = state<string[] | null>(null);
  const holding = useRef(false),
    suppress = useRef(0);
  const keyOf = (a: any): string => (a.j ? "journal" : a.r.page.target.pageId);
  const rank = (a: any): number => (a.j ? -1 : a.pos);
  function relocate(source: string, target: string) {
    if (source === target || lock.current || ordering) return;
    const next = [...all],
      from = next.findIndex((a) => keyOf(a) === source),
      to = next.findIndex((a) => keyOf(a) === target);
    if (from < 0 || to < 0) return;
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    const anchor = next.findIndex((a) => a.j);
    const changes = new Map<any, number>();
    if (!item.j) {
      const lo = next[to - 1],
        hi = next[to + 1];
      changes.set(
        item,
        lo && hi ? (rank(lo) + rank(hi)) / 2 : lo ? rank(lo) + 1 : rank(hi) - 1,
      );
    } else if (to > from) {
      let n = from ? rank(next[from - 1]) : -1 - (to - from + 1);
      for (let i = from; i < to; i++)
        changes.set(next[i], n + ((-1 - n) * (i - from + 1)) / (to - from + 1));
    } else {
      let n = next[from + 1] ? rank(next[from + 1]) : from - to;
      for (let i = to + 1; i <= from; i++)
        changes.set(next[i], -1 + ((n + 1) * (i - to)) / (from - to + 1));
    }
    const val = (x: any) => changes.get(x) ?? rank(x);
    if (next.some((x, i) => i && val(next[i - 1]) >= val(x)))
      next.forEach((x, i) => {
        if (!x.j) changes.set(x, i - anchor - 1);
      });
    order(next.map(keyOf));
    void run(async () => {
      for (const [x, pos] of changes) {
        ok(await x.r.page.updateByKey({ properties: { position: num(pos) } }));
        set((old: any) => ({
          ...old,
          habits: old.habits.map((a: any) =>
            keyOf(a) === keyOf(x) ? { ...a, pos } : a,
          ),
        }));
      }
    }).finally(() => order(null));
  }
  function beginMove(e: React.PointerEvent<HTMLElement>) {
    if (e.button !== 0 || !e.isPrimary || holding.current || busy || ordering)
      return;
    const icon = e.currentTarget,
      card = icon.closest("article")!,
      parent = card.parentElement!,
      pid = e.pointerId;
    const x = e.clientX,
      y = e.clientY,
      items = Array.from(
        parent.querySelectorAll<HTMLElement>("article[data-habit]"),
      );
    const start = items.indexOf(card);
    if (start < 0 || items.length < 2) return;
    holding.current = true;
    suppress.current = 0;
    let active = false,
      dx = x,
      dy = y,
      at = start,
      frame = 0,
      base = card.getBoundingClientRect();
    const timer = window.setTimeout(() => {
      if (!icon.isConnected) return finish();
      active = true;
      icon.setPointerCapture(pid);
      dismiss();
      parent.classList.add("sorting");
      card.classList.add("lifted");
      draw();
    }, 320);
    function draw() {
      if (!card.isConnected) return finish();
      const scroll = dy < 45 ? -9 : dy > innerHeight - 45 ? 9 : 0;
      if (scroll) window.scrollBy(0, scroll);
      const rects = items.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - (parseFloat(el.style.getPropertyValue("--mx")) || 0),
          y: r.top - (parseFloat(el.style.getPropertyValue("--my")) || 0),
          w: r.width,
          h: r.height,
        };
      });
      const origin = rects[start]!;
      const over = rects.findIndex(
        (r) => dx >= r.x && dx <= r.x + r.w && dy >= r.y && dy <= r.y + r.h,
      );
      if (over >= 0) at = over;
      items.forEach((el, i) => {
        const dest =
            rects[
              i + (i > start && i <= at ? -1 : i < start && i >= at ? 1 : 0)
            ]!,
          r = rects[i]!;
        el.style.setProperty(
          "--mx",
          (i === start ? dx - x + base.left - origin.x : dest.x - r.x) + "px",
        );
        el.style.setProperty(
          "--my",
          (i === start ? dy - y + base.top - origin.y : dest.y - r.y) + "px",
        );
      });
      frame = requestAnimationFrame(draw);
    }
    function track(ev: PointerEvent) {
      if (ev.pointerId !== pid) return;
      dx = ev.clientX;
      dy = ev.clientY;
      if (!active && Math.hypot(dx - x, dy - y) > 7) finish();
    }
    function stopScroll(ev: TouchEvent) {
      if (active && ev.cancelable) ev.preventDefault();
    }
    function finish(ev?: Event) {
      if (ev instanceof PointerEvent && ev.pointerId !== pid) return;
      if (ev instanceof KeyboardEvent && ev.key !== "Escape") return;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      holding.current = false;
      window.removeEventListener("pointermove", track);
      icon.removeEventListener("touchmove", stopScroll);
      for (const t of [
        "pointerup",
        "pointercancel",
        "blur",
        "keydown",
        "lostpointercapture",
      ])
        window.removeEventListener(t, finish);
      if (!active) return;
      suppress.current = performance.now() + 500;
      if (icon.hasPointerCapture(pid)) icon.releasePointerCapture(pid);
      parent.classList.remove("sorting");
      card.classList.remove("lifted");
      items.forEach((el) => {
        el.style.removeProperty("--mx");
        el.style.removeProperty("--my");
      });
      if (ev?.type === "pointerup")
        relocate(card.dataset.habit!, items[at]!.dataset.habit!);
    }
    icon.addEventListener("touchmove", stopScroll, { passive: false });
    window.addEventListener("pointermove", track);
    for (const t of [
      "pointerup",
      "pointercancel",
      "blur",
      "keydown",
      "lostpointercapture",
    ])
      window.addEventListener(t, finish);
  }
  const all: any[] = [
      data.journal,
      ...(data.habits || [])
        .filter((x: any) => !x.hidden)
        .map((a: any) => {
          const history = { ...a.history };
          for (const op of pending)
            if (op.id === a.r.page.target.pageId) history[op.d] = op.v;
          return { ...a, history };
        }),
    ]
      .filter(Boolean)
      .sort((a, b) =>
        ordering
          ? ordering.indexOf(keyOf(a)) - ordering.indexOf(keyOf(b))
          : rank(a) - rank(b),
      ),
    ready = data.journal && data.habits,
    done = (a: any, d: string) => (a.history[d] || 0) >= a.goal,
    count = (a: any) =>
      Object.keys(a.history).filter((d) => d <= day && done(a, d)).length,
    streak = (a: any) => {
      let i = 0,
        d = done(a, day) ? day : add(day, -1);
      while (done(a, d)) {
        i++;
        d = add(d, -1);
      }
      return i;
    },
    days = (n: number) => range(n).map((i) => add(day, i + 1 - n)),
    stats = (a: any) =>
      `${streak(a)} day streak · ${count(a)} days ${a.j ? "written" : "completed"}`;
  function write(d: string) {
    show("");
    run(async () => {
      let p = data.journal.pages[d] || cache.current[d] || (await lookup(d));
      if (!p) {
        let r = await createPage({
          parent: ds("journal"),
          properties: {
            name: title(fmt(d)),
            day: { type: "date", date: { start: d } },
          },
        });
        if (r.status === "error") {
          p = await lookup(d);
          if (!p) throw Error(r.error.message);
        } else p = r.page;
        cache.current[d] = p;
      }
      ok(await openPage(p, { mode: "side_peek" }));
    });
  }
  function log(a: any, d: string, v: number) {
    // Update every view synchronously. Only serialize writes to the same habit.
    const id: string = a.r.page.target.pageId;
    commit(a, [{ id, d, v }]);
  }
  function commit(a: any, ops: Change[]) {
    const { id, d } = ops[0]!;
    const slot = (op: Change) => id + ":" + op.d;
    for (const op of ops) latest.current.set(slot(op), op);
    put((old) => [...old, ...ops]);
    show("");
    const work = (queues.current.get(id) ?? Promise.resolve()).then(
      async () => {
        try {
          if (!ops.some((op) => latest.current.get(slot(op)) === op)) return;
          const fresh = ok(await a.r.page.get());
          const active = ops.filter(
            (op) => latest.current.get(slot(op)) === op,
          );
          if (!active.length) return;
          const patch = Object.fromEntries(active.map((op) => [op.d, op.v]));
          if (!fresh.data.getPropertyByKey("history"))
            throw Error("Cannot read History.");
          const hist = { ...habit(fresh).history, ...patch };
          ok(
            await a.r.page.updateByKey({
              properties: { history: rich(JSON.stringify(hist)) },
            }),
          );
          set((old: any) => ({
            ...old,
            habits: old.habits.map((x: any) =>
              x.r.page.target.pageId === id
                ? { ...x, history: { ...x.history, ...patch } }
                : x,
            ),
          }));
        } catch (e: any) {
          error(
            `${a.name} · ${fmt(d)}: couldn’t confirm the change. ${e.message || "Refresh to check."}`,
          );
          retry((n) => n + 1);
        } finally {
          for (const op of ops)
            if (latest.current.get(slot(op)) === op)
              latest.current.delete(slot(op));
          put((old) => old.filter((other) => !ops.includes(other)));
          if (queues.current.get(id) === work) queues.current.delete(id);
        }
      },
    );
    queues.current.set(id, work);
  }
  function act(a: any, d: string) {
    if (a.j) return write(d);
    if (a.goal === 1) return log(a, d, done(a, d) ? 0 : 1);
    choose({ ...a, d });
    value(String(a.history[d] || 0));
    show("Log progress");
  }
  function edit(a?: any) {
    choose(
      a || {
        name: "",
        goal: 1,
        icon: "star",
        unit: "",
        description: "",
        color: "teal",
      },
    );
    show(a ? "Edit habit" : "New habit");
  }
  function save() {
    run(async () => {
      const properties = {
        name: title(h.name.trim()),
        description: rich(h.description),
        color: rich(h.color),
        chart: rich(h.chart ?? (h.icon === "droplets" ? "line" : "bar")),
        icon: rich(h.icon),
        unit: rich(h.goal > 1 ? h.unit : ""),
        goal: num(+h.goal),
      };
      if (h.r) ok(await h.r.page.updateByKey({ properties }));
      else
        ok(
          await createPage({
            parent: ds("habits"),
            properties: {
              ...properties,
              history: rich("{}"),
              position: num(
                Math.max(0, ...data.habits.map((a: any) => a.pos)) + 1,
              ),
            },
          }),
        );
    });
  }
  function archive(a: any) {
    run(async () => {
      ok(
        await a.r.page.updateByKey({
          properties: { hidden: { type: "checkbox", checkbox: !a.hidden } },
        }),
      );
    });
  }
  function details(a: any) {
    choose(a);
    move(day.slice(0, 7) + "-01");
    show("Calendar");
  }
  const btn = (
      n: string,
      t: string,
      click: () => void,
      disabled = false,
      cls = "",
    ) => (
      <button
        type="button"
        title={t}
        aria-label={t}
        className={cls}
        onClick={click}
        disabled={disabled}
      >
        <I n={n} />
      </button>
    ),
    warning = err && (
      <aside role="alert">
        {err}{" "}
        <button
          onClick={() => {
            error("");
            retry(reload + 1);
          }}
        >
          Refresh
        </button>
      </aside>
    );
  const tip = useRef<HTMLDivElement>(null);
  function dismiss() {
    if (tip.current) tip.current.hidden = true;
  }
  useEffect(() => {
    window.addEventListener("scroll", dismiss, true);
    window.addEventListener("resize", dismiss);
    return () => {
      window.removeEventListener("scroll", dismiss, true);
      window.removeEventListener("resize", dismiss);
    };
  }, []);
  function hint(cell: HTMLButtonElement, label: string) {
    const el = tip.current;
    if (!el) return;
    const box = cell.getBoundingClientRect();
    el.textContent = label;
    el.hidden = false;
    const left = Math.max(
      6,
      Math.min(
        innerWidth - el.offsetWidth - 6,
        box.left + box.width / 2 - el.offsetWidth / 2,
      ),
    );
    const y = box.top - el.offsetHeight - 9;
    el.style.left = left + "px";
    el.style.top = (y < 4 ? box.bottom + 8 : y) + "px";
  }
  function chart(a: any) {
    let line = a.chart === "line" && a.goal > 1,
      n = list ? 7 : a.j ? 28 : a.goal === 1 ? 182 : 16,
      D = days(n),
      max = line
        ? Math.max(a.goal, ...D.map((d) => a.history[d] || 0))
        : a.goal,
      pct = (d: string) =>
        Math.min(100, Math.max(0, (100 * (a.history[d] || 0)) / max));
    return (
      <div
        key={day}
        className={
          "chart " +
          (list
            ? "week"
            : a.goal === 1
              ? a.j
                ? "weeks"
                : "map"
              : line
                ? "line"
                : "bars")
        }
      >
        {!list && line && (
          <svg
            aria-hidden="true"
            viewBox="0 0 320 100"
            preserveAspectRatio="none"
          >
            <polygon
              points={
                "10,100 " +
                D.map((d, i) => `${10 + i * 20},${96 - pct(d) * 0.9}`).join(
                  " ",
                ) +
                " 310,100"
              }
              fill="currentColor"
              opacity=".12"
            />
            <polyline
              points={D.map(
                (d, i) => `${10 + i * 20},${96 - pct(d) * 0.9}`,
              ).join(" ")}
              stroke="currentColor"
              strokeWidth="2.5"
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
        {D.map((d, index) => {
          const label =
            fmt(d, {
              weekday: "short",
              month: "short",
              day: "numeric",
              year: "numeric",
            }) +
            " · " +
            (a.goal > 1
              ? `${a.history[d] || 0} ${a.unit}`
              : done(a, d)
                ? a.j
                  ? "Written"
                  : "Done"
                : a.j
                  ? "Open journal"
                  : "Not done");
          return (
            <button
              key={d}
              style={
                {
                  "--step": `${Math.min(20, Math.floor(index / (n > 30 ? 7 : 1))) * 14}ms`,
                } as any
              }
              onPointerEnter={(e) => {
                if (e.pointerType !== "touch") hint(e.currentTarget, label);
              }}
              onPointerLeave={dismiss}
              onFocus={(e) => {
                if (e.currentTarget.matches(":focus-visible"))
                  hint(e.currentTarget, label);
              }}
              onBlur={dismiss}
              data-day={d}
              onPointerDown={dismiss}
              onKeyDown={(e) => {
                if (e.key === "Escape") dismiss();
              }}
              aria-label={a.name + " · " + label}
              tabIndex={list || d === day ? 0 : -1}
              disabled={busy}
              className={
                (done(a, d) ? "hit " : "") + (day === d ? "current" : "")
              }
              onClick={() => act(a, d)}
            >
              {!list &&
                (a.j ? (
                  date(d).getDate()
                ) : a.goal > 1 ? (
                  <i
                    style={
                      line
                        ? { bottom: `${4 + pct(d) * 0.9}%` }
                        : {
                            height: "100%",
                            transform: `scaleY(${pct(d) / 100})`,
                          }
                    }
                  />
                ) : null)}
            </button>
          );
        })}
      </div>
    );
  }
  const shift = (i: number) =>
      iso(
        new Date(date(month).getFullYear(), date(month).getMonth() + i, 1, 12),
      ),
    field = (k: string) => ({
      value: h[k],
      onChange: (e: any) => choose({ ...h, [k]: e.target.value }),
    });

  const palette: Record<string, string[]> = {
    purple: ["#8360dd", "#b19aff"],
    orange: ["#e76a20", "#ff9b52"],
    green: ["#238461", "#6addac"],
    blue: ["#2875cd", "#6bbafc"],
    pink: ["#d7447f", "#ff82ac"],
    yellow: ["#c58b12", "#f6c74c"],
    teal: ["#06848a", "#46ced9"],
    red: ["#db4441", "#fc8177"],
    brown: ["#93624a", "#e1aa84"],
  };
  function tint(c: string) {
    const pair = palette[c] ?? palette.purple;
    return {
      "--accent": pair[theme === "dark" ? 1 : 0],
      "--ink": pair[0],
    } as any;
  }
  function best(a: any) {
    let last = "",
      n = 0,
      b = 0;
    for (const d of Object.keys(a.history)
      .filter((d) => d <= day && done(a, d))
      .sort()) {
      n = last && add(last, 1) === d ? n + 1 : 1;
      last = d;
      b = Math.max(b, n);
    }
    return b;
  }
  function reportView() {
    const dates = days(period),
      rows = all.map((a) => ({ a, n: dates.filter((d) => done(a, d)).length }));
    const total = rows.reduce((t, r) => t + r.n, 0);
    return (
      <div className="report">
        <header>
          <h2>Completion by habit</h2>
          <nav aria-label="Reporting period">
            {[7, 30, 90].map((n) => (
              <button
                key={n}
                className={period === n ? "active" : ""}
                aria-pressed={period === n}
                onClick={() => span(n)}
              >
                {n} days
              </button>
            ))}
          </nav>
        </header>
        <p>
          {total} of {period * all.length} daily goals reached ·{" "}
          {fmt(dates[0], { month: "short", day: "numeric" })} –{" "}
          {fmt(day, { month: "short", day: "numeric" })}
        </p>
        <div className="towers" key={period}>
          {rows.map(({ a, n }, i) => {
            const percent = Math.round((n * 100) / period);
            return (
              <button
                key={i}
                style={{ ...tint(a.color), "--delay": delay(i) }}
                title={a.name + " · " + n + " of " + period + " days"}
                onClick={() => details(a)}
              >
                <strong>{percent}%</strong>
                <div className="track">
                  <i style={{ height: `${(n * 100) / period}%` }} />
                </div>
                <I n={a.icon} s={22} />
                <span>{a.name}</span>
              </button>
            );
          })}
        </div>
        <header className="breakdown">
          <h2>Streaks</h2>
          <span>All time</span>
        </header>
        <div className="records">
          <div>
            <span>Habit</span>
            <span>Current</span>
            <span>Best</span>
            <span>Days done</span>
          </div>
          {all.map((a, i) => (
            <button key={i} style={tint(a.color)} onClick={() => details(a)}>
              <span>
                <I n={a.icon} />
                {a.name}
              </span>
              <span>{streak(a)}</span>
              <span>{best(a)}</span>
              <span>{count(a)}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  const finished = all.filter((a) => done(a, day)).length;
  const hostTheme = useTheme();
  const [override, change] = state<"light" | "dark" | null>(() => {
    try {
      const m = localStorage.getItem("daily-rhythm-mode");
      return m === "dark" || m === "light" ? m : null;
    } catch {
      return null;
    }
  });
  const theme = override ?? hostTheme;
  const flip = () => {
    const m = theme === "dark" ? "light" : "dark";
    change(m);
    try {
      localStorage.setItem("daily-rhythm-mode", m);
    } catch {}
  };
  // Stagger by index with a cap for long collections, following https://github.com/motiondivision/motion
  const delay = (i: number) => `${Math.min(i, 7) * 42}ms`;
  return (
    <div className="nds surface" data-display-mode={theme}>
      <main>
        <div ref={tip} role="tooltip" hidden className="dateTip" />
        <header className="mast">
          <div className="brand">
            <img key={finished} alt="" src={stride} />
            <div>
              <div className="stamp">
                {fmt(day, { weekday: "long", month: "long", day: "numeric" })}
              </div>
              <h1>
                Daily rhythm<span>.</span>
              </h1>
            </div>
          </div>
          <div className="actions">
            {btn(
              theme === "dark" ? "sun" : "moon",
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
              flip,
              false,
              "theme",
            )}
            {btn("archive", "Archived habits", () => show("Archived habits"))}
            <button
              className="primary"
              aria-label="New habit"
              disabled={!ready}
              onClick={() => edit()}
            >
              <I n="plus" />
              New habit
            </button>
          </div>
        </header>
        {!modal && warning}
        {!ready && !err && <p role="status">Loading habits…</p>}
        {ready && (
          <>
            <div className="modeBar">
              <nav className="modes" aria-label="Dashboard">
                <button aria-pressed={!insights} onClick={() => report(false)}>
                  <I n="circle-check" />
                  Today
                </button>
                <button aria-pressed={insights} onClick={() => report(true)}>
                  <I n="chart-column" />
                  Insights
                </button>
              </nav>
              {!insights && (
                <nav aria-label="Layout" className="switcher">
                  {btn(
                    "layout-grid",
                    "Cards",
                    () => setList(false),
                    false,
                    !list ? "active" : "",
                  )}
                  {btn(
                    "list",
                    "List",
                    () => setList(true),
                    false,
                    list ? "active" : "",
                  )}
                </nav>
              )}
            </div>
            {insights ? (
              reportView()
            ) : (
              <>
                <section className="summary">
                  <div className="summaryText" aria-busy={pending.length > 0}>
                    <span role="status" key={finished}>
                      <strong>
                        {finished} of {all.length}
                      </strong>{" "}
                      complete
                    </span>
                  </div>
                  <div className="segments" aria-hidden="true">
                    {[...all]
                      .sort(
                        (a, b) => Number(done(b, day)) - Number(done(a, day)),
                      )
                      .map((a, i) => (
                        <i
                          key={i}
                          style={tint(a.color)}
                          className={done(a, day) ? "fill" : ""}
                        />
                      ))}
                  </div>
                  <button
                    className="filter"
                    aria-pressed={remaining}
                    onClick={() => filter(!remaining)}
                  >
                    <I n="list-filter" s={15} />
                    {remaining ? "Show all" : "To do"}
                    {!remaining && ` (${all.length - finished})`}
                  </button>
                </section>
                {remaining && finished === all.length && (
                  <div className="clear">
                    <I n="check-check" s={26} />
                    All done for today.
                  </div>
                )}
                <div
                  key={list ? "list" : "grid"}
                  className={list ? "rows" : "cards"}
                >
                  {all.map((a, i) => {
                    const checked = done(a, day),
                      has = a.pages?.[day],
                      action = a.j
                        ? has
                          ? "Open entry"
                          : "Write entry"
                        : a.goal > 1
                          ? "Log progress"
                          : checked
                            ? "Undo"
                            : "Mark done";
                    if (remaining && checked) return null;
                    return (
                      <article
                        data-habit={keyOf(a)}
                        key={keyOf(a)}
                        style={
                          {
                            "--delay": delay(i),
                            ...tint(a.color),
                          } as any
                        }
                      >
                        <div className="top">
                          <button
                            className="name"
                            title="View calendar and streak"
                            onClick={(e) => {
                              if (
                                !e.detail ||
                                performance.now() > suppress.current
                              )
                                details(a);
                            }}
                            aria-description="Hold the icon to reorder, or use Alt and the up or down arrow."
                            onKeyDown={(e) => {
                              if (
                                e.altKey &&
                                ["ArrowUp", "ArrowDown"].includes(e.key)
                              ) {
                                e.preventDefault();
                                const row = e.currentTarget.closest("article")!;
                                const other =
                                  e.key === "ArrowUp"
                                    ? row.previousElementSibling
                                    : row.nextElementSibling;
                                if (
                                  other instanceof HTMLElement &&
                                  other.dataset.habit
                                )
                                  relocate(keyOf(a), other.dataset.habit);
                              }
                            }}
                          >
                            <b
                              className="grip"
                              title="Hold and drag to reorder"
                              onPointerDown={beginMove}
                              onContextMenu={(e) => e.preventDefault()}
                            >
                              <I n={a.icon} s={21} />
                            </b>
                            <div>
                              <strong>{a.name}</strong>
                              {a.description?.trim() ? (
                                <small className="subline">
                                  {a.description}
                                </small>
                              ) : (
                                <small className="metrics">
                                  <I n="flame" s={14} />
                                  {streak(a)}-day streak
                                  <span className="totalCount">
                                    <em /> {count(a)}{" "}
                                    {a.j ? "days written" : "total days"}
                                  </span>
                                </small>
                              )}
                            </div>
                          </button>
                          {!a.j &&
                            btn("settings-2", "Edit " + a.name, () => edit(a))}
                          {a.goal > 1 ? (
                            <div
                              className="stepper"
                              role="group"
                              aria-label={a.name + " progress"}
                            >
                              {btn(
                                "minus",
                                "Decrease " + a.name,
                                () =>
                                  log(
                                    a,
                                    day,
                                    Math.max(0, (a.history[day] || 0) - 1),
                                  ),
                                !(a.history[day] > 0),
                              )}
                              <button
                                className="amount"
                                aria-label={action + " · " + a.name}
                                onClick={() => act(a, day)}
                                title={`Set ${a.unit || "amount"}`}
                              >
                                <span key={a.history[day] || 0}>
                                  {a.history[day] || 0}
                                </span>
                                /{a.goal}
                                <small>{a.unit}</small>
                              </button>
                              {btn("plus", "Increase " + a.name, () =>
                                log(a, day, (a.history[day] || 0) + 1),
                              )}
                            </div>
                          ) : (
                            <button
                              className={
                                "action " +
                                (checked ? "checked" : "") +
                                (a.goal === 1 && !a.j ? " circle" : "")
                              }
                              disabled={busy}
                              onClick={() => act(a, day)}
                              aria-label={action + " · " + a.name}
                              title={action}
                              aria-pressed={!a.j ? checked : undefined}
                            >
                              {a.j ? (
                                <>
                                  <I n={has ? "arrow-up-right" : "plus"} />
                                  <span>{busy ? "Opening…" : action}</span>
                                </>
                              ) : (
                                <I n="check" s={20} />
                              )}
                            </button>
                          )}
                        </div>
                        {chart(a)}
                        {!list && (
                          <footer>
                            <span>
                              {fmt(
                                add(day, a.j ? -27 : a.goal === 1 ? -181 : -15),
                                {
                                  month: "short",
                                  day: "numeric",
                                },
                              )}
                            </span>
                            <span>
                              {day === today
                                ? "Today"
                                : fmt(day, { month: "short", day: "numeric" })}
                            </span>
                          </footer>
                        )}
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
        <dialog
          style={tint(h.color)}
          ref={dialog}
          onPointerDownCapture={(e) => {
            backdropPress.current = e.button === 0 && outside(e);
          }}
          onPointerCancel={() => { backdropPress.current = false; }}
          onClick={(e) => {
            if (!busy && backdropPress.current && outside(e)) close();
            backdropPress.current = false;
          }}
          aria-labelledby="heading"
          onCancel={(e) => {
            e.preventDefault();
            if (!busy) close();
          }}
        >
          <header>
            <h2 id="heading">
              {modal === "Calendar" || modal === "Log progress"
                ? h.name
                : modal}
            </h2>
            {btn("x", "Close", close, busy)}
          </header>
          {warning}
          {modal === "Archived habits" && (
            <>
              {!data.habits?.some((a: any) => a.hidden) && (
                <p>No archived habits.</p>
              )}
              {data.habits
                ?.filter((a: any) => a.hidden)
                .map((a: any, i: number) => (
                  <section key={i}>
                    {a.name}
                    <button onClick={() => archive(a)}>Restore</button>
                  </section>
                ))}
            </>
          )}
          {modal === "Calendar" && (
            <>
              <div className="habStats" aria-label={stats(h)}>
                {[
                  [streak(h), "Streak"],
                  [best(h), "Best streak"],
                  [count(h), h.j ? "Days written" : "Days done"],
                ].map(([n, t]) => (
                  <div key={t}>
                    <strong>{n}</strong>
                    {t}
                  </div>
                ))}
              </div>
              {h.description && <p>{h.description}</p>}
              <header>
                {btn("chevron-left", "Previous month", () => move(shift(-1)))}
                {fmt(month, { month: "long", year: "numeric" })}
                {btn(
                  "chevron-right",
                  "Next month",
                  () => move(shift(1)),
                  shift(1) > today,
                )}
              </header>
              <div className="cal" key={month}>
                {"MTWTFSS".split("").map((c, i) => (
                  <small key={i}>{c}</small>
                ))}
                {range((date(month).getDay() + 6) % 7).map((i) => (
                  <i key={i} />
                ))}
                {range(date(add(shift(1), -1)).getDate()).map((i) => {
                  let d = add(month, i);
                  return (
                    <button
                      key={d}
                      disabled={d > today || busy}
                      title={fmt(d)}
                      className={
                        done(h, d) ? "primary" : d === day ? "active" : ""
                      }
                      onClick={() => act(h, d)}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              <p>
                {h.j
                  ? "Choose a date and write directly on the page. Edits after creation count toward your streak."
                  : "Select a date to change your progress."}
              </p>
            </>
          )}
          {modal === "Log progress" && (
            <div className="form">
              <label>
                {fmt(h.d)} · Goal: {h.goal} {h.unit}
                <input
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter")
                      dialog.current
                        ?.querySelector<HTMLButtonElement>(".primary")
                        ?.click();
                  }}
                  required
                  type="number"
                  min="0"
                  step="any"
                  value={val}
                  onChange={(e) => value(e.target.value)}
                />
              </label>
              <button
                className="primary"
                onClick={() => log(h, h.d, +val)}
                disabled={busy || !val || +val < 0 || !Number.isFinite(+val)}
              >
                Save progress
              </button>
            </div>
          )}
          {modal.endsWith("habit") && (
            <div className="form editor">
              <div className="iconPreview">
                <b key={h.icon}>
                  <I n={h.icon} s={32} />
                </b>
                <strong>{h.name.trim() || "New habit"}</strong>
              </div>
              <label>
                Habit name
                <input autoFocus required maxLength={80} {...field("name")} />
              </label>
              <label>
                Description
                <textarea maxLength={3000} {...field("description")} />
              </label>
              <nav>
                <label>
                  Daily goal
                  <input
                    required
                    min="1"
                    max="999999"
                    type="number"
                    {...field("goal")}
                  />
                </label>
                <label>
                  Unit
                  <input
                    placeholder="pages, minutes…"
                    disabled={+h.goal === 1}
                    maxLength={18}
                    {...field("unit")}
                  />
                </label>
              </nav>
              {+h.goal > 1 ? (
                <fieldset className="plotChoice">
                  <legend>Chart style</legend>
                  {["bar", "line"].map((style) => {
                    const selected =
                      (h.chart ?? (h.icon === "droplets" ? "line" : "bar")) ===
                      style;
                    return (
                      <button
                        key={style}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => choose({ ...h, chart: style })}
                      >
                        <svg
                          width="28"
                          height="20"
                          viewBox="0 0 28 20"
                          aria-hidden="true"
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          {style === "bar" ? (
                            <path
                              strokeWidth="4"
                              d="M3 17V11 M10 17V4 M17 17V9 M24 17V3"
                            />
                          ) : (
                            <path strokeWidth="2.4" d="M2 16L10 6L17 12L26 3" />
                          )}
                        </svg>
                        {style === "bar" ? "Bar" : "Line"}
                      </button>
                    );
                  })}
                </fieldset>
              ) : (
                <small>Use 1 for a simple check-off.</small>
              )}
              <IconPicker
                selected={h.icon}
                onPick={(icon) => choose({ ...h, icon })}
              />
              <label>Color</label>
              <div className="options">
                {colors.map((c) => (
                  <button
                    type="button"
                    title={c}
                    aria-label={c}
                    key={c}
                    style={{
                      background: palette[c][theme === "dark" ? 1 : 0],
                      color: theme === "dark" ? "#15151a" : "white",
                    }}
                    aria-pressed={h.color === c}
                    onClick={() => choose({ ...h, color: c })}
                  >
                    {h.color === c && <I n="check" />}
                  </button>
                ))}
              </div>
              <header>
                {h.r && (
                  <button type="button" onClick={() => archive(h)}>
                    Archive
                  </button>
                )}
                <button
                  className="primary"
                  onClick={save}
                  disabled={
                    busy ||
                    !h.name.trim() ||
                    !Number.isInteger(+h.goal) ||
                    +h.goal < 1 ||
                    +h.goal > 999999
                  }
                >
                  Save habit
                </button>
              </header>
            </div>
          )}
        </dialog>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <NotionCustomBlock>
    <App />
  </NotionCustomBlock>,
);
