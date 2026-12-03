import { useState } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

type DeleteConfirmationDialogProps = {
  itemType: 'song' | 'album';
  itemName: string;
  warning: string;
  error: string | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

const DeleteConfirmationDialog = ({
  itemType,
  itemName,
  warning,
  error,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteConfirmationDialogProps) => {
  const [confirmation, setConfirmation] = useState('');
  const canDelete = confirmation === 'DELETE' && !isDeleting;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) onClose();
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-confirmation-title"
        className="my-auto w-full max-w-md rounded-2xl border border-rose-400/20 bg-zinc-900 shadow-2xl shadow-black/60"
      >
        <div className="flex items-start justify-between border-b border-white/10 px-5 py-5">
          <div className="flex gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-400/10 text-rose-300">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 id="delete-confirmation-title" className="font-semibold text-white">
                Delete this {itemType}?
              </h2>
              <p className="mt-1 break-words text-sm text-zinc-300">{itemName}</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close delete confirmation"
            disabled={isDeleting}
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <p className="rounded-lg border border-rose-400/15 bg-rose-400/[0.06] px-3 py-2.5 text-sm leading-relaxed text-rose-100/90">
            {warning} This action cannot be undone.
          </p>
          <label className="block space-y-2 text-sm text-zinc-300">
            Type <span className="font-bold tracking-wider text-white">DELETE</span> to confirm
            <input
              autoFocus
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              disabled={isDeleting}
              autoComplete="off"
              spellCheck={false}
              className="h-11 w-full rounded-lg border border-white/10 bg-zinc-950/70 px-3 font-mono text-white outline-none transition placeholder:text-zinc-600 focus:border-rose-400/50 focus:ring-2 focus:ring-rose-400/10"
              placeholder="Type DELETE"
            />
          </label>
          {error && (
            <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2.5 text-sm text-rose-200">
              {error}
            </p>
          )}
          <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isDeleting}
              onClick={onClose}
              className="h-10 rounded-lg border border-white/10 px-4 text-sm font-medium text-zinc-300 transition hover:bg-white/5 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canDelete}
              onClick={() => void onConfirm()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-rose-500 px-4 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isDeleting ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              {isDeleting ? 'Deleting…' : `Delete ${itemType}`}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DeleteConfirmationDialog;
