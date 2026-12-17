"use client";

import { useId, useState, type ComponentProps } from "react";

import { TagsField } from "@/components/admin/photos/TagsField";
import type { PhotoDetails } from "@/types/photo";

const fieldClass =
  "w-full border border-ink/25 bg-transparent px-3 py-2 font-sans text-sm outline-none max-[1050px]:text-base focus:border-ink";

const months = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

interface TextFieldProps extends ComponentProps<"input"> {
  label: string;
}

function TextField({ label, ...props }: TextFieldProps) {
  return (
    <label className="flex flex-col gap-1">
      {label}
      <input className={fieldClass} {...props} />
    </label>
  );
}

interface PhotoDetailsFieldsProps {
  namePrefix?: string;
  details?: PhotoDetails;
  tagSuggestions?: string[];
}

export function PhotoDetailsFields({
  namePrefix = "",
  details,
  tagSuggestions,
}: PhotoDetailsFieldsProps) {
  const [month, setMonth] = useState(String(details?.takenMonth ?? ""));
  const altHintId = useId();

  return (
    <div className="grid grid-cols-2 gap-3">
      <label className="flex flex-col gap-1">
        month
        <select
          name={`${namePrefix}takenMonth`}
          value={month}
          onChange={(event) => setMonth(event.target.value)}
          className={fieldClass}
        >
          <option value="">—</option>
          {months.map((label, index) => (
            <option key={label} value={index + 1}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <TextField
        label={month ? "year (required)" : "year"}
        name={`${namePrefix}takenYear`}
        type="number"
        min={1826}
        max={2100}
        required={month !== ""}
        defaultValue={details?.takenYear ?? ""}
      />

      <TextField
        label="camera"
        name={`${namePrefix}camera`}
        defaultValue={details?.camera ?? ""}
        maxLength={120}
      />
      <TextField
        label="film"
        name={`${namePrefix}film`}
        defaultValue={details?.film ?? ""}
        maxLength={120}
      />

      <div className="col-span-2">
        <TextField
          label="location"
          name={`${namePrefix}location`}
          defaultValue={details?.location ?? ""}
          maxLength={200}
        />
      </div>

      <div className="col-span-2">
        <TagsField
          name={`${namePrefix}tags`}
          defaultTags={details?.tags}
          suggestions={tagSuggestions}
        />
      </div>

      <div className="col-span-2 flex flex-col gap-1">
        <TextField
          label="alternative text"
          name={`${namePrefix}alt`}
          defaultValue={details?.alt}
          maxLength={300}
          aria-describedby={altHintId}
        />
        <span id={altHintId} className="text-muted">
          recommended before publishing.
        </span>
      </div>

      <label className="col-span-2 flex flex-col gap-1">
        description
        <textarea
          name={`${namePrefix}description`}
          defaultValue={details?.description ?? ""}
          maxLength={2000}
          rows={3}
          className={fieldClass}
        />
      </label>
    </div>
  );
}
