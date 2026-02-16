
import { Server } from 'socket.io';

export function registerBidSocket(io: Server) {
  io.on('connection', (socket) => {
    socket.on('join_listing', (listingId: string) => {
      socket.join(`listing:${listingId}`);
    });
    socket.on('leave_listing', (listingId: string) => {
      socket.leave(`listing:${listingId}`);
    });
  });
}

export function emitNewBid(io: Server, listingId: string, bid: any) {
  io.to(`listing:${listingId}`).emit('new_bid', bid);
}
