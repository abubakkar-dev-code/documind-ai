"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export default function PdfPreview({ url }: { url: string }) {
  const [pageCount, setPageCount] = useState(0);
  const [pageWidth, setPageWidth] = useState(560);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const options = useMemo(() => ({ withCredentials: true }), []);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setPageWidth(Math.max(240, Math.floor(entry.contentRect.width)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative max-h-[65vh] min-h-[50vh] overflow-auto bg-[#e9edf2] p-3 sm:p-5">
      <div className="mx-auto w-full" ref={containerRef}>
        <Document
          file={url}
          options={options}
          loading={null}
          error={null}
          onLoadSuccess={({ numPages }) => {
            setPageCount(numPages);
            setLoading(false);
            setError(null);
          }}
          onLoadError={(loadError) => {
            setLoading(false);
            setError(loadError.message || "Could not load the PDF preview.");
          }}
        >
          {Array.from({ length: pageCount }, (_, index) => (
            <Page
              key={`page_${index + 1}`}
              pageNumber={index + 1}
              width={pageWidth}
              renderTextLayer={false}
              renderAnnotationLayer={false}
              className="mx-auto mb-4 bg-white shadow-md"
              onRenderError={(renderError) => setError(renderError.message)}
            />
          ))}
        </Document>
      </div>
      {loading && !error && (
        <p className="pointer-events-none absolute inset-0 grid place-items-center text-sm text-[#657891]" role="status">
          Loading PDF preview…
        </p>
      )}
      {error && (
        <div className="grid min-h-[45vh] place-content-center justify-items-center gap-2 text-center" role="alert">
          <p className="m-0 text-sm text-[#8f443c]">{error}</p>
        </div>
      )}
    </div>
  );
}
