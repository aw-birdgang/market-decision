// FCM (Firebase Cloud Messaging) adapter

export interface FCMAdapter {
  send(message: string, token: string): Promise<void>;
}

// TODO: Implement FCM adapter
export const fcmAdapter: FCMAdapter = {
  async send(message: string, token: string): Promise<void> {
    throw new Error('FCM adapter not implemented');
  },
};
