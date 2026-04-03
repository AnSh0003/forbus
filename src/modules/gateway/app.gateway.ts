import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import * as cookie from 'cookie';

@WebSocketGateway({
  cors: { origin: '*', credentials: true },
  namespace: '/',
})
export class AppGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('AppGateway');

  // userId -> socket
  private connectedClients = new Map<string, Socket>();

  // userId -> Set of providerSymbols
  private subscriptions = new Map<string, Set<string>>();

  constructor(
    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = this.extractToken(client);
      if (!token) throw new Error('No token');

      const payload = this.jwtService.verify(token, {
        secret: this.config.get('JWT_ACCESS_SECRET'),
      });

      if (payload.role !== 'client') {
        client.disconnect();
        return;
      }

      client.data.userId = payload.sub;
      client.data.role = payload.role;

      this.connectedClients.set(payload.sub, client);
      this.subscriptions.set(payload.sub, new Set());

      this.logger.log(`Client connected: ${payload.sub}`);
    } catch {
      this.logger.warn('Unauthorized socket connection attempt');
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data?.userId;
    if (userId) {
      this.connectedClients.delete(userId);
      this.subscriptions.delete(userId);
      this.logger.log(`Client disconnected: ${userId}`);
    }
  }

  @SubscribeMessage('subscribe')
  handleSubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { symbols: string[] },
  ) {
    const userId = client.data?.userId;
    if (!userId) return;

    const subs = this.subscriptions.get(userId) || new Set();
    data.symbols.forEach((s) => subs.add(s.toUpperCase()));
    this.subscriptions.set(userId, subs);

    this.logger.log(`User ${userId} subscribed to: ${data.symbols.join(', ')}`);
    return { event: 'subscribed', data: Array.from(subs) };
  }

  @SubscribeMessage('unsubscribe')
  handleUnsubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { symbols: string[] },
  ) {
    const userId = client.data?.userId;
    if (!userId) return;

    const subs = this.subscriptions.get(userId) || new Set();
    data.symbols.forEach((s) => subs.delete(s.toUpperCase()));
    this.subscriptions.set(userId, subs);

    this.logger.log(`User ${userId} unsubscribed from: ${data.symbols.join(', ')}`);
    return { event: 'unsubscribed', data: Array.from(subs) };
  }

  // Called by BinanceService on each price tick
  emitPriceUpdate(symbolName: string, providerSymbol: string, price: number) {
    for (const [userId, subs] of this.subscriptions.entries()) {
      if (subs.has(providerSymbol.toUpperCase())) {
        const socket = this.connectedClients.get(userId);
        if (socket) {
          socket.emit('price-update', { symbol: symbolName, price });
        }
      }
    }
  }

  // Drop a specific user's socket connection (called by admin)
  disconnectUser(userId: string): boolean {
    const socket = this.connectedClients.get(userId);
    if (socket) {
      socket.disconnect();
      return true;
    }
    return false;
  }

  isUserConnected(userId: string): boolean {
    return this.connectedClients.has(userId);
  }

  private extractToken(client: Socket): string | null {
    const cookieHeader = client.handshake.headers?.cookie;
    if (cookieHeader) {
      const parsed = cookie.parse(cookieHeader);
      if (parsed.accessToken) return parsed.accessToken;
    }
    return client.handshake.auth?.token ?? null;
  }
}
