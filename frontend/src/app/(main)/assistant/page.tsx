"use client";

import { useFetch } from "@/src/hooks/useFetch";
import chatService, {
  type ChatConversation,
  type ConversationMessage,
  type MessageSource,
} from "@/src/service/chatService";
import documentService, {
  formatFileSize,
  type LibraryDocument,
} from "@/src/service/documentService";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

function ready(doc: LibraryDocument) {
  return doc.status === "processed";
}
function activityDate(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}
function uniqueMessages(
  current: ConversationMessage[],
  incoming: ConversationMessage[],
) {
  const ids = new Set(current.map((message) => message._id));
  return [
    ...current,
    ...incoming.filter((message) => message?._id && !ids.has(message._id)),
  ];
}

export default function AssistantPage() {
  const router = useRouter();
  const docs = useFetch(documentService.getAllDocuments, {
    successToast: false,
  });
  const conversations = useFetch(chatService.getConversations, {
    successToast: false,
  });
  const create = useFetch(chatService.createConversation, {
    successToast: false,
  });
  const loadMessages = useFetch(chatService.getMessages, {
    successToast: false,
  });
  const send = useFetch(chatService.sendMessage, { successToast: false });
  const loadDocuments = docs.execute;
  const loadConversations = conversations.execute;
  const fetchMessages = loadMessages.execute;
  const documentData = docs.data;
  const documentLoading = docs.loading;
  const documentError = docs.error;
  const [conversation, setConversation] = useState<ChatConversation | null>(
    null,
  );
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [modal, setModal] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [creating, setCreating] = useState(false);
  const [sending, setSending] = useState(false);
  const [pageError, setPageError] = useState("");
  const [focusedAssistantId, setFocusedAssistantId] = useState("");
  const sequence = useRef(0);
  const messageList = useRef<HTMLDivElement>(null);
  const documents = useMemo(
    () => documentData?.documents ?? [],
    [documentData],
  );
  const document = useMemo(
    () =>
      documents.find((item) => item._id === conversation?.documentId) ?? null,
    [documents, conversation],
  );
  const assistantMessages = messages.filter(
    (message) => message.role === "assistant",
  );
  const selectedAssistant =
    assistantMessages.find((message) => message._id === focusedAssistantId) ??
    assistantMessages.at(-1);
  const sources: MessageSource[] = selectedAssistant?.sources ?? [];

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("conversation");
    if (!id) return;
    const currentSequence = ++sequence.current;
    void (async () => {
      const list = await loadConversations();
      const found = list?.find((item) => item._id === id);
      if (!found || currentSequence !== sequence.current) {
        if (!found) setPageError("This conversation could not be found.");
        return;
      }
      setConversation(found);
      setMessages([]);
      setFocusedAssistantId("");
      const result = await fetchMessages(id);
      if (currentSequence === sequence.current && result) setMessages(result);
    })().catch(() => setPageError("Could not load this conversation."));
  }, [loadConversations, fetchMessages]);
  useEffect(() => {
    const list = messageList.current;
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const openPicker = useCallback(() => {
    setSelectedId("");
    setPageError("");
    setModal(true);
    if (!documentData) void loadDocuments();
  }, [documentData, loadDocuments]);
  async function startConversation() {
    const selected = documents.find(
      (item) => item._id === selectedId && ready(item),
    );
    if (!selected || creating) return;
    setCreating(true);
    setPageError("");
    const result = await create.execute(selected._id);
    if (result?._id) {
      sequence.current++;
      setConversation(result);
      setMessages([]);
      setFocusedAssistantId("");
      setQuestion("");
      setModal(false);
      router.replace(
        `/assistant?conversation=${encodeURIComponent(result._id)}`,
      );
    }
    setCreating(false);
  }
  async function submitQuestion(event?: React.FormEvent) {
    event?.preventDefault();
    const text = question.trim();
    const active = conversation;
    if (!text || !active || sending) return;
    const currentSequence = sequence.current;
    const optimisticId = `pending-${Date.now()}`;
    setMessages((current) => [
      ...current,
      {
        _id: optimisticId,
        conversationId: active._id,
        role: "user",
        content: text,
        sources: [],
      },
    ]);
    setSending(true);
    setPageError("");
    const result = await send.execute(active._id, text);
    if (currentSequence === sequence.current && result) {
      const assistant = result.assistantMessage ?? result.systemMessage;
      setMessages((current) =>
        uniqueMessages(
          current.filter((message) => message._id !== optimisticId),
          [result.userMessage, ...(assistant ? [assistant] : [])],
        ),
      );
      if (assistant) setFocusedAssistantId(assistant._id);
      setQuestion("");
    } else if (currentSequence === sequence.current) {
      setMessages((current) =>
        current.filter((message) => message._id !== optimisticId),
      );
      setPageError(
        "Your question wasn’t sent. It remains in the input so you can try again.",
      );
    }
    setSending(false);
  }

  return (
    <div className="grid min-w-0 gap-5 overflow-x-hidden">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[25px] font-extrabold tracking-[-1px] text-[#173050] sm:text-[30px]">
            AI Chat
          </h1>
          <p className="mt-1.5 text-[13px] text-[#728199]">
            A focused conversation with your documents.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={openPicker}
            className="inline-flex min-h-[42px] items-center rounded-lg border border-[#dfe5ed] bg-white px-4 text-xs font-bold text-[#1b3557] hover:bg-[#f5f8fc]"
          >
            Open document library
          </button>
          <button
            type="button"
            onClick={openPicker}
            className="inline-flex min-h-[42px] items-center rounded-lg bg-[#192f50] px-4 text-xs font-bold text-white hover:bg-[#28466d]"
          >
            ＋ New chat
          </button>
        </div>
      </div>
      <div className="[--assistant-panel-height:calc(100dvh-270px)] [--assistant-panel-min-height:360px] grid items-stretch gap-4 lg:[--assistant-panel-height:calc(100vh-220px)] lg:[--assistant-panel-min-height:480px] lg:grid-cols-[minmax(0,1.55fr)_minmax(260px,.85fr)]">
        <section className="flex h-[var(--assistant-panel-height)] min-h-[var(--assistant-panel-min-height)] min-w-0 flex-col overflow-hidden rounded-[13px] border border-[#e3e8ef] bg-white">
          <header className="shrink-0 border-b border-[#edf0f4] px-5 pb-4 pt-5">
            <h2 className="truncate text-[17px] font-extrabold tracking-tight text-[#173050]">
              {conversation?.title ?? "Document conversation"}
            </h2>
            <p className="mt-1 truncate text-[11px] text-[#728199]">
              {document
                ? document.title
                : "Select a processed document to begin."}
            </p>
          </header>
          <div
            ref={messageList}
            className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain bg-[#fbfcfe] p-5 text-xs leading-relaxed text-[#596b82]"
            aria-live="polite"
          >
            {!conversation ? (
              <div className="m-auto flex flex-col items-center text-center">
                <span className="grid size-11 place-items-center rounded-xl bg-[#edf2f8] text-[23px] text-[#214a7b]">
                  ✦
                </span>
                <h3 className="mt-3 text-lg font-bold text-[#173050]">
                  What would you like to know?
                </h3>
                <p className="mb-4 mt-1 text-xs text-[#75849b]">
                  Choose a processed document for this conversation.
                </p>
                <button
                  type="button"
                  onClick={openPicker}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#dfe5ed] px-4 text-[11px] font-bold text-[#24466f] hover:bg-[#f5f8fc]"
                >
                  Open document library
                </button>
              </div>
            ) : messages.length === 0 && !sending ? (
              <p className="m-auto text-center text-xs text-[#75849b]">
                Ask your first question about{" "}
                {document?.title ?? "this document"}.
              </p>
            ) : (
              <>
                {messages.map((message) => (
                  <article
                    key={message._id}
                    role={message.role === "assistant" ? "button" : undefined}
                    tabIndex={message.role === "assistant" ? 0 : undefined}
                    aria-pressed={
                      message.role === "assistant"
                        ? selectedAssistant?._id === message._id
                        : undefined
                    }
                    onClick={() =>
                      message.role === "assistant" &&
                      setFocusedAssistantId(message._id)
                    }
                    onKeyDown={(event) => {
                      if (
                        message.role === "assistant" &&
                        (event.key === "Enter" || event.key === " ")
                      ) {
                        event.preventDefault();
                        setFocusedAssistantId(message._id);
                      }
                    }}
                    className={`w-fit min-w-0 max-w-[88%] break-words rounded-xl px-4 py-3 text-left ${message.role === "user" ? "self-end bg-[#192f50] text-white" : "self-start border border-[#e4e9f0] bg-white text-[#596b82]"}`}
                  >
                    <span className="mb-1 block text-[9px] font-bold uppercase opacity-60">
                      {message.role === "user" ? "You" : "Assistant"}
                      {message.createdAt
                        ? ` · ${activityDate(message.createdAt)}`
                        : ""}
                    </span>
                    {message.role === "assistant" ? (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          h1: ({ children }) => (
                            <h1 className="mb-2 mt-3 text-base font-bold leading-snug text-[#203751]">
                              {children}
                            </h1>
                          ),
                          h2: ({ children }) => (
                            <h2 className="mb-2 mt-3 text-sm font-bold leading-snug text-[#203751]">
                              {children}
                            </h2>
                          ),
                          h3: ({ children }) => (
                            <h3 className="mb-2 mt-3 text-xs font-bold leading-snug text-[#203751]">
                              {children}
                            </h3>
                          ),
                          h4: ({ children }) => (
                            <h4 className="mb-1 mt-2 text-xs font-bold text-[#203751]">
                              {children}
                            </h4>
                          ),
                          h5: ({ children }) => (
                            <h5 className="mb-1 mt-2 text-xs font-bold text-[#203751]">
                              {children}
                            </h5>
                          ),
                          h6: ({ children }) => (
                            <h6 className="mb-1 mt-2 text-xs font-bold text-[#203751]">
                              {children}
                            </h6>
                          ),
                          p: ({ children }) => (
                            <p className="my-1 whitespace-pre-wrap leading-relaxed">
                              {children}
                            </p>
                          ),
                          ul: ({ children }) => (
                            <ul className="my-2 list-disc space-y-1 pl-5">
                              {children}
                            </ul>
                          ),
                          ol: ({ children }) => (
                            <ol className="my-2 list-decimal space-y-1 pl-5">
                              {children}
                            </ol>
                          ),
                          table: ({ children }) => (
                            <div className="my-3 max-w-full overflow-x-auto">
                              <table className="min-w-full border-collapse text-left text-[11px]">
                                {children}
                              </table>
                            </div>
                          ),
                          th: ({ children }) => (
                            <th className="whitespace-nowrap border border-[#dfe5ed] bg-[#f5f7fa] px-2.5 py-2">
                              {children}
                            </th>
                          ),
                          td: ({ children }) => (
                            <td className="border border-[#dfe5ed] px-2.5 py-2">
                              {children}
                            </td>
                          ),
                          pre: ({ children }) => (
                            <pre className="my-3 max-w-full overflow-x-auto rounded-lg bg-[#172b46] p-3 text-[11px] text-white">
                              {children}
                            </pre>
                          ),
                          code: ({ children, className }) =>
                            className ? (
                              <code className={`${className} font-mono`}>
                                {children}
                              </code>
                            ) : (
                              <code className="break-all rounded bg-[#eef1f5] px-1 py-0.5 font-mono text-[.95em]">
                                {children}
                              </code>
                            ),
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    ) : (
                      <span className="whitespace-pre-wrap">
                        {message.content}
                      </span>
                    )}
                  </article>
                ))}
                {sending && (
                  <div
                    className="w-fit max-w-[88%] self-start rounded-xl border border-[#e4e9f0] bg-white px-4 py-3 text-[#75849b]"
                    role="status"
                  >
                    AI is generating a response…
                  </div>
                )}
                <div aria-hidden="true" />
              </>
            )}
            {pageError && (
              <p
                role="alert"
                className="rounded-lg bg-[#fff5f3] p-3 text-[11px] text-[#934c43]"
              >
                {pageError}
              </p>
            )}
          </div>
          <form
            className="shrink-0 border-t border-[#edf0f4] p-3 sm:p-4"
            onSubmit={submitQuestion}
          >
            <div className="flex items-center gap-2.5">
              <textarea
                rows={2}
                className="h-11 min-h-11 min-w-0 flex-1 resize-none overflow-y-auto rounded-lg border border-[#dce3ec] px-3 py-2 text-xs text-[#203751] outline-none focus:border-[#8ba2a4] disabled:bg-[#f5f7fa]"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void submitQuestion();
                  }
                }}
                placeholder={
                  conversation
                    ? "Ask a question about your document…"
                    : "Select a processed document first…"
                }
                aria-label="Ask a question about your document"
                disabled={!conversation || !document || sending}
              />
              <button
                type="submit"
                disabled={!conversation || !question.trim() || sending}
                className="h-11 min-h-11 shrink-0 rounded-lg bg-[#192f50] px-4 text-xs font-bold text-white hover:bg-[#28466d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {sending ? "Sending…" : "Send"}
              </button>
            </div>
            <p className="mt-1 px-1 text-[9px] text-[#9aa5b4]">
              Shift + Enter for a new line
            </p>
          </form>
        </section>
        <aside className="flex h-[var(--assistant-panel-height)] min-h-[var(--assistant-panel-min-height)] min-w-0 flex-col overflow-hidden rounded-[13px] border border-[#e3e8ef] bg-white p-5">
          <h2 className="shrink-0 text-[17px] font-extrabold tracking-tight text-[#173050]">
            Document context
          </h2>
          {document ? (
            <>
              <p className="mb-4 mt-3 truncate text-[11px] font-bold text-[#304863]">
                {document.title}
              </p>
              <div className="space-y-2 border-b border-[#edf0f4] pb-4 text-[10px] text-[#79879b]">
                <p>
                  File type{" "}
                  <b className="float-right text-[#445a74]">
                    {document.mimeType ?? "Not provided"}
                  </b>
                </p>
                <p>
                  File size{" "}
                  <b className="float-right text-[#445a74]">
                    {formatFileSize(document.size)}
                  </b>
                </p>
                <p>
                  Status{" "}
                  <b className="float-right text-[#445a74]">
                    {document.status}
                  </b>
                </p>
              </div>
            </>
          ) : (
            <p className="mb-4 mt-3 text-[10px] leading-relaxed text-[#79879b]">
              Select a document to see its context and retrieved sources.
            </p>
          )}
          <h3 className="mb-2 mt-4 shrink-0 text-[11px] font-bold text-[#6d7e93]">
            {selectedAssistant
              ? "Sources for selected response"
              : "Retrieved sources"}
          </h3>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {sources.length ? (
              <div className="space-y-2">
                {sources.map((source, index) => (
                  <div
                    key={`${selectedAssistant?._id}-${source.sourceId}-${source.chunkIndex}-${index}`}
                    className="rounded-xl border border-[#e8edf2] p-3"
                  >
                    <p className="text-[10px] font-bold text-[#203751]">
                      Source {source.sourceId} · Page {source.pageNumber}
                    </p>
                    <p className="mt-1 line-clamp-5 text-[10px] leading-relaxed text-[#708096]">
                      {source.text}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[10px] text-[#8995a5]">
                {messages.length
                  ? "No retrieved sources for this response."
                  : "Sources will appear after an answer."}
              </p>
            )}
          </div>
        </aside>
      </div>
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#14243b]/45 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !creating)
              setModal(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="doc-picker-title"
            className="w-full max-w-[540px] rounded-2xl border border-[#e6eaf0] bg-white p-5 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold text-[#8e7538]">
                  Your documents
                </p>
                <h2
                  id="doc-picker-title"
                  className="mt-1 text-xl font-extrabold text-[#173050]"
                >
                  Select a document
                </h2>
                <p className="mt-1 text-xs text-[#78869a]">
                  Select a processed document from your library.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModal(false)}
                className="rounded-lg px-2 py-1 text-xs font-bold text-[#718096]"
              >
                Close
              </button>
            </div>
            <div className="mt-5 max-h-[50vh] space-y-2.5 overflow-y-auto">
              {documentLoading ? (
                <p className="py-5 text-center text-xs text-[#75849b]">
                  Loading your documents…
                </p>
              ) : documentError ? (
                <div role="alert" className="text-xs text-[#934c43]">
                  {documentError}
                  <button
                    type="button"
                    onClick={() => void loadDocuments()}
                    className="ml-2 font-bold underline"
                  >
                    Try again
                  </button>
                </div>
              ) : documents.length === 0 ? (
                <p className="py-5 text-center text-xs text-[#75849b]">
                  No documents found in your library.
                </p>
              ) : (
                documents.map((item) => (
                  <label
                    key={item._id}
                    className={`flex items-center gap-3 rounded-xl border p-3 ${selectedId === item._id ? "border-[#c9a84c] bg-[#fcfaf4]" : "border-[#e7ebf0]"} ${ready(item) ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}
                  >
                    <input
                      type="radio"
                      checked={selectedId === item._id}
                      onChange={() => setSelectedId(item._id)}
                      disabled={!ready(item)}
                      name="doc"
                      className="accent-[#ad8c3d]"
                    />
                    <span className="min-w-0 flex-1">
                      <b className="block truncate text-xs text-[#203751]">
                        {item.title}
                      </b>
                      <small className="mt-1 block truncate text-[10px] text-[#8591a2]">
                        {item.originalFileName} · {formatFileSize(item.size)}
                      </small>
                    </span>
                    <span className="text-[10px] text-[#75849b]">
                      {item.status}
                    </span>
                  </label>
                ))
              )}
            </div>
            <div className="mt-6 flex justify-end gap-2.5 border-t border-[#edf0f4] pt-4">
              <button
                type="button"
                onClick={() => setModal(false)}
                className="min-h-10 rounded-lg border border-[#dfe5ed] px-4 text-[11px] font-bold text-[#50647e]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  !documents.some(
                    (item) => item._id === selectedId && ready(item),
                  ) || creating
                }
                onClick={() => void startConversation()}
                className="min-h-10 rounded-lg bg-[#192f50] px-4 text-[11px] font-bold text-white disabled:bg-[#d9dee6]"
              >
                {creating ? "Starting conversation…" : "Start conversation"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
