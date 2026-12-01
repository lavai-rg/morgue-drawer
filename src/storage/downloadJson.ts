import type { AppState } from "../domain/types";
import { exportToJson } from "./exportImport";

/** Browser-only helper: save the state as a JSON file download. */
export function downloadJson(state: AppState, filename = "morgue-drawer.json"): void {
  const blob = new Blob([exportToJson(state)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
