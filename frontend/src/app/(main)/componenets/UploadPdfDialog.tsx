"use client";

import documentService, { type LibraryDocument } from "@/src/service/documentService";
import { useFetch } from "@/src/hooks/useFetch";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

type UploadPdfDialogProps = {
  onClose: () => void;
  onUploaded?: (document: LibraryDocument) => void;
};

export default function UploadPdfDialog({
  onClose,
  onUploaded,
}: UploadPdfDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState("");
  const { execute, loading, error, reset } = useFetch(
    documentService.uploadDocument,
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const selectFile = (file?: File) => {
    if (!file) return;
    setFileError("");
    reset();
    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setSelectedFile(null);
      setFileError("Choose a PDF file to upload.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setSelectedFile(null);
      setFileError("This PDF is larger than the 10 MB limit.");
      return;
    }
    setSelectedFile(file);
  };
  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    selectFile(event.target.files?.[0]);
  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    selectFile(event.dataTransfer.files[0]);
  };
  const clearFile = () => {
    setSelectedFile(null);
    setFileError("");
    reset();
    if (inputRef.current) inputRef.current.value = "";
  };
  const handleFileUpload = async () => {
    if (!selectedFile) return;
    const uploaded = await execute(selectedFile);
    if (uploaded?._id) {
      setSelectedFile(null);
      onUploaded?.(uploaded);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-[rgba(17,31,51,.48)] p-5 backdrop-blur-[3px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="relative w-full max-w-[510px] rounded-[18px] border border-[#e4e9f0] bg-white p-5 shadow-[0_24px_70px_rgba(19,37,62,.22)] sm:p-[30px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-dialog-title"
        aria-describedby="upload-dialog-description"
      >
        <button
          className="absolute right-3 top-3 grid size-[34px] place-items-center rounded-lg text-2xl leading-none text-[#718099] hover:bg-[#f1f4f8] hover:text-[#1b3557] sm:right-[18px] sm:top-[18px]"
          type="button"
          onClick={onClose}
          aria-label="Close upload dialog"
        >
          ×
        </button>
        <div className="flex items-center gap-3.5 pr-9">
          <span
            className="grid size-[46px] flex-none place-items-center rounded-[13px] bg-[#e9eef5] text-[23px] font-semibold text-[#1a3559]"
            aria-hidden="true"
          >
            ↑
          </span>
          <div>
            <h2
              className="m-0 text-[19px] font-extrabold tracking-[-.6px] text-[#173050] sm:text-[21px]"
              id="upload-dialog-title"
            >
              Add a document
            </h2>
            <p
              className="mt-1 text-xs leading-snug text-[#77869b]"
              id="upload-dialog-description"
            >
              Choose a PDF to add to your library.
            </p>
          </div>
        </div>
        <div
          className={`mt-5 flex min-h-[225px] flex-col items-center justify-center gap-2.5 rounded-[13px] border-[1.5px] border-dashed p-4 text-center transition-colors sm:mt-6 sm:min-h-[246px] sm:p-[22px] ${dragging ? "border-[#d1a944] bg-[#fbf8ef]" : selectedFile ? "border-solid border-[#d8e0e9] bg-[#fbfcfe]" : "border-[#aebed0] bg-[#f8fafc]"}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <span
            className="grid h-12 w-[42px] place-items-center rounded-[5px] border-[1.5px] border-[#b96e60] bg-[#fbefec] text-[9px] font-extrabold tracking-wide text-[#a85f51]"
            aria-hidden="true"
          >
            PDF
          </span>
          {selectedFile ? (
            <>
              <strong
                className="max-w-full truncate text-sm text-[#203a5c]"
                title={selectedFile.name}
              >
                {selectedFile.name}
              </strong>
              <small className="text-[10px] text-[#8492a5]">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </small>
              <button
                type="button"
                className="px-1 py-1 text-[10px] font-bold text-[#315b8a] hover:underline"
                onClick={() => inputRef.current?.click()}
              >
                Choose a different file
              </button>
            </>
          ) : (
            <>
              <strong className="text-sm text-[#203a5c]">
                Drop your PDF here
              </strong>
              <span className="text-[10px] text-[#8a97a8]">or</span>
              <button
                type="button"
                className="min-h-[39px] rounded-lg border border-[#c8d3e1] bg-white px-[17px] text-[11px] font-bold text-[#23466e] hover:border-[#9eafc4] hover:bg-[#f1f5f9]"
                onClick={() => inputRef.current?.click()}
              >
                Browse files
              </button>
              <small className="text-[10px] text-[#8492a5]">
                PDF files up to 10 MB
              </small>
            </>
          )}
          <input
            ref={inputRef}
            className="hidden"
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleChange}
            aria-label="Choose a PDF file"
          />
        </div>
        {selectedFile && (
          <div className="mt-3.5 flex items-center justify-between gap-3 rounded-[9px] border border-[#e4e9f0] bg-[#fafbfd] px-3.5 py-3">
            <div className="flex min-w-0 flex-col gap-1">
              <strong className="text-[10px] text-[#36516f]">
                Ready to add
              </strong>
              <span className="truncate text-[10px] text-[#78879b]">
                {selectedFile.name}
              </span>
            </div>
            <button
              type="button"
              className="flex-none p-1 text-[10px] font-bold text-[#8c5c50]"
              onClick={clearFile}
            >
              Remove
            </button>
          </div>
        )}
        {(fileError || error) && (
          <p
            className="mt-3 rounded-lg border border-[#f0d8d1] bg-[#fff7f4] px-3 py-2.5 text-[11px] leading-relaxed text-[#9a5143]"
            role="alert"
          >
            {fileError || error}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            className="min-h-[42px] rounded-lg border border-[#dce3ec] bg-white px-[17px] text-[11px] font-bold text-[#5d6f86] hover:bg-[#f6f8fa]"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="min-h-[42px] rounded-lg border border-[#192f50] bg-[#192f50] px-[17px] text-[11px] font-bold text-white hover:bg-[#28466d] disabled:cursor-not-allowed disabled:border-[#d5dce5] disabled:bg-[#d5dce5] disabled:text-[#748198]"
            disabled={!selectedFile || loading}
            onClick={handleFileUpload}
          >
            {loading ? "Uploading…" : "Upload PDF"}
          </button>
        </div>
      </section>
    </div>
  );
}
