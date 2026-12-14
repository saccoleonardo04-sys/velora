import { useEffect } from "react";

const HOME_TITLE = "VELORA — Finanza personale sul tuo telefono";

/** The tab title and the description for search engines follow the page. */
export function useDocumentTitle(title: string, description?: string) {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    if (!description) {
      return () => {
        document.title = previous;
      };
    }
    let meta = document.head.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    const previousDescription = meta.content;
    meta.content = description;
    return () => {
      document.title = previous === title ? HOME_TITLE : previous;
      meta!.content = previousDescription;
    };
  }, [title, description]);
}
