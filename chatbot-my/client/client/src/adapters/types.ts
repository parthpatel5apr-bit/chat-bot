export type SocketEvent =
  | "user:presence"
  | "chat:message"
  | "chat:typing";

export interface ChatMessage {
  id: string;
  from: string;   // userId
  to: string;     // userId
  text: string;
  at: number;     // timestamp
}

export interface PresencePayload {
  userId: string;
  online: boolean;
}