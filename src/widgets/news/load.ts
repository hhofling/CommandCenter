import Parser from "rss-parser";
import type { WidgetPlugin } from "@/lib/types";

export interface NewsConfig { feeds: { name: string; url: string }[]; max?: number }
export interface NewsItem { title: string; link: string; source: string; date?: string }
export interface NewsData { items: NewsItem[]; errors: string[] }

const parser = new Parser({ timeout: 8000 });

export const news: WidgetPlugin<NewsConfig, NewsData> = {
  type: "news",
  async load({ feeds, max = 8 }) {
    const results = await Promise.allSettled(feeds.map((f) => parser.parseURL(f.url).then((r) => ({ f, r }))));
    const items: NewsItem[] = [];
    const errors: string[] = [];
    results.forEach((res, i) => {
      if (res.status === "rejected") return errors.push(feeds[i].name);
      for (const it of res.value.r.items.slice(0, max)) {
        if (it.title && it.link) items.push({ title: it.title, link: it.link, source: res.value.f.name, date: it.isoDate });
      }
    });
    items.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
    return { items: items.slice(0, max), errors };
  },
};
