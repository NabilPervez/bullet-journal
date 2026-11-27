import { createContext, useContext } from "react";
import { DEFAULT_PREFS } from "../lib/reminders";

// Composers and edit views read reminder settings from here rather than
// threading them through every log page.
export const ReminderContext = createContext({ prefs: DEFAULT_PREFS, enable: () => {} });
export const useReminderPrefs = () => useContext(ReminderContext);
