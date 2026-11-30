export type ConfirmData = {
  title: string;
  message?: string;
  confirmLabel?: string;
};

export type ConfirmRequest = ConfirmData & { resolve: (ok: boolean) => void };

export const CONFIRM_EVENT = "show-confirm";

// call from anywhere: if (await confirmDialog({ title: "Delete item?" })) { ... }
export function confirmDialog(data: ConfirmData): Promise<boolean> {
  return new Promise((resolve) => {
    window.dispatchEvent(new CustomEvent<ConfirmRequest>(CONFIRM_EVENT, { detail: { ...data, resolve } }));
  });
}
