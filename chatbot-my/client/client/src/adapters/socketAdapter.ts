// A frontend-only adapter that mimics socket.io on/emit using BroadcastChannel.
// Open multiple browser tabs to see real-time updates.
import { ChatMessage, PresencePayload, SocketEvent } from "./types";

type Handler = (payload: any) => void;

export class SocketAdapter {
  private channel: BroadcastChannel;
  private handlers = new Map<string, Set<Handler>>();
  private userId: string;

  constructor(room = "global", userId: string) {
    this.channel = new BroadcastChannel(`wa-clone:${room}`);
    this.userId = userId;
    this.channel.onmessage = (ev) => {
      const { event, payload } = ev.data || {};
      const set = this.handlers.get(event);
      if (set) set.forEach((h) => h(payload));
    };
    // announce presence
    setTimeout(() => {
      this.emit("user:presence", { userId: this.userId, online: true } as PresencePayload);
    }, 50);
    window.addEventListener("beforeunload", () => {
      this.emit("user:presence", { userId: this.userId, online: false } as PresencePayload);
    });
  }

  on<T>(event: SocketEvent, handler: (payload: T) => void) {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event)!.add(handler as Handler);
    return () => this.handlers.get(event)!.delete(handler as Handler);
  }

  emit(event: SocketEvent, payload: any) {
    this.channel.postMessage({ event, payload });
  }

  // Simulate message ID and delivery
  sendMessage(msg: Omit<ChatMessage, "id" | "at">) {
    const full: ChatMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
      at: Date.now(),
      ...msg,
    };
    this.emit("chat:message", full);
    return full;
  }

  typing(to: string, isTyping: boolean) {
    this.emit("chat:typing", { from: this.userId, to, isTyping });
  }
}