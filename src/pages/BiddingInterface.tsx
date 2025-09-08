import React, { useState, useEffect, useRef } from 'react';
import { Gavel, Clock, Eye, EyeOff, TrendingUp, Shield, AlertCircle, CheckCircle, DollarSign } from 'lucide-react';
import { realTimeAuctionEngine, AuctionItem, Bid } from '../lib/midnight/realTimeAuctionEngine';
import { zkProofSystem, BidProofInputs } from '../lib/midnight/zkProofSystem';

interface BiddingInterfaceProps {
  auctionId: string;
  onClose: () => void;
}

export default function BiddingInterface({ auctionId, onClose }: BiddingInterfaceProps) {
  const [auction, setAuction] = useState<AuctionItem | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [bidAmount, setBidAmount] = useState<string>('');
  const [maxBid, setMaxBid] = useState<string>('');
  const [isProxyBid, setIsProxyBid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isWatching, setIsWatching] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<string>('');
  const [bidHistory, setBidHistory] = useState<Bid[]>([]);
  const [showBidHistory, setShowBidHistory] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const intervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    loadAuctionData();
    const interval = setInterval(loadAuctionData, 1000);
    intervalRef.current = interval;

    // Listen for real-time updates
    const handleAuctionEvent = (event: any) => {
      if (event.auctionId === auctionId) {
        loadAuctionData();
      }
    };

    realTimeAuctionEngine.on('auction_event', handleAuctionEvent);

    return () => {
      clearInterval(interval);
      realTimeAuctionEngine.off('auction_event', handleAuctionEvent);
    };
  }, [auctionId]);

  const loadAuctionData = () => {
    const auctionData = realTimeAuctionEngine.getAuction(auctionId);
    const auctionBids = realTimeAuctionEngine.getAuctionBids(auctionId);
    
    if (auctionData) {
      setAuction(auctionData);
      setBids(auctionBids);
      setBidHistory(auctionBids.slice().reverse());
      updateTimeRemaining(auctionData.endTime);
      
      // Set suggested bid amount
      if (!bidAmount) {
        const suggestedBid = auctionData.currentBid + auctionData.minBidIncrement;
        setBidAmount(suggestedBid.toString());
      }
    }
  };

  const updateTimeRemaining = (endTime: string) => {
    const now = new Date().getTime();
    const end = new Date(endTime).getTime();
    const difference = end - now;

    if (difference > 0) {
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      if (days > 0) {
        setTimeRemaining(`${days}d ${hours}h ${minutes}m`);
      } else if (hours > 0) {
        setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
      } else if (minutes > 0) {
        setTimeRemaining(`${minutes}m ${seconds}s`);
      } else {
        setTimeRemaining(`${seconds}s`);
      }
    } else {
      setTimeRemaining('Auction Ended');
    }
  };

  const handleBidSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!auction) return;

    const amount = parseFloat(bidAmount);
    const maxAmount = isProxyBid ? parseFloat(maxBid) : undefined;

    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid bid amount');
      return;
    }

    if (amount <= auction.currentBid) {
      setError('Bid must be higher than current bid');
      return;
    }

    if (amount < auction.currentBid + auction.minBidIncrement) {
      setError(`Minimum bid increment is $${auction.minBidIncrement}`);
      return;
    }

    if (isProxyBid && (isNaN(maxAmount!) || maxAmount! <= amount)) {
      setError('Maximum bid must be higher than current bid');
      return;
    }

    setIsSubmitting(true);

    try {
      const userId = localStorage.getItem('userId') || 'anonymous_bidder';
      
      const result = await realTimeAuctionEngine.placeBid(
        auctionId,
        userId,
        amount,
        isProxyBid,
        maxAmount
      );

      if (result.success) {
        setSuccess(`Bid placed successfully! ${result.bid?.bidderAlias}`);
        setBidAmount('');
        setMaxBid('');
        
        // Update suggested next bid
        const newSuggestedBid = amount + auction.minBidIncrement;
        setBidAmount(newSuggestedBid.toString());
      } else {
        setError(result.message);
      }
    } catch (error) {
      setError(`Failed to place bid: ${error}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWatchToggle = () => {
    const userId = localStorage.getItem('userId') || 'anonymous_user';
    
    if (isWatching) {
      realTimeAuctionEngine.unwatchAuction(auctionId, userId);
      setIsWatching(false);
    } else {
      realTimeAuctionEngine.watchAuction(auctionId, userId);
      setIsWatching(true);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'new': return 'text-green-600 bg-green-100';
      case 'like-new': return 'text-blue-600 bg-blue-100';
      case 'good': return 'text-yellow-600 bg-yellow-100';
      case 'fair': return 'text-orange-600 bg-orange-100';
      case 'poor': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getAuthenticityColor = (authenticity: string) => {
    switch (authenticity) {
      case 'verified': return 'text-green-600 bg-green-100';
      case 'unverified': return 'text-yellow-600 bg-yellow-100';
      case 'disputed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (!auction) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
          <p className="text-center mt-4">Loading auction...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Gavel className="w-6 h-6 text-purple-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">{auction.title}</h2>
              <p className="text-sm text-gray-600">Auction ID: {auction.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Auction Details */}
          <div className="space-y-6">
            {/* Main Image */}
            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={auction.images[0] || '/placeholder-image.jpg'}
                alt={auction.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Auction Info */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Status</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  auction.status === 'live' ? 'bg-green-100 text-green-800' :
                  auction.status === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {auction.status.toUpperCase()}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Condition</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConditionColor(auction.condition)}`}>
                  {auction.condition.toUpperCase()}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Authenticity</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAuthenticityColor(auction.authenticity)}`}>
                  {auction.authenticity.toUpperCase()}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Seller</span>
                <span className="text-sm text-gray-900">{auction.sellerAlias}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Watchers</span>
                <span className="text-sm text-gray-900">{auction.watchers}</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-700 text-sm leading-relaxed">{auction.description}</p>
            </div>

            {/* Shipping Info */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Shipping</h3>
              <div className="space-y-2 text-sm text-gray-700">
                <p>Cost: {formatCurrency(auction.shipping.cost)}</p>
                <p>Methods: {auction.shipping.methods.join(', ')}</p>
                <p>Locations: {auction.shipping.locations.join(', ')}</p>
              </div>
            </div>
          </div>

          {/* Right Column - Bidding */}
          <div className="space-y-6">
            {/* Current Bid & Time */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6">
              <div className="text-center space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Current Bid</p>
                  <p className="text-3xl font-bold text-gray-900">{formatCurrency(auction.currentBid)}</p>
                </div>
                
                <div className="flex items-center justify-center space-x-2 text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-medium">{timeRemaining}</span>
                </div>

                <div className="flex items-center justify-center space-x-4 text-sm text-gray-600">
                  <span>{auction.bidCount} bids</span>
                  <span>•</span>
                  <span>{auction.watchers} watching</span>
                </div>
              </div>
            </div>

            {/* Bidding Form */}
            {auction.status === 'live' && (
              <form onSubmit={handleBidSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Bid Amount
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      min={auction.currentBid + auction.minBidIncrement}
                      step="1"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder={`Min: ${formatCurrency(auction.currentBid + auction.minBidIncrement)}`}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Minimum increment: {formatCurrency(auction.minBidIncrement)}
                  </p>
                </div>

                {/* Proxy Bidding */}
                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={isProxyBid}
                      onChange={(e) => setIsProxyBid(e.target.checked)}
                      className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Enable Proxy Bidding</span>
                  </label>
                  <p className="text-xs text-gray-500 mt-1">
                    Automatically bid up to your maximum amount
                  </p>
                </div>

                {isProxyBid && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Maximum Bid Amount
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="number"
                        value={maxBid}
                        onChange={(e) => setMaxBid(e.target.value)}
                        min={parseFloat(bidAmount) || 0}
                        step="1"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="Enter maximum bid"
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="flex items-center space-x-2 text-red-600 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div className="flex items-center space-x-2 text-green-600 text-sm">
                    <CheckCircle className="w-4 h-4" />
                    <span>{success}</span>
                  </div>
                )}

                <div className="flex space-x-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
                      isSubmitting
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-purple-600 hover:bg-purple-700 text-white'
                    }`}
                  >
                    {isSubmitting ? 'Placing Bid...' : 'Place Bid'}
                  </button>
                  
                  <button
                    type="button"
                    onClick={handleWatchToggle}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      isWatching
                        ? 'border-purple-600 text-purple-600 bg-purple-50'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {isWatching ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-center justify-center text-xs text-gray-500 space-x-1">
                  <Shield className="w-3 h-3" />
                  <span>Protected by zero-knowledge privacy</span>
                </div>
              </form>
            )}

            {/* Bid History */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Bid History</h3>
                <button
                  onClick={() => setShowBidHistory(!showBidHistory)}
                  className="text-sm text-purple-600 hover:text-purple-700"
                >
                  {showBidHistory ? 'Hide' : 'Show'} History
                </button>
              </div>

              {showBidHistory && (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {bidHistory.length > 0 ? (
                    bidHistory.map((bid) => (
                      <div
                        key={bid.id}
                        className={`flex items-center justify-between p-3 rounded-lg border ${
                          bid.isWinning ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        <div>
                          <p className="font-medium text-gray-900">{formatCurrency(bid.amount)}</p>
                          <p className="text-xs text-gray-600">{bid.bidderAlias}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-600">{formatTime(bid.timestamp)}</p>
                          {bid.isWinning && (
                            <span className="text-xs text-green-600 font-medium">Leading</span>
                          )}
                          {bid.isProxy && (
                            <span className="text-xs text-blue-600">Proxy</span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-gray-500 py-4">No bids yet</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
