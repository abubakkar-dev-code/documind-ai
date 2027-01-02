"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import {
  formatDocumentDate,
  formatFileSize,
  deleteDocument,
  getDocumentDownloadUrl,
  getDocumentPreviewUrl,
  updateDocument,
  type LibraryDocument,
} from "@/src/service/documentService";

const PdfPreview = dynamic(() => import("./PdfPreview"), {
  ssr: false,
  loading: () => (
    <p
      className="grid min-h-[50vh] place-items-center text-sm text-[#657891]"
      role="status"
    >
      Loading PDF preview…
    </p>
  ),
});

function ActionIcon({
  name,
}: {
  name: "view" | "download" | "more" | "rename" | "delete";
}) {
  const iconClass =
    "size-[17px] fill-none stroke-current stroke-[1.55] [stroke-linecap:round] [stroke-linejoin:round]";
  if (name === "view")
    return (
      <svg className={iconClass} viewBox="0 0 20 20" aria-hidden="true">
        <path d="M2 10s2.8-5 8-5 8 5 8 5-2.8 5-8 5-8-5-8-5Z" />
        <circle cx="10" cy="10" r="2.2" />
      </svg>
    );
  if (name === "download")
    return (
      <svg className={iconClass} viewBox="0 0 20 20" aria-hidden="true">
        <path d="M10 2.5v9m0 0 3.5-3.5M10 11.5 6.5 8M3 13.5v3h14v-3" />
      </svg>
    );
  if (name === "rename")
    return (
      <svg
        className={`${iconClass} size-[15px]`}
        viewBox="0 0 20 20"
        aria-hidden="true"
      >
        <path d="m12.8 3.2 4 4M3 17l3.5-.7L16.5 6.3a1.8 1.8 0 0 0-2.5-2.5L4 13.8 3 17Z" />
      </svg>
    );
  if (name === "delete")
    return (
      <svg
        className={`${iconClass} size-[15px]`}
        viewBox="0 0 20 20"
        aria-hidden="true"
      >
        <path d="M3.5 5.5h13M8 5.5V3.5h4v2m-7 0 .8 11h8.4l.8-11M8 8.5v5M12 8.5v5" />
      </svg>
    );
  return (
    <svg className={iconClass} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="4" cy="10" r="1.3" />
      <circle cx="10" cy="10" r="1.3" />
      <circle cx="16" cy="10" r="1.3" />
    </svg>
  );
}

