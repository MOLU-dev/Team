import { ApiClient } from './client';
import type { MarketPricesResponse } from './types';

export class MarketApi extends ApiClient {
  /**
   * Fetches all live market prices (crypto + fiat) from the price engine.
   * This endpoint is public — no auth token required.
   */
  async getPrices(): Promise<MarketPricesResponse & { prices: any[] }> {
    const res = await this.request<MarketPricesResponse>('/market/prices');
    // Map assets to prices for backward compatibility with components expecting .prices
    return {
      ...res,
      prices: res.assets.map(a => ({
        ...a,
        price: a.price_usd
      }))
    };
  }

  async getMarketPrices(): Promise<MarketPricesResponse> {
    return this.request<MarketPricesResponse>('/market/prices');
  }

  async convert(from: string, to: string, amount: number = 1): Promise<{
    from: string;
    to: string;
    amount: number;
    result: number;
    rate: {
      mid_rate: number;
      buy_rate: number;
      sell_rate: number;
      spread_bps?: number;
    };
    timestamp: string;
  }> {
    return this.request(`/convert?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&amount=${amount}`);
  }
}

export const marketApi = new MarketApi();
export const getMarketPrices = () => marketApi.getMarketPrices();
