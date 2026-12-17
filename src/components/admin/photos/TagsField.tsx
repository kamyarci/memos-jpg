"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";

const maxTags = 12;
const maxTagLength = 40;
const visibleSuggestions = 8;

const normalize = (tag: string) =>
  tag.trim().toLowerCase().replace(/\s+/g, " ");

interface TagsFieldProps {
  name: string;
  defaultTags?: string[];
  suggestions?: string[];
}

export function TagsField({
  name,
  defaultTags = [],
  suggestions = [],
}: TagsFieldProps) {
  const [tags, setTags] = useState(defaultTags);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const isFull = tags.length >= maxTags;
  const available = isFull
    ? []
    : suggestions
        .filter((tag) => !tags.includes(tag) && tag.includes(normalize(draft)))
        .slice(0, visibleSuggestions);

  function addTags(text: string) {
    const added = text.split(",").map(normalize).filter(Boolean);

    setTags([...new Set([...tags, ...added])].slice(0, maxTags));
    setDraft("");
  }

  function removeTag(tag: string) {
    setTags(tags.filter((item) => item !== tag));
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Enter" && draft.trim()) {
      event.preventDefault();
      addTags(draft);
    } else if (event.key === "Backspace" && !draft && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  }

  return (
    <div
      className="flex flex-col gap-1"
      onBlur={(event) => {
        if (draft && !event.currentTarget.contains(event.relatedTarget)) {
          addTags(draft);
        }
      }}
    >
      <label htmlFor={inputId}>tags</label>
      <input type="hidden" name={name} value={[...tags, draft].join(",")} />

      <div className="flex flex-wrap items-center gap-1.5 border border-ink/25 px-2 py-1.5 focus-within:border-ink">
        {tags.length > 0 && (
          <ul aria-label="Added tags" className="contents">
            {tags.map((tag) => (
              <li
                key={tag}
                className="flex max-w-full items-center bg-ink/8 pl-2"
              >
                <span className="min-w-0 break-words">{tag}</span>

                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  aria-label={`Remove tag ${tag}`}
                  className="shrink-0 cursor-pointer p-1.5 text-muted hover:text-ink"
                >
                  <X size={12} strokeWidth={1.5} />
                </button>
              </li>
            ))}
          </ul>
        )}

        <input
          ref={inputRef}
          id={inputId}
          value={draft}
          onChange={(event) => {
            const { value } = event.target;

            if (value.includes(",")) addTags(value);
            else setDraft(value);
          }}
          onKeyDown={handleKeyDown}
          readOnly={isFull}
          maxLength={maxTagLength}
          autoComplete="off"
          enterKeyHint="enter"
          placeholder={isFull ? `up to ${maxTags} tags` : "add a tag"}
          className="min-w-24 flex-1 bg-transparent px-1 py-0.5 font-sans text-sm outline-none max-[1050px]:text-base"
        />
      </div>

      {available.length > 0 && (
        <ul
          aria-label="Tags already used"
          onMouseDown={(event) => event.preventDefault()}
          className="mt-1 flex flex-wrap gap-x-3 gap-y-1"
        >
          {available.map((tag) => (
            <li key={tag} className="max-w-full">
              <button
                type="button"
                onClick={() => {
                  addTags(tag);
                  inputRef.current?.focus();
                }}
                aria-label={`Add tag ${tag}`}
                className="max-w-full cursor-pointer py-1 break-words text-muted hover:text-ink"
              >
                + {tag}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
