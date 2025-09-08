// Real-Time Auction Engine for browser environment
import { zkProofSystem, BidProofInputs, ZKProof } from './zkProofSystem';

// Simple EventEmitter implementation for browser
class SimpleEventEmitter {
  private events: { [key: string]: Function[] } = {};

  on(event: string, callback: Function) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }

  off(event: string, callback: Function) {
    if (!this.events[event]) return;
    this.events[event] = this.events[event].filter(cb => cb !== callback);
  }

  emit(event: string, data?: any) {
    if (!this.events[event]) return;
    this.events[event].forEach(callback => callback(data));
  }
}

export interface AuctionItem {
  id: string;
  title: string;
  description: string;
  category: string;
  startingBid: number;
  currentBid: number;
  minBidIncrement: number;
  maxBidAmount: number;
  sellerId: string;
  sellerAlias: string;
  images: string[];
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  authenticity: 'verified' | 'unverified' | 'disputed';
  startTime: string;
  endTime: string;
  status: 'upcoming' | 'live' | 'ended' | 'cancelled';
  bidCount: number;
  watchers: number;
  shipping: {
    cost: number;
    methods: string[];
    locations: string[];
  };
  metadata: {
    weight?: number;
    dimensions?: string;
    year?: number;
    brand?: string;
    model?: string;
  };
}

export interface Bid {
  id: string;
  auctionId: string;
  bidderId: string;
  bidderAlias: string;
  amount: number;
  timestamp: string;
  isWinning: boolean;
  isProxy: boolean;
  maxBid?: number;
  status: 'winning' | 'outbid' | 'invalid';
  zkProof?: ZKProof;
  commitment: string;
  nullifierHash: string;
}

export interface BidderProfile {
  id: string;
  alias: string;
  joinDate: string;
  totalBids: number;
  wonAuctions: number;
  rating: number;
  verificationLevel: number;
  preferences: {
    categories: string[];
    maxBudget: number;
    autoProxy: boolean;
  };
  zkCommitment: string;
}

export interface AuctionEvent {
  type: 'bid_placed' | 'auction_started' | 'auction_ended' | 'price_update' | 'new_leader';
  auctionId: string;
  data: any;
  timestamp: string;
}

export class RealTimeAuctionEngine extends SimpleEventEmitter {
  private auctions: Map<string, AuctionItem> = new Map();
  private bids: Map<string, Bid[]> = new Map();
  private bidders: Map<string, BidderProfile> = new Map();
  private watchers: Map<string, Set<string>> = new Map();
  private proxyBids: Map<string, Map<string, number>> = new Map();
  private auctionTimers: Map<string, number> = new Map();

  constructor() {
    super();
    this.initializeSampleData();
    this.startAuctionMonitoring();
  }

  private broadcast(event: AuctionEvent) {
    this.emit('auction_event', event);
  }

  // Auction management
  async createAuction(auctionData: Partial<AuctionItem>, sellerId: string): Promise<string> {
    const auctionId = this.generateId();
    
    const auction: AuctionItem = {
      id: auctionId,
      title: auctionData.title || '',
      description: auctionData.description || '',
      category: auctionData.category || 'other',
      startingBid: auctionData.startingBid || 0,
      currentBid: auctionData.startingBid || 0,
      minBidIncrement: auctionData.minBidIncrement || 10,
      maxBidAmount: auctionData.maxBidAmount || 1000000,
      sellerId,
      sellerAlias: this.generateSellerAlias(sellerId),
      images: auctionData.images || [],
      condition: auctionData.condition || 'good',
      authenticity: auctionData.authenticity || 'unverified',
      startTime: auctionData.startTime || new Date().toISOString(),
      endTime: auctionData.endTime || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'live', // Start as live for demo
      bidCount: 0,
      watchers: 0,
      shipping: auctionData.shipping || {
        cost: 10,
        methods: ['standard', 'express'],
        locations: ['domestic']
      },
      metadata: auctionData.metadata || {}
    };

    this.auctions.set(auctionId, auction);
    this.bids.set(auctionId, []);
    this.watchers.set(auctionId, new Set());
    this.proxyBids.set(auctionId, new Map());

    return auctionId;
  }

