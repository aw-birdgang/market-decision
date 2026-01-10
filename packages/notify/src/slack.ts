// Slack adapter

export interface SlackAdapter {
  send(message: string): Promise<void>;
}

// TODO: Implement Slack adapter
export const slackAdapter: SlackAdapter = {
  async send(message: string): Promise<void> {
    throw new Error('Slack adapter not implemented');
  },
};
