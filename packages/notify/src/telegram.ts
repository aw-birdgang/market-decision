// Telegram adapter

export interface TelegramAdapter {
  send(message: string): Promise<void>;
}

// TODO: Implement Telegram adapter
export const telegramAdapter: TelegramAdapter = {
  async send(message: string): Promise<void> {
    throw new Error('Telegram adapter not implemented');
  },
};
