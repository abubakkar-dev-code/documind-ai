"use client";

import { useEffect, useState } from "react";
import { useFetch } from "@/src/hooks/useFetch";
import documentService, {
  formatDocumentDate,
  formatFileSize,
} from "@/src/service/documentService";
import UploadPdfDialog from "../componenets/UploadPdfDialog";
import DocumentRowActions from "../componenets/DocumentRowActions";

export default function DocumentsPage() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const {
    data,
    loading: requestLoading,
    error,
    execute,
  } = useFetch(documentService.getAllDocuments, { successToast: false });
  const loading = requestLoading || (!data && !error);
  const documents = data?.documents ?? [];
  useEffect(() => {
    void execute();
  }, [execute]);

  return (
    <div>
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[25px] font-extrabold tracking-[-1px] text-[#173050] sm:text-[30px]">
            My Documents
          </h1>
          <p className="mt-1.5 text-[13px] text-[#728199]">
            Upload and manage your PDF library.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#192f50] px-4 text-xs font-bold text-white transition hover:bg-[#28466d]"
          onClick={() => setUploadOpen(true)}
        >
          <span className="text-lg font-normal" aria-hidden="true">
            ＋
          </span>
          Upload PDF
        </button>
      </div>
      <section className="overflow-hidden rounded-[13px] border border-[#e4e9f0] bg-white">
        <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4 sm:px-5">
          <div>
            <h2 className="text-[17px] font-extrabold tracking-[-.3px] text-[#173050]">
              All documents
            </h2>
            <p className="mt-1 text-[10px] text-[#8290a3]">
              {loading
                ? "Loading files…"
                : `${data?.total ?? 0} ${(data?.total ?? 0) === 1 ? "file" : "files"} in your library`}
            </p>
          </div>
          {!loading && !error && documents.length > 0 && (
            <button
              type="button"
              className="text-[10px] font-bold text-[#315b8a] hover:underline"
              onClick={() => void execute()}
            >
              Refresh
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <p
              className="border-t border-[#edf0f4] px-5 py-7 text-xs text-[#75849b]"
              role="status"
            >
              Loading your documents…
            </p>
          ) : error ? (
            <div
              className="border-t border-[#edf0f4] px-5 py-7 text-xs text-[#75849b]"
              role="alert"
            >
              <strong className="font-semibold text-[#344b68]">
                Your documents couldn’t be loaded.
              </strong>
              <p className="mt-1">{error}</p>
              <button
                type="button"
                className="mt-3 font-bold text-[#315b8a] hover:underline"
                onClick={() => void execute()}
              >
                Try again
              </button>
            </div>
          ) : documents.length ? (
            <div className="min-w-[720px]">
              <div className="grid grid-cols-[minmax(220px,2fr)_0.65fr_1fr_0.8fr_110px] items-center gap-3 border-t border-[#edf0f4] bg-[#f9fafc] px-5 py-3 text-[10px] font-bold text-[#77869b]">
                <span>Document name</span>
                <span>Size</span>
                <span>Uploaded</span>
                <span>Status</span>
                <span className="text-right">Actions</span>
              </div>
              {documents.map((document) => (
                <div
                  key={document._id}
                  className="grid min-h-[66px] grid-cols-[minmax(220px,2fr)_0.65fr_1fr_0.8fr_110px] items-center gap-3 border-t border-[#edf0f4] px-5 py-2.5 text-[11px] text-[#687a91]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-9 w-[34px] flex-none place-items-center rounded border border-[#b96f61] bg-[#fbefec] text-[9px] font-extrabold text-[#a85f51]">
                      PDF
                    </span>
                    <span className="min-w-0">
                      <strong className="block truncate text-[11px] text-[#273d5b]">
                        {document.title}
                      </strong>
                      <small className="mt-1 block truncate text-[9px] text-[#8996a8]">
                        {document.originalFileName}
                      </small>
                    </span>
                  </span>
                  <span>{formatFileSize(document.size)}</span>
                  <span>{formatDocumentDate(document.createdAt)}</span>
                  <span>
                    <span className="rounded bg-[#e8eee8] px-2 py-1 text-[9px] capitalize text-[#526f5d]">
                      {document.status}
                    </span>
                  </span>
                  <DocumentRowActions
                    document={document}
                    onMutated={() => void execute()}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="border-t border-[#edf0f4] px-5 py-7 text-xs text-[#75849b]">
              <strong className="font-semibold text-[#344b68]">
                Your library is empty.
              </strong>
              <p className="mt-1">Select a PDF to get started.</p>
            </div>
          )}
        </div>
      </section>
      {uploadOpen && (
        <UploadPdfDialog
          onClose={() => setUploadOpen(false)}
          onUploaded={() => void execute()}
        />
      )}
    </div>
  );
}
