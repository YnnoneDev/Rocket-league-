
export enum ChatRole {
  USER = 'user',
  MODEL = 'model',
}

export interface Message {
  role: ChatRole;
  content: string;
}
