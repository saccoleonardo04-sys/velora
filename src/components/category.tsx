import React, { useEffect, useMemo, useState } from "react";
import { Button, Dialog, Field } from "./ui";
import { Icon } from "./icons";
import { useVelora } from "../store";
import { categoryEmoji, type Category, type TxnType } from "../model";
import { ALL_EMOJIS, searchEmojis } from "../lib/emojis";

/** The emoji of a category, in a soft rounded tile. */
export function CategoryTile({ category, size = 38 }: { category?: Category; size?: number }) {
  return (
    <span
      className="cat-tile"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.52), background: `${category?.color ?? "#8E8AA8"}18` }}
      aria-hidden="true"
    >
      {categoryEmoji(category)}
    </span>
  );
}

/** Inline emoji, for rows and legends where the tile is too heavy. */
export function CategoryEmoji({ category, size = 15 }: { category?: Category; size?: number }) {
  return (
    <span className="emoji-inline" style={{ fontSize: size }} aria-hidden="true">
      {categoryEmoji(category)}
    </span>
  );
}

/** Grid of categories: one tap picks one. */
export function CategoryPicker({
  categories,
  value,
  onChange,
  onNew,
}: {
  categories: Category[];
  value: string;
  onChange: (id: string) => void;
  onNew: () => void;
}) {
  return (
    <div className="emoji-grid" role="group" aria-label="Categoria">
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          className="emoji-option"
          aria-pressed={value === category.id}
          onClick={() => onChange(category.id)}
        >
          <span className="emoji-glyph" aria-hidden="true">
            {categoryEmoji(category)}
          </span>
          <span className="emoji-name">{category.name}</span>
        </button>
      ))}
      <button type="button" className="emoji-option emoji-new" onClick={onNew}>
        <span className="emoji-glyph" aria-hidden="true">
          <Icon name="plus" size={20} />
        </span>
        <span className="emoji-name">Nuova</span>
      </button>
    </div>
  );
}

/** Search + themes. The same list for a new category and for a change. */
export function EmojiChooser({
  value,
  onPick,
  autoFocus,
}: {
  value: string;
  onPick: (emoji: string) => void;
  autoFocus?: boolean;
}) {
  const [query, setQuery] = useState("");
  const groups = useMemo(() => searchEmojis(query), [query]);
  const total = groups.reduce((sum, group) => sum + group.emojis.length, 0);

  return (
    <div className="emoji-chooser">
      <div className="emoji-search">
        <Icon name="search" size={16} />
        <input
          className="input"
          type="text"
          inputMode="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cerca: caffè, auto, casa…"
          aria-label="Cerca un'emoji"
          autoFocus={autoFocus}
          autoComplete="off"
        />
        {query ? (
          <button type="button" className="emoji-search-clear" aria-label="Cancella la ricerca" onClick={() => setQuery("")}>
            <Icon name="close" size={14} />
          </button>
        ) : null}
      </div>

      {total === 0 ? (
        <p className="small" style={{ padding: "10px 2px" }}>
          Nessuna emoji per “{query}”. Prova con una parola più semplice, per esempio cibo, auto, casa, soldi.
        </p>
      ) : (
        <div className="emoji-scroll">
          {groups.map((group) => (
            <section key={group.label} className="emoji-section" aria-label={group.label}>
              <span className="emoji-section-title">{group.label}</span>
              <div className="emoji-pick-grid" role="group" aria-label={group.label}>
                {group.emojis.map((char) => (
                  <button
                    key={`${group.label}-${char}`}
                    type="button"
                    className={`emoji-cell ${value === char ? "is-on" : ""}`}
                    aria-pressed={value === char}
                    aria-label={`Emoji ${char}`}
                    onClick={() => onPick(char)}
                  >
                    {char}
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

/** Change the emoji of a category that already exists. */
export function EditCategoryEmojiDialog({
  category,
  open,
  onClose,
}: {
  category?: Category;
  open: boolean;
  onClose: () => void;
}) {
  const { setCategoryEmoji, toast } = useVelora();
  const [emoji, setEmoji] = useState(category?.emoji ?? "🏷️");

  useEffect(() => {
    if (open) setEmoji(category?.emoji ?? "🏷️");
  }, [open, category?.id, category?.emoji]);

  const save = () => {
    if (!category) return;
    setCategoryEmoji(category.id, emoji);
    toast("Emoji aggiornata");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={category ? `Emoji di ${category.name}` : "Emoji"}
      description="Scegli l'emoji che vuoi vedere accanto a questa categoria."
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Annulla
          </Button>
          <Button variant="primary" onClick={save}>
            Salva emoji
          </Button>
        </>
      }
    >
      <EmojiChooser value={emoji} onPick={setEmoji} autoFocus />
    </Dialog>
  );
}

/** Name + emoji. The new category belongs to one side: expenses or income. */
export function NewCategoryDialog({
  open,
  onClose,
  kind,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  kind: TxnType;
  onCreated?: (id: string) => void;
}) {
  const { addCategory, toast } = useVelora();
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(ALL_EMOJIS[0]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setName("");
    setEmoji(kind === "income" ? "💰" : "🏷️");
    setError("");
  }, [open, kind]);

  const submit = () => {
    if (name.trim().length < 2) {
      setError("Scrivi un nome di almeno due lettere.");
      return;
    }
    const id = addCategory(name.trim(), kind, emoji);
    toast("Categoria creata");
    onCreated?.(id);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={kind === "income" ? "Nuova categoria di entrata" : "Nuova categoria di spesa"}
      description="Scegli un nome e un'emoji. Resta salvata su questo dispositivo."
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Annulla
          </Button>
          <Button variant="primary" onClick={submit}>
            Crea
          </Button>
        </>
      }
    >
      <div className="stack">
        <Field label="Nome" htmlFor="newcat-name" error={error}>
          <input
            id="newcat-name"
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={kind === "income" ? "Es. Vendita usato" : "Es. Animali"}
            autoComplete="off"
          />
        </Field>

        <div className="field">
          <span className="label">
            Emoji <span className="emoji-current" aria-hidden="true">{emoji}</span>
          </span>
          <EmojiChooser value={emoji} onPick={setEmoji} />
        </div>
      </div>
    </Dialog>
  );
}
