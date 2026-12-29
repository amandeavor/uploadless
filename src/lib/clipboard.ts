import { useToastStore } from "@/stores/toastStore";

export async function copyWithToast(value: string, label = "Copied to clipboard"): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    useToastStore.getState().notify(label);
    return true;
  } catch {
    useToastStore.getState().notify("Could not copy automatically");
    return false;
  }
}
