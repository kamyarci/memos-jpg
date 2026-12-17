export const maxTags = 12;
export const maxTagLength = 40;

export const normalizeTag = (tag: string) =>
  tag.trim().toLowerCase().replace(/\s+/g, " ");
