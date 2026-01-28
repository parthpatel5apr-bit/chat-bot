import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { Message, Conversation } from "./chatTypes";

interface State {
  conversations: Conversation[];
  messages: Record<string, Message[]>; // convId -> msgs
  typing: Record<string, boolean>;     // userId -> isTyping
  selected?: string;                   // convId
}

type Action =
  | { type: "init"; payload: State }
  | { type: "select"; convId: string }
  | { type: "incoming"; msg: Message }
  | { type: "outgoing"; msg: Message }
  | { type: "typing"; userId: string; isTyping: boolean };

const ChatContext = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);
const STORAGE_KEY = "wa-clone:chat";

function reduce(state: State, action: Action): State {
  switch (action.type) {
    case "init": return action.payload;
    case "select": return { ...state, selected: action.convId };
    case "typing": return { ...state, typing: { ...state.typing, [action.userId]: action.isTyping } };
    case "incoming":
    case "outgoing": {
      const msg = action.msg;
      const convs = state.conversations;
      const idx = convs.findIndex(c => c.id === msg.convId);
      const conv: Conversation = idx >= 0
        ? { ...convs[idx], lastText: msg.text, lastAt: msg.at }
        : { id: msg.convId, participants: [msg.from, msg.to], lastText: msg.text, lastAt: msg.at };
      const newConvs = idx >= 0 ? [...convs.slice(0, idx), conv, ...convs.slice(idx + 1)] : [conv, ...convs];
      const list = state.messages[msg.convId] || [];
      const newMessages = { ...state.messages, [msg.convId]: [...list, msg] };
      return { ...state, conversations: newConvs, messages: newMessages };
    }
    default: return state;
  }
}

function empty(): State {
  return { conversations: [], messages: {}, typing: {}, selected: undefined };
}

function persist(state: State) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function load(): State {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) as State : empty();
}

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reduce, undefined as any, load);

  useEffect(() => { persist(state); }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be inside ChatProvider");
  return ctx;
}

// Helpers
export function convIdFor(a: string, b: string) {
  return [a, b].sort().join("|");
}