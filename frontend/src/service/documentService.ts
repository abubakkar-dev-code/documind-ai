import type { AxiosResponse } from "axios";
import api from "../config/api";

export type LibraryDocument = {
  _id: string;
  title: string;
  originalFileName: string;
  mimeType?: string;
  size: number;
  createdAt: string;
  status: "uploaded" | "processing" | "processed" | "ready" | "failed";
};

type ApiResult<T> = {
  success: boolean;
  message: string;
  data: T;
};

type DocumentPageResponse = {
  success: boolean;
  message?: string;
  data?: LibraryDocument[];
  pagination?: {
    totalPages: number;
    totalDocument: number;
  };
};

export type DocumentList = {
  documents: LibraryDocument[];
  total: number;
};

const DOCUMENTS_PAGE_SIZE = 100;

export async function getAllDocuments(): Promise<
  AxiosResponse<ApiResult<DocumentList>>
> {
  const firstResponse = await api.get<DocumentPageResponse>("/documents", {
    params: { pageNo: 1, limit: DOCUMENTS_PAGE_SIZE },
  });
  const firstPage = firstResponse.data;

  if (!firstPage.success) {
    if (firstPage.message === "No documents found") {
      return {
        ...firstResponse,
        data: {
          success: true,
          message: "Your library is ready.",
          data: { documents: [], total: 0 },
        },
      };
    }
    return {
      ...firstResponse,
      data: {
        success: false,
        message: firstPage.message || "Could not load your documents.",
        data: { documents: [], total: 0 },
      },
    };
  }

  if (!Array.isArray(firstPage.data)) {
    return {
      ...firstResponse,
      data: {
        success: false,
        message: "The document list response was invalid.",
        data: { documents: [], total: 0 },
      },
    };
  }

  const documents = [...firstPage.data];
  const totalPages = firstPage.pagination?.totalPages ?? 1;
  for (let pageNo = 2; pageNo <= totalPages; pageNo += 1) {
    const response = await api.get<DocumentPageResponse>("/documents", {
      params: { pageNo, limit: DOCUMENTS_PAGE_SIZE },
    });
    if (!response.data.success || !Array.isArray(response.data.data)) {
      return {
        ...response,
        data: {
          success: false,
          message: response.data.message || "Could not load your documents.",
          data: { documents: [], total: 0 },
        },
      };
    }
    documents.push(...response.data.data);
  }

  return {
    ...firstResponse,
    data: {
      success: true,
      message: "Documents loaded.",
      data: {
        documents,
        total: firstPage.pagination?.totalDocument ?? documents.length,
      },
    },
  };
}

export async function uploadDocument(
  file: File,
): Promise<AxiosResponse<ApiResult<LibraryDocument>>> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("title", file.name.replace(/\.pdf$/i, ""));
  return api.post<ApiResult<LibraryDocument>>("/documents", formData);
}

export function processDocument(
  documentId: string,
): Promise<AxiosResponse<ApiResult<{ documentId: string; totalChunks: number }>>> {
  return api.post<ApiResult<{ documentId: string; totalChunks: number }>>(
    `/documents/${encodeURIComponent(documentId)}/process`,
  );
}

export function formatFileSize(size: number): string {
  if (size < 1024) return `${size} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = size / 1024;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(1)} ${units[unitIndex]}`;
}

export function formatDocumentDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}
export async function getDocumentPreviewUrl(
  documentId: string,
): Promise<string> {
  const baseUrl = api.defaults.baseURL?.replace(/\/$/, "") || "";
  return `${baseUrl}/documents/${encodeURIComponent(documentId)}/preview`;
}

export async function getDocumentDownloadUrl(
  documentId: string,
): Promise<string> {
  const response = await api.get<
    ApiResult<{ downloadUrl: string; expiresIn: number }>
  >(`/documents/${encodeURIComponent(documentId)}/download`);

  if (!response.data.success || !response.data.data?.downloadUrl) {
    throw new Error(response.data.message || "Could not download this PDF.");
  }

  return response.data.data.downloadUrl;
}
export async function updateDocument(
  documentId: string,
  title: string,
): Promise<AxiosResponse<ApiResult<LibraryDocument | null>>> {
  return api.patch<ApiResult<LibraryDocument | null>>(
    `/documents/${encodeURIComponent(documentId)}`,
    { title },
  );
}

export async function deleteDocument(
  documentId: string,
): Promise<AxiosResponse<ApiResult<null>>> {
  return api.delete<ApiResult<null>>(
    `/documents/${encodeURIComponent(documentId)}`,
  );
}
const documentService = {
  getAllDocuments,
  uploadDocument,
  processDocument,
  getDocumentPreviewUrl,
  getDocumentDownloadUrl,
  updateDocument,
  deleteDocument,
};
export default documentService;
