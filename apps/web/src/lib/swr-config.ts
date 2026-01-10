// SWR Configuration

import { SWRConfiguration } from 'swr';

export const swrConfig: SWRConfiguration = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  refreshInterval: 30000, // 30초마다 자동 갱신
  dedupingInterval: 5000, // 5초 내 중복 요청 방지
};

