// API Client for Next.js

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    return response.json();
  }

  // Assets
  async getAssets(assetType?: string) {
    const params = assetType ? `?assetType=${assetType}` : '';
    return this.request(`/assets${params}`);
  }

  async getAsset(id: string) {
    return this.request(`/assets/${id}`);
  }

  // Watchlist
  async getWatchlist(userId: string) {
    return this.request(`/watchlists/${userId}`);
  }

  async addToWatchlist(userId: string, assetId: string) {
    return this.request('/watchlists', {
      method: 'POST',
      body: JSON.stringify({ userId, assetId }),
    });
  }

  async removeFromWatchlist(userId: string, assetId: string) {
    return this.request(`/watchlists/${userId}/${assetId}`, {
      method: 'DELETE',
    });
  }

  // Dashboard
  async getDashboard(userId: string, assetType: string) {
    return this.request(`/dashboard?userId=${userId}&assetType=${assetType}`);
  }

  // Indicators
  async getIndicators(assetId: string, indicatorType?: string, timeframe?: string) {
    const params = new URLSearchParams({ assetId });
    if (indicatorType) params.append('indicatorType', indicatorType);
    if (timeframe) params.append('timeframe', timeframe);
    return this.request(`/indicators?${params.toString()}`);
  }

  // Signals
  async getSignals(assetId: string, level?: string) {
    const params = new URLSearchParams({ assetId });
    if (level) params.append('level', level);
    return this.request(`/signals?${params.toString()}`);
  }

  async getSignalTimeline(assetId: string, limit?: number) {
    const params = limit ? `?limit=${limit}` : '';
    return this.request(`/signals/timeline/${assetId}${params}`);
  }

  // Consensus
  async getConsensus(assetId: string, timeframe?: string) {
    const params = new URLSearchParams({ assetId });
    if (timeframe) params.append('timeframe', timeframe);
    return this.request(`/consensus?${params.toString()}`);
  }
}

export const apiClient = new ApiClient();

