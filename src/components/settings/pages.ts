import { Linking } from "react-native";
import { PRIVACY_BLOCKS } from "./content/privacy";
import { TERMS_BLOCKS } from "./content/terms";
import type { SettingsPage, SettingsPageId, SettingsRowDef } from "./types";

export const SETTINGS_ROWS: SettingsRowDef[] = [
  {
    id: "notifications",
    icon: "bell",
    label: "Notifications",
    sub: "Manage work alerts and updates",
    tile: "#E8F0FE",
    ink: "#2563EB",
  },
  {
    id: "about",
    icon: "info",
    label: "About Narvent",
    sub: "Learn about the platform",
    tile: "#E4F5EA",
    ink: "#15803D",
  },
  {
    id: "terms",
    icon: "doc",
    label: "Terms & Conditions",
    sub: "Terms of using Narvent",
    tile: "#FFF0E0",
    ink: "#C2410C",
  },
  {
    id: "privacy",
    icon: "shield",
    label: "Privacy Policy",
    sub: "How your information is handled",
    tile: "#F1E8FF",
    ink: "#7D3BFF",
  },
  {
    id: "contact",
    icon: "headset",
    label: "Contact Us",
    sub: "Get help from Narvent",
    tile: "#E0F2FB",
    ink: "#0369A1",
  },
];

// NOTE: Terms and Privacy come from narvent.in (content/terms.ts, content/privacy.ts). About copy and Contact phone, email and address are still placeholders — replace before release.
export const samplePages: Record<SettingsPageId, SettingsPage> = {
  notifications: {
    title: "Notifications",
    blocks: [
      {
        type: "toggle",
        title: "Work alerts",
        sub: "New jobs, booking changes and payout updates",
      },
      {
        type: "note",
        text: "Alerts arrive as push notifications. You can also turn them off in your phone's settings.",
      },
    ],
  },
  about: {
    title: "About Narvent",
    blocks: [
      { type: "hero", tagline: "Work, tracked from job to payout." },
      {
        type: "text",
        heading: "Who we are",
        body: "Narvent connects skilled workers with verified clients for painting, electrical, delivery, carpentry and installation work across Kerala.",
      },
      {
        type: "text",
        heading: "How payouts work",
        body: "Clients pay Narvent once a job is complete. We deduct a published service fee and send your net earnings to your registered bank account.",
      },
      {
        type: "text",
        heading: "Our promise",
        body: "Every rupee is visible: what the client paid, what Narvent kept, and when the money reached you.",
      },
      { type: "meta", text: "Version 1.0.0 · Kochi, Kerala" },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    blocks: TERMS_BLOCKS,
  },
  privacy: {
    title: "Privacy Policy",
    blocks: PRIVACY_BLOCKS,
  },
  contact: {
    title: "Contact Us",
    blocks: [
      {
        type: "row",
        icon: "phoneAlt",
        title: "Call support",
        value: "+91 484 000 0000",
        onPress: () => Linking.openURL("tel:+914840000000"),
      },
      {
        type: "row",
        icon: "chat",
        title: "WhatsApp",
        value: "Chat with the Narvent team",
        onPress: () => Linking.openURL("https://wa.me/914840000000"),
      },
      {
        type: "row",
        icon: "mail",
        title: "Email",
        value: "support@narvent.in",
        onPress: () => Linking.openURL("mailto:support@narvent.in"),
      },
      {
        type: "row",
        icon: "pinAlt",
        title: "Office",
        value: "Kochi, Kerala 682001",
      },
      {
        type: "note",
        text: "Support is available Monday to Saturday, 9 AM to 7 PM.",
      },
    ],
  },
};
