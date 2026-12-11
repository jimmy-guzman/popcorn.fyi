import type { DetachedWindowAPI } from "happy-dom";

declare global {
  // The test environment's window carries happy-dom's controls, such as the screen size, which the DOM types leave out.
  interface Window {
    happyDOM: DetachedWindowAPI;
  }
}
