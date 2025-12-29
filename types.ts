
export enum Role {
  USER = 'user',
  CLARIFI = 'clarifi'
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface ClarifiResponse {
  clarity: string;
  plan: string[];
  actionToday: string;
}
