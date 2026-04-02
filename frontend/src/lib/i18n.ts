// src/lib/i18n.ts
import en from "../messages/en.json";
import am from "../messages/am.json";
import or from "../messages/or.json";

export const messages = { en, am, or };
export const locales = ["en", "am", "or"];
export const defaultLocale = "en";

export function getMessages(locale: string) {
  const key = locale as keyof typeof messages;
  return messages[key] ?? messages[defaultLocale as keyof typeof messages];
}