  // Anonymous bidding with ZK proofs
  async placeBid(
    auctionId: string,
    bidderId: string,
    amount: number,
    isProxy: boolean = false,
    maxBid?: number
  ): Promise<{ success: boolean; message: string; bid?: Bid }> {
    const auction = this.auctions.get(auctionId);
    if (!auction) {
      return { success: false, message: 'Auction not found' };
    }

    if (auction.status !== 'live') {
      return { success: false, message: 'Auction is not active' };
    }

    if (amount <= auction.currentBid) {
      return { success: false, message: 'Bid must be higher than current bid' };
    }

    if (amount < auction.currentBid + auction.minBidIncrement) {
      return { success: false, message: `Minimum bid increment is $${auction.minBidIncrement}` };
    }

    if (amount > auction.maxBidAmount) {
      return { success: false, message: 'Bid exceeds maximum allowed amount' };
    }

    try {
      // Generate ZK proof for anonymous bidding
      const bidProofInputs: BidProofInputs = {
        bidderSecret: this.getBidderSecret(bidderId),
        bidAmount: amount,
        nonce: this.generateNonce(),
        auctionId,
        minBidAmount: auction.currentBid + auction.minBidIncrement,
        maxBidAmount: auction.maxBidAmount,
        auctionHash: this.generateAuctionHash(auction),
        nullifierHash: this.generateNullifierHash(bidderId, auctionId)
      };

      const zkProof = await zkProofSystem.generateBidProof(bidProofInputs);

      // Verify the proof
      const isValidProof = await zkProofSystem.verifyProof('anonymous_bidding', zkProof);
      if (!isValidProof) {
        return { success: false, message: 'Invalid bid proof' };
      }

      const bidderAlias = this.generateAnonymousAlias(bidderId);
      
      const newBid: Bid = {
        id: this.generateId(),
        auctionId,
        bidderId,
        bidderAlias,
        amount,
        timestamp: new Date().toISOString(),
        isWinning: true,
        isProxy,
        maxBid,
        status: 'winning',
        zkProof,
        commitment: zkProof.commitment,
        nullifierHash: zkProof.nullifierHash
      };

      // Update previous winning bid
      const auctionBids = this.bids.get(auctionId) || [];
      auctionBids.forEach(bid => {
        if (bid.isWinning) {
          bid.isWinning = false;
          bid.status = 'outbid';
        }
      });

      // Add new bid
      auctionBids.push(newBid);
      this.bids.set(auctionId, auctionBids);

      // Update auction
      auction.currentBid = amount;
      auction.bidCount++;
      this.auctions.set(auctionId, auction);

      // Handle proxy bidding
      if (isProxy && maxBid) {
        this.proxyBids.get(auctionId)?.set(bidderId, maxBid);
      }

      // Broadcast event
      this.broadcast({
        type: 'bid_placed',
        auctionId,
        data: {
          bidderAlias,
          amount,
          bidCount: auction.bidCount,
          timestamp: newBid.timestamp
        },
        timestamp: new Date().toISOString()
      });

      // Update bidder profile
      this.updateBidderStats(bidderId);

      return { success: true, message: 'Bid placed successfully', bid: newBid };
    } catch (error) {
      return { success: false, message: `Failed to place bid: ${error}` };
    }
  }

  // Auction monitoring and scheduling
  private startAuctionMonitoring() {
    setInterval(() => {
      this.checkAuctionStatuses();
    }, 1000); // Check every second
  }

  private checkAuctionStatuses() {
    const now = new Date();
    
    this.auctions.forEach((auction) => {
      const startTime = new Date(auction.startTime);
      const endTime = new Date(auction.endTime);

      if (auction.status === 'upcoming' && now >= startTime) {
        this.startAuction(auction.id);
      } else if (auction.status === 'live' && now >= endTime) {
        this.endAuction(auction.id);
      }
    });
  }

