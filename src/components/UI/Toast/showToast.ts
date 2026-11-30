export type ToastData = {
  title: string;
  message?: string;
  type?: "success" | "error" | "info" | "warning";
  duration?: number;
};

export const TOAST_EVENT = "show-toast";

// call this from anywhere in the app: showToast({ title: "Saved", type: "success" })
export function showToast(toast: ToastData) {
  window.dispatchEvent(new CustomEvent<ToastData>(TOAST_EVENT, { detail: toast }));
}
