export interface Conversation {
  id: string;        // deterministic: sorted(me.id, other.id).join("|")
  participants: string[]; // [meId, otherId]
  lastText?: string;
  lastAt?: number;
}

export interface Message {
  id: string;
  convId: string;
  from: string;
  to: string;
  text: string;
  at: number;
}