  private startAuction(auctionId: string) {
    const auction = this.auctions.get(auctionId);
    if (!auction) return;

    auction.status = 'live';
    this.auctions.set(auctionId, auction);

    this.broadcast({
      type: 'auction_started',
      auctionId,
      data: { title: auction.title, startingBid: auction.startingBid },
      timestamp: new Date().toISOString()
    });
  }

  private endAuction(auctionId: string) {
    const auction = this.auctions.get(auctionId);
    if (!auction) return;

    auction.status = 'ended';
    this.auctions.set(auctionId, auction);

    const winningBid = this.getWinningBid(auctionId);
    
    this.broadcast({
      type: 'auction_ended',
      auctionId,
      data: {
        title: auction.title,
        finalBid: auction.currentBid,
        winner: winningBid?.bidderAlias || null,
        bidCount: auction.bidCount
      },
      timestamp: new Date().toISOString()
    });

    // Update winner stats
    if (winningBid) {
      this.updateWinnerStats(winningBid.bidderId);
    }
  }

  // Utility methods
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private generateNonce(): string {
    return Math.random().toString(36).substr(2, 16);
  }

  private generateAnonymousAlias(bidderId: string): string {
    const hash = this.simpleHash(bidderId);
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const letter = letters[hash % letters.length];
    const number = (hash % 9999) + 1;
    return `Anonymous${letter}${number.toString().padStart(4, '0')}`;
  }

  private generateSellerAlias(sellerId: string): string {
    const hash = this.simpleHash(sellerId);
    const names = ['TrustedSeller', 'PremiumDealer', 'AuthenticGoods', 'QualityItems'];
    const name = names[hash % names.length];
    const number = (hash % 999) + 1;
    return `${name}${number}`;
  }

  private generateAuctionHash(auction: AuctionItem): string {
    const data = `${auction.id}${auction.title}${auction.startingBid}${auction.endTime}`;
    return this.simpleHash(data).toString(16);
  }

  private generateNullifierHash(bidderId: string, auctionId: string): string {
    return this.simpleHash(`${bidderId}${auctionId}nullifier`).toString(16);
  }

  private getBidderSecret(bidderId: string): string {
    return this.simpleHash(`${bidderId}secret`).toString(16);
  }

  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  private updateBidderStats(bidderId: string) {
    const bidder = this.bidders.get(bidderId);
    if (bidder) {
      bidder.totalBids++;
      this.bidders.set(bidderId, bidder);
    }
  }

  private updateWinnerStats(bidderId: string) {
    const bidder = this.bidders.get(bidderId);
    if (bidder) {
      bidder.wonAuctions++;
      bidder.rating = Math.min(5.0, bidder.rating + 0.1);
      this.bidders.set(bidderId, bidder);
    }
  }

  // Public getters
  getAuction(auctionId: string): AuctionItem | undefined {
    return this.auctions.get(auctionId);
  }

  getAllAuctions(): AuctionItem[] {
    return Array.from(this.auctions.values());
  }

  getLiveAuctions(): AuctionItem[] {
    return Array.from(this.auctions.values()).filter(a => a.status === 'live');
  }

  getAuctionBids(auctionId: string): Bid[] {
    return this.bids.get(auctionId) || [];
  }

  getWinningBid(auctionId: string): Bid | undefined {
    const bids = this.bids.get(auctionId) || [];
    return bids.find(bid => bid.isWinning);
  }

  getBidderProfile(bidderId: string): BidderProfile | undefined {
    return this.bidders.get(bidderId);
  }

  // Watch/unwatch auctions
  watchAuction(auctionId: string, userId: string): boolean {
    const watchers = this.watchers.get(auctionId);
    if (watchers) {
      watchers.add(userId);
      const auction = this.auctions.get(auctionId);
      if (auction) {
        auction.watchers = watchers.size;
        this.auctions.set(auctionId, auction);
      }
      return true;
    }
    return false;
  }

