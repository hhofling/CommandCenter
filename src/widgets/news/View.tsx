"use client";
import type { WidgetViewProps } from "@/lib/types";
import type { NewsData } from "./load";

export function NewsView({ data }: WidgetViewProps<NewsData>) {
  return (
    <ul className="list news">
      {data.items.map((n) => (
        <li key={n.link}>
          <a href={n.link} target="_blank" rel="noreferrer">
            {n.title}
          </a>
          <span className="muted small"> · {n.source}</span>
        </li>
      ))}
      {data.errors.length > 0 && <li className="muted small">Couldn't load: {data.errors.join(", ")}</li>}
    </ul>
  );
}
