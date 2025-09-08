import React, { useState, useEffect } from 'react';
import { Search, Filter, Clock, Eye, Gavel, Star, Shield, TrendingUp } from 'lucide-react';
import { realTimeAuctionEngine, AuctionItem } from '../lib/midnight/realTimeAuctionEngine';
import BiddingInterface from './BiddingInterface';

export default function LiveAuctions() {
  const [auctions, setAuctions] = useState<AuctionItem[]>([]);
  const [filteredAuctions, setFilteredAuctions] = useState<AuctionItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('ending_soon');
  const [selectedAuction, setSelectedAuction] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'art', label: 'Art & Collectibles' },
    { value: 'watches', label: 'Luxury Watches' },
    { value: 'jewelry', label: 'Jewelry & Gems' },
    { value: 'vehicles', label: 'Classic Vehicles' },
    { value: 'antiques', label: 'Antiques' },
    { value: 'electronics', label: 'Electronics' },
    { value: 'fashion', label: 'Fashion & Accessories' },
    { value: 'books', label: 'Rare Books' },
    { value: 'coins', label: 'Coins & Currency' },
    { value: 'other', label: 'Other' }
  ];

  useEffect(() => {
    loadAuctions();
    const interval = setInterval(loadAuctions, 5000); // Refresh every 5 seconds

    // Listen for real-time updates
    const handleAuctionEvent = () => {
      loadAuctions();
    };

    realTimeAuctionEngine.on('auction_event', handleAuctionEvent);

    return () => {
      clearInterval(interval);
      realTimeAuctionEngine.off('auction_event', handleAuctionEvent);
    };
  }, []);

  useEffect(() => {
    filterAndSortAuctions();
  }, [auctions, searchTerm, selectedCategory, sortBy]);

  const loadAuctions = () => {
    try {
      const allAuctions = realTimeAuctionEngine.getAllAuctions();
      setAuctions(allAuctions);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load auctions:', error);
      setLoading(false);
    }
  };

  const filterAndSortAuctions = () => {
    let filtered = auctions.filter(auction => {
      const matchesSearch = auction.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           auction.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || auction.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    // Sort auctions
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'ending_soon':
          return new Date(a.endTime).getTime() - new Date(b.endTime).getTime();
        case 'price_low':
          return a.currentBid - b.currentBid;
        case 'price_high':
          return b.currentBid - a.currentBid;
        case 'most_bids':
          return b.bidCount - a.bidCount;
        case 'newest':
          return new Date(b.startTime).getTime() - new Date(a.startTime).getTime();
        default:
          return 0;
      }
    });

    setFilteredAuctions(filtered);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatTimeRemaining = (endTime: string) => {
    const now = new Date().getTime();
    const end = new Date(endTime).getTime();
    const difference = end - now;

    if (difference <= 0) return 'Ended';

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'text-green-600 bg-green-100';
      case 'upcoming': return 'text-blue-600 bg-blue-100';
      case 'ended': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const handleBidClick = (auctionId: string) => {
    setSelectedAuction(auctionId);
  };

  const handleWatchAuction = (auctionId: string) => {
    const userId = localStorage.getItem('userId') || 'anonymous_user';
    realTimeAuctionEngine.watchAuction(auctionId, userId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading auctions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Live Auctions</h1>
              <p className="text-gray-600 mt-2">Discover and bid on premium items with complete privacy</p>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Shield className="w-4 h-4" />
              <span>Zero-Knowledge Protected</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Auctions</p>
                  <p className="text-2xl font-bold text-gray-900">{auctions.length}</p>
                </div>
                <Gavel className="w-8 h-8 text-purple-600" />
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Live Now</p>
                  <p className="text-2xl font-bold text-green-600">
                    {auctions.filter(a => a.status === 'live').length}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Bids</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {auctions.reduce((sum, a) => sum + a.bidCount, 0)}
                  </p>
                </div>
                <Star className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Watchers</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {auctions.reduce((sum, a) => sum + a.watchers, 0)}
                  </p>
                </div>
                <Eye className="w-8 h-8 text-orange-600" />
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search auctions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none"
                >
                  {categories.map(category => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="ending_soon">Ending Soon</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="most_bids">Most Bids</option>
                <option value="newest">Newest First</option>
              </select>

              <div className="text-sm text-gray-600 flex items-center">
                {filteredAuctions.length} of {auctions.length} auctions
              </div>
            </div>
          </div>
        </div>

        {/* Auction Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAuctions.map((auction) => (
            <div key={auction.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
              {/* Image */}
              <div className="aspect-square bg-gray-100 relative overflow-hidden">
                <img
                  src={auction.images[0] || '/placeholder-image.jpg'}
                  alt={auction.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(auction.status)}`}>
                    {auction.status.toUpperCase()}
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConditionColor(auction.condition)}`}>
                    {auction.condition.toUpperCase()}
                  </span>
                </div>
                {auction.authenticity === 'verified' && (
                  <div className="absolute bottom-3 right-3">
                    <div className="bg-green-600 text-white rounded-full p-1">
                      <Shield className="w-3 h-3" />
                    </div>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{auction.title}</h3>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Current Bid</span>
                    <span className="font-bold text-lg text-gray-900">{formatCurrency(auction.currentBid)}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Bids</span>
                    <span className="text-gray-900">{auction.bidCount}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Watching</span>
                    <span className="text-gray-900">{auction.watchers}</span>
                  </div>
                </div>

                {/* Time Remaining */}
                <div className="flex items-center justify-center mb-4 p-2 bg-gray-50 rounded-lg">
                  <Clock className="w-4 h-4 text-gray-600 mr-2" />
                  <span className="text-sm font-medium text-gray-900">
                    {formatTimeRemaining(auction.endTime)}
                  </span>
                </div>

                {/* Seller Info */}
                <div className="flex items-center justify-between mb-4 text-sm">
                  <span className="text-gray-600">Seller</span>
                  <span className="text-gray-900">{auction.sellerAlias}</span>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleBidClick(auction.id)}
                    disabled={auction.status !== 'live'}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                      auction.status === 'live'
                        ? 'bg-purple-600 text-white hover:bg-purple-700'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {auction.status === 'live' ? 'Bid Now' : 'Ended'}
                  </button>
                  
                  <button
                    onClick={() => handleWatchAuction(auction.id)}
                    className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Eye className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredAuctions.length === 0 && (
          <div className="text-center py-12">
            <Gavel className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No auctions found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>

      {/* Bidding Interface Modal */}
      {selectedAuction && (
        <BiddingInterface
          auctionId={selectedAuction}
          onClose={() => setSelectedAuction(null)}
        />
      )}
    </div>
  );
}
