import type { Suggestion } from "./suggestions";
import { SUGGESTIONS as TWIGA_SUGGESTIONS } from "./suggestions";

/** The fictional demo businesses the assistant can answer for. Plain data, safe on client and server. */
export const BUSINESS_IDS = ["maple-lane", "twiga-brew"] as const;
export type BusinessId = (typeof BUSINESS_IDS)[number];

/** What the demo page opens with. */
export const PAGE_BUSINESS: BusinessId = "maple-lane";
/** What the API answers for when a request names no business: the embeddable widget's demo. */
export const API_DEFAULT_BUSINESS: BusinessId = "twiga-brew";

export type Business = {
  id: BusinessId;
  name: string;
  /** Short label for buttons and the switch, e.g. "Twiga Brew Café, Nairobi". */
  label: string;
  /** Heading of the chat window. */
  chatTitle: string;
  /** One line under the chat title. */
  subtitle: string;
  /** How the system prompt names the business. */
  promptName: string;
  /** Languages named in the prompt's reply rule, when the business serves more than one. */
  languages?: string;
  greeting: string;
  suggestions: Suggestion[];
};

export const BUSINESSES: Record<BusinessId, Business> = {
  "maple-lane": {
    id: "maple-lane",
    name: "Maple Lane Property Management",
    label: "Maple Lane Property Management, Austin, Texas",
    chatTitle: "Maple Lane Help",
    subtitle: "Fictional demo business in Austin, Texas",
    promptName: "Maple Lane Property Management, a fictional demo apartment company in Austin, Texas",
    greeting:
      "Hi! I'm the Maple Lane help assistant. Ask me about rent, repairs, pets, parking or your lease.",
    suggestions: [
      { text: "Can I have a dog in my apartment?" },
      { text: "How do I report a broken heater?" },
      { text: "When is rent due?" },
      { text: "Is parking included?" },
      { text: "How do I renew my lease?" },
    ],
  },
  "twiga-brew": {
    id: "twiga-brew",
    name: "Twiga Brew Café",
    label: "Twiga Brew Café, Nairobi",
    chatTitle: "Twiga Brew Café",
    subtitle: "Fictional demo business in Westlands, Nairobi",
    promptName: "Twiga Brew Café, a fictional demo café in Westlands, Nairobi",
    languages: "English, Swahili or Sheng",
    greeting:
      "Karibu! I'm the assistant for Twiga Brew Café. Ask me about the menu, hours, delivery or payments, in English or Swahili.",
    suggestions: TWIGA_SUGGESTIONS,
  },
};
