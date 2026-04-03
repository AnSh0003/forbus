import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { WebsocketStream } from '@binance/connector-typescript';

@Injectable()
export class BinanceService implements OnModuleInit {
  private logger = new Logger('BinanceService');

  // providerSymbol (uppercase) -> { stream, symbolName }
  private streams = new Map<string, { stream: any; name: string }>();

  private gatewayRef: any;
  private symbolServiceRef: any;

  constructor(private moduleRef: ModuleRef) {}

  async onModuleInit() {
    // Lazy-load to avoid circular dependency issues
    const { AppGateway } = await import('../gateway/app.gateway');
    const { SymbolService } = await import('../symbol/symbol.service');

    this.gatewayRef = this.moduleRef.get(AppGateway, { strict: false });
    this.symbolServiceRef = this.moduleRef.get(SymbolService, { strict: false });

    // Subscribe to all existing symbols from DB
    const symbols = await this.symbolServiceRef.findAllActive();
    for (const symbol of symbols) {
      this.subscribe(symbol.providerSymbol, symbol.name);
    }
  }

  subscribe(providerSymbol: string, symbolName: string) {
    const key = providerSymbol.toUpperCase();

    if (this.streams.has(key)) {
      this.logger.log(`Already subscribed to ${key}`);
      return;
    }

    this.logger.log(`Subscribing to Binance stream: ${key}`);

    const callbacks = {
      open: () => this.logger.log(`Stream opened: ${key}`),
      close: () => this.logger.log(`Stream closed: ${key}`),
      message: (data: string) => this.handleMessage(data, key, symbolName),
      error: () => this.logger.error(`Stream error for ${key}`),
    };

    try {
      const stream = new WebsocketStream({ callbacks });
      stream.miniTicker(key.toLowerCase());
      this.streams.set(key, { stream, name: symbolName });
    } catch (err) {
      this.logger.error(`Failed to subscribe to ${key}: ${err.message}`);
    }
  }

  unsubscribe(providerSymbol: string) {
    const key = providerSymbol.toUpperCase();
    const entry = this.streams.get(key);

    if (entry) {
      try {
        entry.stream.disconnect();
      } catch {}
      this.streams.delete(key);
      this.logger.log(`Unsubscribed from ${key}`);
    }
  }

  private handleMessage(rawData: string, providerSymbol: string, symbolName: string) {
    try {
      const data = JSON.parse(rawData);
      const price = parseFloat(data.c); // 'c' = close/last price in miniTicker

      if (!isNaN(price)) {
        // Update price in DB (fire and forget)
        this.symbolServiceRef
          ?.updatePrice(providerSymbol, price)
          .catch((e: Error) => this.logger.error(`DB update error: ${e.message}`));

        // Emit to subscribed clients
        this.gatewayRef?.emitPriceUpdate(symbolName, providerSymbol, price);
      }
    } catch (err) {
      this.logger.error(`Failed to parse message for ${providerSymbol}: ${err.message}`);
    }
  }

  getSubscribedSymbols(): string[] {
    return Array.from(this.streams.keys());
  }
}
