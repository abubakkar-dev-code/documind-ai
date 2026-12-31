"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  formatDocumentDate,
  formatFileSize,
  type LibraryDocument,
} from "@/src/service/documentService";
import { useFetch } from "@/src/hooks/useFetch";
import documentService from "@/src/service/documentService";
import UploadPdfDialog from "../componenets/UploadPdfDialog";
import DocumentRowActions from "../componenets/DocumentRowActions";

function DocumentRows({
  documents,
  onMutated,
}: {
  documents: LibraryDocument[];
  onMutated: () => void;
}) {
  return (
    <div className="min-w-[720px]">
      <div className="grid grid-cols-[minmax(220px,2fr)_0.65fr_1fr_0.8fr_110px] items-center gap-3 border-t border-[#edf0f4] bg-[#f9fafc] px-5 py-3 text-[10px] font-bold text-[#77869b]">
        <span>Document name</span>
        <span>Size</span>
        <span>Uploaded</span>
        <span>Status</span>
        <span className="text-right">Actions</span>
      </div>
      {documents.map((doc) => (
        <div
          className="grid min-h-[66px] grid-cols-[minmax(220px,2fr)_0.65fr_1fr_0.8fr_110px] items-center gap-3 border-t border-[#edf0f4] px-5 py-2.5 text-[11px] text-[#687a91]"
          key={doc._id}
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-9 w-[34px] flex-none place-items-center rounded border border-[#b96f61] bg-[#fbefec] text-[9px] font-extrabold text-[#a85f51]">
              PDF
            </span>
            <span className="min-w-0">
              <strong className="block truncate text-[11px] text-[#273d5b]">
                {doc.title}
              </strong>
              <small className="mt-1 block truncate text-[9px] text-[#8996a8]">
                {doc.originalFileName}
              </small>
            </span>
          </span>
          <span>{formatFileSize(doc.size)}</span>
          <span>{formatDocumentDate(doc.createdAt)}</span>
          <span>
            <span className="rounded bg-[#e8eee8] px-2 py-1 text-[9px] capitalize text-[#526f5d]">
              {doc.status}
            </span>
          </span>
          <DocumentRowActions document={doc} onMutated={onMutated} />
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const {
    data,
    loading: requestLoading,
    error,
    execute,
  } = useFetch(documentService.getAllDocuments, { successToast: false });
  const loading = requestLoading || (!data && !error);
  const documents = data?.documents ?? [];
  const total = data?.total ?? 0;
  useEffect(() => {
    void execute();
  }, [execute]);
  const storageBytes = documents.reduce(
    (sum, document) => sum + document.size,
    0,
  );
  const uploadedCount = documents.filter(
    (document) => document.status === "uploaded",
  ).length;

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[25px] font-extrabold leading-tight tracking-[-1px] text-[#173050] sm:text-[30px]">
            Welcome to your workspace.
          </h1>
          <p className="mt-1.5 text-[13px] text-[#728199]">
            Your uploaded files, together in one place.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#192f50] px-4 text-xs font-bold text-white transition hover:bg-[#28466d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c49b58]"
          onClick={() => setUploadOpen(true)}
        >
          <span className="text-lg font-normal leading-none" aria-hidden="true">
            ＋
          </span>
          Upload PDF
        </button>
      </div>
      <section className="mb-6 flex min-h-[220px] items-center justify-between overflow-hidden rounded-[15px] bg-[#192f50] px-5 py-6 text-white sm:px-8">
        <div className="max-w-[590px]">
          <h2 className="text-[24px] font-extrabold leading-tight tracking-[-.8px] sm:text-[28px]">
            Keep your documents
            <br />
            close at hand.
          </h2>
          <p className="mt-3 max-w-[510px] text-xs leading-relaxed text-[#d2dbea]">
            Review your uploaded PDFs, check their status, and open your full
            library whenever you need it.
          </p>
          <Link
            href="/documents"
            className="mt-4 inline-flex min-h-[39px] items-center rounded-lg bg-[#e1bd63] px-4 text-[11px] font-extrabold text-[#192f50] hover:bg-[#edcf7b]"
          >
            Open my documents{" "}
            <span className="ml-2" aria-hidden="true">
              ↗
            </span>
          </Link>
        </div>
        <div
          className="relative mr-3 hidden size-[139px] rotate-[-6deg] place-items-center rounded-3xl border border-[#577194] bg-[#223c5f] text-[#e1bd63] sm:grid"
          aria-hidden="true"
        >
          <span className="text-[42px]">▤</span>
          <i className="absolute right-7 top-12 text-[34px] not-italic">✦</i>
        </div>
      </section>
      <section
        className="mb-6 grid gap-3 sm:grid-cols-3 sm:gap-4"
        aria-label="Library summary"
      >
        {[
          {
            label: "Total documents",
            value: loading ? "—" : `${total}`,
            icon: "▤",
          },
          {
            label: "Storage used",
            value: loading ? "—" : formatFileSize(storageBytes),
            icon: "▣",
          },
          {
            label: "Uploaded",
            value: loading ? "—" : `${uploadedCount}`,
            icon: "✓",
          },
        ].map((item) => (
          <article
            key={item.label}
            className="flex min-h-[72px] items-center gap-3 rounded-xl border border-[#e3e8ef] bg-white p-3.5"
          >
            <span className="grid size-10 flex-none place-items-center rounded-[11px] bg-[#edf2f8] text-xl text-[#1d426e]">
              {item.icon}
            </span>
            <div>
              <p className="mb-0.5 text-[11px] text-[#738199]">{item.label}</p>
              <strong className="text-2xl font-extrabold tracking-[-.8px] text-[#173050]">
                {item.value}
              </strong>
            </div>
          </article>
        ))}
      </section>
      <section className="overflow-hidden rounded-[13px] border border-[#e4e9f0] bg-white">
        <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4 sm:px-5">
          <div>
            <h2 className="text-[17px] font-extrabold tracking-[-.3px] text-[#173050]">
              Recent documents
            </h2>
            <p className="mt-1 text-[10px] text-[#8290a3]">
              Your recently uploaded files
            </p>
          </div>
          <Link
            href="/documents"
            className="text-[10px] font-bold text-[#315b8a] hover:underline"
          >
            View all ↗
          </Link>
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
            <DocumentRows
              documents={documents.slice(0, 5)}
              onMutated={() => void execute()}
            />
          ) : (
            <div className="border-t border-[#edf0f4] px-5 py-7 text-xs text-[#75849b]">
              <strong className="font-semibold text-[#344b68]">
                Your library is empty.
              </strong>
              <p className="mt-1">Upload a PDF to see it here.</p>
              <Link
                href="/documents"
                className="mt-3 inline-block font-bold text-[#315b8a] hover:underline"
              >
                Upload a document ↗
              </Link>
            </div>
          )}
        </div>
      </section>
      <p className="mt-4 flex items-center gap-2 text-[10px] text-[#7d8a9c]">
        <span className="size-1.5 rounded-full bg-[#5a9a70]" />
        {loading
          ? "Checking your library"
          : `${total} ${total === 1 ? "document" : "documents"} found`}
      </p>
      {uploadOpen && (
        <UploadPdfDialog
          onClose={() => setUploadOpen(false)}
          onUploaded={() => void execute()}
        />
      )}
    </div>
  );
}