  unwatchAuction(auctionId: string, userId: string): boolean {
    const watchers = this.watchers.get(auctionId);
    if (watchers) {
      watchers.delete(userId);
      const auction = this.auctions.get(auctionId);
      if (auction) {
        auction.watchers = watchers.size;
        this.auctions.set(auctionId, auction);
      }
      return true;
    }
    return false;
  }

  private initializeSampleData() {
    // Create sample auctions
    const sampleAuctions = [
      {
        title: "Vintage Rolex Submariner 1970",
        description: "Rare vintage Rolex Submariner from 1970 in excellent condition. This timepiece features the iconic black dial and bezel, automatic movement, and comes with original box and papers. A true collector's piece with documented provenance.",
        category: "watches",
        startingBid: 5000,
        currentBid: 7500,
        maxBidAmount: 50000,
        minBidIncrement: 100,
        condition: "good" as const,
        authenticity: "verified" as const,
        images: ["/api/placeholder/400/400"],
        endTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        shipping: { cost: 25, methods: ["insured"], locations: ["worldwide"] },
        metadata: { year: 1970, brand: "Rolex", model: "Submariner" },
        bidCount: 12,
        watchers: 45
      },
      {
        title: "Original Picasso Lithograph 'The Dove'",
        description: "Authentic Pablo Picasso lithograph 'The Dove' from 1960 with certificate of authenticity. This piece is in excellent condition and has been professionally framed with museum-quality materials.",
        category: "art",
        startingBid: 2000,
        currentBid: 3200,
        maxBidAmount: 25000,
        minBidIncrement: 50,
        condition: "like-new" as const,
        authenticity: "verified" as const,
        images: ["/api/placeholder/400/400"],
        endTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
        shipping: { cost: 50, methods: ["white-glove"], locations: ["domestic"] },
        metadata: { year: 1960, brand: "Picasso" },
        bidCount: 8,
        watchers: 32
      },
      {
        title: "1965 Ford Mustang Fastback",
        description: "Classic 1965 Ford Mustang Fastback in pristine condition. Recently restored with original V8 engine, manual transmission, and period-correct interior. All documentation included.",
        category: "vehicles",
        startingBid: 25000,
        currentBid: 28500,
        maxBidAmount: 75000,
        minBidIncrement: 500,
        condition: "good" as const,
        authenticity: "verified" as const,
        images: ["/api/placeholder/400/400"],
        endTime: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
        shipping: { cost: 500, methods: ["transport"], locations: ["domestic"] },
        metadata: { year: 1965, brand: "Ford", model: "Mustang Fastback" },
        bidCount: 15,
        watchers: 67
      }
    ];

    sampleAuctions.forEach(async (auctionData) => {
      const sellerId = `seller_${Math.random().toString(36).substr(2, 9)}`;
      const auctionId = await this.createAuction(auctionData, sellerId);
      
      // Add the current bid and other data
      const auction = this.auctions.get(auctionId);
      if (auction) {
        auction.currentBid = auctionData.currentBid;
        auction.bidCount = auctionData.bidCount;
        auction.watchers = auctionData.watchers;
        this.auctions.set(auctionId, auction);
      }
    });

    // Create sample bidders
    for (let i = 0; i < 10; i++) {
      const bidderId = `bidder_${i}`;
      const bidder: BidderProfile = {
        id: bidderId,
        alias: this.generateAnonymousAlias(bidderId),
        joinDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
        totalBids: Math.floor(Math.random() * 100),
        wonAuctions: Math.floor(Math.random() * 20),
        rating: 3.5 + Math.random() * 1.5,
        verificationLevel: Math.floor(Math.random() * 3) + 1,
        preferences: {
          categories: ["art", "watches", "jewelry"],
          maxBudget: 10000 + Math.random() * 40000,
          autoProxy: Math.random() > 0.5
        },
        zkCommitment: this.generateAuctionHash({ id: bidderId } as AuctionItem)
      };
      this.bidders.set(bidderId, bidder);
    }
  }
}

export const realTimeAuctionEngine = new RealTimeAuctionEngine();
