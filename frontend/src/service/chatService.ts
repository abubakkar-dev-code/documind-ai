import api from "../config/api";

export type ChatConversation = {
  _id: string;
  documentId: string;
  title: string;
  lastMessage?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type MessageSource = {
  sourceId: number;
  text: string;
  pageNumber: number;
  chunkIndex: number;
  score: number;
};

export type ConversationMessage = {
  _id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  sources: MessageSource[];
  createdAt?: string;
};

export type ChatApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type SendMessageResult = {
  userMessage: ConversationMessage;
  assistantMessage?: ConversationMessage;
  systemMessage?: ConversationMessage;
};

const createConversation = (documentId: string) =>
  api.post<ChatApiResponse<ChatConversation>>("/chat/conversation", { documentId });
const getConversations = () =>
  api.get<ChatApiResponse<ChatConversation[]>>("/chat/conversations");
const renameConversation = (conversationId: string, title: string) =>
  api.patch<ChatApiResponse<ChatConversation>>(
    `/chat/conversation/${encodeURIComponent(conversationId)}`,
    { title },
  );
const deleteConversation = (conversationId: string) =>
  api.delete<ChatApiResponse<null>>(
    `/chat/conversation/${encodeURIComponent(conversationId)}`,
  );
const getMessages = (conversationId: string) =>
  api.get<ChatApiResponse<ConversationMessage[]>>(
    `/chat/conversations/${encodeURIComponent(conversationId)}/messages`,
  );
const sendMessage = (conversationId: string, question: string) =>
  api.post<ChatApiResponse<SendMessageResult>>(
    `/chat/conversations/${encodeURIComponent(conversationId)}/messages`,
    { question },
  );

const chatService = {
  createConversation,
  getConversations,
  renameConversation,
  deleteConversation,
  getMessages,
  sendMessage,
};

export default chatService;