export default function DocumentRowActions({
  document,
  onMutated,
  onProcess,
  processing = false,
  showToasts = false,
}: {
  document: LibraryDocument;
  onMutated?: () => void;
  onProcess?: () => void;
  processing?: boolean;
  showToasts?: boolean;
}) {
  const [popupMode, setPopupMode] = useState<
    "details" | "preview" | "rename" | "delete" | null
  >(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [updatedTitle, setUpdatedTitle] = useState(document.title);
  const previewRequestId = useRef(0);

  const closePopup = useCallback(() => {
    previewRequestId.current += 1;
    setPopupMode(null);
  }, []);

  useEffect(() => {
    if (!popupMode) return;
    const closePreview = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePopup();
    };
    window.addEventListener("keydown", closePreview);
    return () => window.removeEventListener("keydown", closePreview);
  }, [popupMode, closePopup]);

  const loadPreview = async () => {
    const requestId = ++previewRequestId.current;
    setPreviewLoading(true);
    setPreviewError(null);
    setPreviewUrl(null);

    try {
      const url = await getDocumentPreviewUrl(document._id);
      if (requestId === previewRequestId.current) setPreviewUrl(url);
    } catch (error: unknown) {
      if (requestId === previewRequestId.current) {
        setPreviewError(
          error instanceof Error
            ? error.message
            : "Could not load the PDF preview.",
        );
      }
    } finally {
      if (requestId === previewRequestId.current) setPreviewLoading(false);
    }
  };
  const handleDownload = async (fileUrl: string, title: string) => {
    try {
      const link = window.document.createElement("a");
      link.href = fileUrl;
      const safeName = title.replace(/[\\/:*?"<>|]/g, "_");
      link.download = /\.pdf$/i.test(safeName) ? safeName : `${safeName}.pdf`;
      link.rel = "noopener";
      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);
    } catch (error: unknown) {
      throw error instanceof Error ? error : new Error("Download failed.");
    }
  };
  const startDownload = async () => {
    setDownloading(true);
    setDownloadError(null);
    try {
      const url = await getDocumentDownloadUrl(document._id);
      await handleDownload(url, document.originalFileName || document.title);
      if (showToasts) toast.success("Download started.");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not download this PDF.";
      setDownloadError(message);
      if (showToasts) toast.error(message);
    } finally {
      setDownloading(false);
    }
  };
  const openPreview = () => {
    setPopupMode("preview");
    void loadPreview();
  };
  const rename = (menu: HTMLDetailsElement) => {
    menu.open = false;
    setUpdatedTitle(document.title);
    setActionError(null);
    setPopupMode("rename");
  };
  const saveRename = async () => {
    const title = updatedTitle.trim();
    if (!title) {
      setActionError("Document name cannot be empty.");
      return;
    }
    if (title === document.title) return;

    setActionBusy(true);
    setActionError(null);
    try {
      const response = await updateDocument(document._id, title);
      if (!response.data.success) {
        throw new Error(response.data.message || "Could not rename the document.");
      }
      onMutated?.();
      closePopup();
      if (showToasts) toast.success("Document renamed.");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not rename the document.";
      setActionError(message);
      if (showToasts) toast.error(message);
    } finally {
      setActionBusy(false);
    }
  };
  const remove = (menu: HTMLDetailsElement) => {
    menu.open = false;
    setActionError(null);
    setPopupMode("delete");
  };
  const confirmDelete = async () => {
    setActionBusy(true);
    setActionError(null);
    try {
      const response = await deleteDocument(document._id);
      if (!response.data.success) {
        throw new Error(response.data.message || "Could not delete the document.");
      }
      onMutated?.();
      closePopup();
      if (showToasts) toast.success("Document deleted.");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not delete the document.";
      setActionError(message);
      if (showToasts) toast.error(message);
    } finally {
      setActionBusy(false);
    }
  };
  return (
    <div className="flex min-w-[104px] items-center justify-end gap-1">
      <button
        className="grid size-8 flex-none place-items-center rounded-lg text-[#6e7f94] transition hover:bg-[#eef2f7] hover:text-[#1c416d]"
        type="button"
        aria-label={`View ${document.title}`}
        title="View details"
        onClick={() => setPopupMode("details")}
      >
        <ActionIcon name="view" />
      </button>
      <button
        className="grid size-8 flex-none place-items-center rounded-lg text-[#6e7f94] transition hover:bg-[#eef2f7] hover:text-[#1c416d]"
        type="button"
        aria-label={`Download ${document.title}`}
        title={downloading ? "Preparing download…" : "Download"}
        disabled={downloading}
        onClick={() => void startDownload()}
      >
        <ActionIcon name="download" />
      </button>
      <details className="group relative">
        <summary
          className="grid size-8 list-none place-items-center rounded-lg text-[#6e7f94] transition hover:bg-[#eef2f7] hover:text-[#1c416d] [&::-webkit-details-marker]:hidden"
          aria-label={`More options for ${document.title}`}
          title="More options"
        >
          <ActionIcon name="more" />
        </summary>
        <div className="absolute right-0 top-[calc(100%+5px)] z-30 grid w-[180px] gap-1 rounded-[9px] border border-[#e1e7ef] bg-white p-1 shadow-[0_10px_28px_rgba(24,43,68,.15)]">
          {(document.status === "uploaded" || document.status === "failed") && onProcess && (
            <button
              type="button"
              disabled={processing}
              className="flex items-center gap-2 rounded-md px-2.5 py-2 text-left text-[11px] font-semibold text-[#315b8a] hover:bg-[#f3f6f9] disabled:cursor-wait disabled:opacity-60"
              onClick={(event) => {
                event.currentTarget.closest("details")!.open = false;
                onProcess();
              }}
            >
              {processing
                ? "Preparing for AI Chat…"
                : document.status === "failed"
                  ? "Retry processing"
                  : "Process for AI Chat"}
            </button>
          )}
          <button
            type="button"
            disabled={actionBusy}
            className="flex items-center gap-2 rounded-md px-2.5 py-2 text-left text-[11px] text-[#425873] hover:bg-[#f3f6f9]"
            onClick={(event) => rename(event.currentTarget.closest("details")!)}
          >
            <ActionIcon name="rename" />
            Rename
          </button>
          <button
            type="button"
            disabled={actionBusy}
            className="flex items-center gap-2 rounded-md px-2.5 py-2 text-left text-[11px] text-[#a34f46] hover:bg-[#fcf0ee]"
            onClick={(event) => remove(event.currentTarget.closest("details")!)}
          >
            <ActionIcon name="delete" />
            Delete
          </button>
        </div>
      </details>
      {downloadError && (
        <p
          className="absolute right-4 top-full z-40 mt-1 max-w-64 rounded-md bg-[#fff4f2] px-2 py-1 text-[11px] text-[#8f443c] shadow"
          role="alert"
        >
          {downloadError}
        </p>
      )}
      {actionError && (
        <p
          className="absolute right-4 top-full z-40 mt-1 max-w-64 rounded-md bg-[#fff4f2] px-2 py-1 text-[11px] text-[#8f443c] shadow"
          role="alert"
        >
          {actionError}
        </p>
      )}
      {popupMode && (
        <div
          className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-[rgba(17,31,51,.48)] p-4 backdrop-blur-[3px] sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePopup();
          }}
        >
          <section
            className={`w-full overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-[0_24px_70px_rgba(19,37,62,.22)] ${popupMode === "preview" ? "max-w-[620px]" : "max-w-[460px]"}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`document-popup-title-${document._id}`}
          >
            <header className="border-b border-[#e9edf2] px-5 py-4 sm:px-6">
              <p className="m-0 text-[10px] font-bold uppercase tracking-[.08em] text-[#8290a3]">
                {popupMode === "details"
                  ? "Document details"
                  : popupMode === "preview"
                    ? "Document preview"
                    : popupMode === "rename"
                      ? "Rename document"
                      : "Delete document"}
              </p>
              <h2
                className="mb-0 mr-2 mt-1 truncate text-lg font-extrabold tracking-[-.4px] text-[#173050]"
                id={`document-popup-title-${document._id}`}
              >
                {popupMode === "details" || popupMode === "rename"
                  ? document.title
                  : popupMode === "delete"
                    ? "Confirm deletion"
                    : "Preview"}
              </h2>
            </header>
            {popupMode === "details" ? (
              <>
                <dl className="grid gap-0 px-5 py-2 sm:px-6">
                  <div className="flex justify-between gap-4 border-b border-[#edf0f4] py-3">
                    <dt className="shrink-0 text-xs text-[#7c899b]">
                      File name
                    </dt>
                    <dd className="m-0 truncate text-right text-xs font-medium text-[#2e4663]">
                      {document.originalFileName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#edf0f4] py-3">
                    <dt className="shrink-0 text-xs text-[#7c899b]">Size</dt>
                    <dd className="m-0 text-right text-xs font-medium text-[#2e4663]">
                      {formatFileSize(document.size)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#edf0f4] py-3">
                    <dt className="shrink-0 text-xs text-[#7c899b]">
                      Uploaded
                    </dt>
                    <dd className="m-0 text-right text-xs font-medium text-[#2e4663]">
                      {formatDocumentDate(document.createdAt)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="shrink-0 text-xs text-[#7c899b]">Status</dt>
                    <dd className="m-0 text-right text-xs font-medium capitalize text-[#2e4663]">
                      {document.status}
                    </dd>
                  </div>
                </dl>
                <footer className="flex justify-end gap-2 border-t border-[#e9edf2] bg-[#fafbfd] px-5 py-4 sm:px-6">
                  <button
                    type="button"
                    className="min-h-10 rounded-lg border border-[#d9e1eb] bg-white px-4 text-xs font-bold text-[#4e627d] hover:bg-[#f3f6f9]"
                    onClick={closePopup}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    className="min-h-10 rounded-lg bg-[#192f50] px-5 text-xs font-bold text-white hover:bg-[#28466d]"
                    onClick={openPreview}
                  >
                    View
                  </button>
                </footer>
              </>
            ) : popupMode === "preview" ? (
              <>
                <div className="min-h-[55vh] bg-[#e9edf2]">
                  {previewLoading ? (
                    <p
                      className="grid min-h-[50vh] place-items-center text-sm text-[#657891]"
                      role="status"
                    >
                      Loading PDF preview…
                    </p>
                  ) : previewError ? (
                    <div
                      className="grid min-h-[50vh] place-content-center justify-items-center gap-3 text-center"
                      role="alert"
                    >
                      <p className="m-0 text-sm text-[#8f443c]">
                        {previewError}
                      </p>
                      <button
                        type="button"
                        className="rounded-lg bg-[#192f50] px-4 py-2 text-xs font-bold text-white hover:bg-[#28466d]"
                        onClick={() => void loadPreview()}
                      >
                        Retry
                      </button>
                    </div>
                  ) : previewUrl ? (
                    <PdfPreview url={previewUrl} />
                  ) : null}
                </div>
                <footer className="flex justify-end border-t border-[#e9edf2] bg-[#fafbfd] px-5 py-4 sm:px-6">
                  <button
                    type="button"
                    className="min-h-10 rounded-lg border border-[#d9e1eb] bg-white px-5 text-xs font-bold text-[#4e627d] hover:bg-[#f3f6f9]"
                    onClick={closePopup}
                  >
                    Close
                  </button>
                </footer>
              </>
            ) : popupMode === "rename" ? (
              <>
                <div className="px-5 py-5 sm:px-6">
                  <label
                    htmlFor={`rename-document-${document._id}`}
                    className="mb-2 block text-xs font-semibold text-[#536780]"
                  >
                    Document name
                  </label>
                  <input
                    id={`rename-document-${document._id}`}
                    autoFocus
                    maxLength={200}
                    value={updatedTitle}
                    onChange={(event) => setUpdatedTitle(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") void saveRename();
                    }}
                    className="h-11 w-full rounded-lg border border-[#d9e1eb] px-3 text-sm text-[#203751] outline-none focus:border-[#8ba2a4]"
                  />
                  {actionError && (
                    <p className="mb-0 mt-2 text-xs text-[#a34f46]" role="alert">
                      {actionError}
                    </p>
                  )}
                </div>
                <footer className="flex justify-end gap-2 border-t border-[#e9edf2] bg-[#fafbfd] px-5 py-4 sm:px-6">
                  <button
                    type="button"
                    disabled={actionBusy}
                    className="min-h-10 rounded-lg border border-[#d9e1eb] bg-white px-4 text-xs font-bold text-[#4e627d] hover:bg-[#f3f6f9]"
                    onClick={closePopup}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy || !updatedTitle.trim()}
                    className="min-h-10 rounded-lg bg-[#192f50] px-5 text-xs font-bold text-white hover:bg-[#28466d] disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={() => void saveRename()}
                  >
                    {actionBusy ? "Saving…" : "Save"}
                  </button>
                </footer>
              </>
            ) : (
              <>
                <div className="px-5 py-5 sm:px-6">
                  <p className="m-0 text-sm leading-relaxed text-[#536780]">
                    Are you sure you want to delete <strong>{document.title}</strong>?
                    This action cannot be undone.
                  </p>
                  {actionError && (
                    <p className="mb-0 mt-3 text-xs text-[#a34f46]" role="alert">
                      {actionError}
                    </p>
                  )}
                </div>
                <footer className="flex justify-end gap-2 border-t border-[#e9edf2] bg-[#fafbfd] px-5 py-4 sm:px-6">
                  <button
                    type="button"
                    disabled={actionBusy}
                    className="min-h-10 rounded-lg border border-[#d9e1eb] bg-white px-4 text-xs font-bold text-[#4e627d] hover:bg-[#f3f6f9]"
                    onClick={closePopup}
                  >
                    No, keep it
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    className="min-h-10 rounded-lg bg-[#a34f46] px-5 text-xs font-bold text-white hover:bg-[#873e37] disabled:opacity-50"
                    onClick={() => void confirmDelete()}
                  >
                    {actionBusy ? "Deleting…" : "Yes, delete"}
                  </button>
                </footer>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
