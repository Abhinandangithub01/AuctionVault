import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { 
  Gavel, 
  Eye, 
  Calendar, 
  Shield, 
  Bell, 
  Settings, 
  Plus, 
  Activity, 
  Clock, 
  Search,
  TrendingUp,
  DollarSign,
  Award,
  CheckCircle,
  User,
  BarChart3,
  Star,
  CreditCard,
  Package,
  Timer,
  AlertCircle
} from 'lucide-react'
import { zkAuth } from '../lib/midnight/zkAuthentication'

interface AuctionItem {
  id: string
  title: string
  category: string
  status: 'active' | 'won' | 'outbid' | 'watching'
  currentBid: string
  myBid?: string
  timeRemaining: string
  imageUrl?: string
  seller: string
}

interface BidActivity {
  id: string
  auctionTitle: string
  action: 'bid_placed' | 'outbid' | 'won' | 'watched'
  amount?: string
  timestamp: string
  status: 'success' | 'pending' | 'failed'
}

interface AuctionStats {
  totalBids: number
  itemsWon: number
  itemsWatching: number
  totalSpent: string
  successRate: string
  avgBidAmount: string
}

const Dashboard = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'bids' | 'watchlist' | 'won'>('overview')
  const [stats, setStats] = useState<AuctionStats>({
    totalBids: 0,
    itemsWon: 0,
    itemsWatching: 0,
    totalSpent: '$0',
    successRate: '0%',
    avgBidAmount: '$0'
  })

  const [myAuctions, setMyAuctions] = useState<AuctionItem[]>([])
  const [recentActivity, setRecentActivity] = useState<BidActivity[]>([])

  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        const currentUser = await zkAuth.getCurrentUser()
        setUser(currentUser)
        
        // Mock auction data - in real app, fetch from auction engine
        const mockStats: AuctionStats = {
          totalBids: 23,
          itemsWon: 5,
          itemsWatching: 12,
          totalSpent: '$15,750',
          successRate: '21.7%',
          avgBidAmount: '$685'
        }
        setStats(mockStats)

        const mockAuctions: AuctionItem[] = [
          {
            id: '1',
            title: 'Vintage Rolex Submariner',
            category: 'Luxury Watches',
            status: 'active',
            currentBid: '$8,500',
            myBid: '$8,200',
            timeRemaining: '2h 15m',
            seller: 'Premium Timepieces',
            imageUrl: '/api/placeholder/150/150'
          },
          {
            id: '2',
            title: 'Original Picasso Sketch',
            category: 'Fine Art',
            status: 'outbid',
            currentBid: '$25,000',
            myBid: '$22,000',
            timeRemaining: '1d 5h',
            seller: 'Art Gallery NYC'
          },
          {
            id: '3',
            title: 'Rare Wine Collection',
            category: 'Wine & Spirits',
            status: 'watching',
            currentBid: '$3,200',
            timeRemaining: '3d 12h',
            seller: 'Vintage Cellars'
          },
          {
            id: '4',
            title: 'Antique Persian Rug',
            category: 'Antiques',
            status: 'won',
            currentBid: '$4,500',
            myBid: '$4,500',
            timeRemaining: 'Ended',
            seller: 'Heritage Auctions'
          }
        ]
        setMyAuctions(mockAuctions)

        const mockActivity: BidActivity[] = [
          {
            id: '1',
            auctionTitle: 'Vintage Rolex Submariner',
            action: 'bid_placed',
            amount: '$8,200',
            timestamp: '2 hours ago',
            status: 'success'
          },
          {
            id: '2',
            auctionTitle: 'Original Picasso Sketch',
            action: 'outbid',
            amount: '$22,000',
            timestamp: '4 hours ago',
            status: 'failed'
          },
          {
            id: '3',
            auctionTitle: 'Antique Persian Rug',
            action: 'won',
            amount: '$4,500',
            timestamp: '1 day ago',
            status: 'success'
          },
          {
            id: '4',
            auctionTitle: 'Rare Wine Collection',
            action: 'watched',
            timestamp: '2 days ago',
            status: 'success'
          }
        ]
        setRecentActivity(mockActivity)

      } catch (error) {
        console.error('Failed to initialize dashboard:', error)
      }
    }

    initializeDashboard()
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-blue-600 bg-blue-100'
      case 'won': return 'text-green-600 bg-green-100'
      case 'outbid': return 'text-red-600 bg-red-100'
      case 'watching': return 'text-yellow-600 bg-yellow-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'bid_placed': return <Gavel className="w-4 h-4" />
      case 'outbid': return <TrendingUp className="w-4 h-4" />
      case 'won': return <Award className="w-4 h-4" />
      case 'watched': return <Eye className="w-4 h-4" />
      default: return <Activity className="w-4 h-4" />
    }
  }

  const filteredAuctions = myAuctions.filter(auction => {
    switch (activeTab) {
      case 'bids': return auction.myBid
      case 'watchlist': return auction.status === 'watching'
      case 'won': return auction.status === 'won'
      default: return true
    }
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Auction Dashboard</h1>
              <p className="text-gray-600 mt-1">Track your bids, watchlist, and auction activity</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                <Shield className="w-3 h-3" />
                <span>ZK Protected</span>
              </div>
              <button
                onClick={() => navigate('/auctions')}
                className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Browse Auctions</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Bids</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalBids}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Gavel className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Items Won</p>
                <p className="text-2xl font-bold text-gray-900">{stats.itemsWon}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Watching</p>
                <p className="text-2xl font-bold text-gray-900">{stats.itemsWatching}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Eye className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalSpent}</p>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  {[
                    { key: 'overview', label: 'Overview', icon: BarChart3 },
                    { key: 'bids', label: 'My Bids', icon: Gavel },
                    { key: 'watchlist', label: 'Watchlist', icon: Eye },
                    { key: 'won', label: 'Won Items', icon: Award }
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key as any)}
                      className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                        activeTab === tab.key
                          ? 'border-purple-500 text-purple-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-6">
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="p-4 bg-purple-50 rounded-lg">
                        <h3 className="font-semibold text-gray-900 mb-2">Success Rate</h3>
                        <p className="text-2xl font-bold text-purple-600">{stats.successRate}</p>
                        <p className="text-sm text-gray-600">of auctions won</p>
                      </div>
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <h3 className="font-semibold text-gray-900 mb-2">Avg Bid Amount</h3>
                        <p className="text-2xl font-bold text-blue-600">{stats.avgBidAmount}</p>
                        <p className="text-sm text-gray-600">per auction</p>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab !== 'overview' && (
                  <div className="space-y-4">
                    {filteredAuctions.length === 0 ? (
                      <div className="text-center py-8">
                        <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">No items in this category</p>
                      </div>
                    ) : (
                      filteredAuctions.map((auction) => (
                        <div key={auction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                              <Package className="w-6 h-6 text-gray-600" />
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-900">{auction.title}</h3>
                              <p className="text-sm text-gray-600">{auction.category} • {auction.seller}</p>
                              {auction.myBid && (
                                <p className="text-sm text-purple-600">My bid: {auction.myBid}</p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(auction.status)}`}>
                              {auction.status}
                            </div>
                            <p className="text-sm text-gray-900 mt-1">Current: {auction.currentBid}</p>
                            <p className="text-xs text-gray-500">{auction.timeRemaining}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        activity.status === 'success' ? 'bg-green-100 text-green-600' : 
                        activity.status === 'failed' ? 'bg-red-100 text-red-600' : 
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {getActionIcon(activity.action)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 truncate">{activity.auctionTitle}</p>
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-gray-500 capitalize">{activity.action.replace('_', ' ')}</p>
                          {activity.amount && (
                            <p className="text-xs font-medium text-gray-900">{activity.amount}</p>
                          )}
                        </div>
                        <p className="text-xs text-gray-400">{activity.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
              </div>
              <div className="p-6 space-y-3">
                <button
                  onClick={() => navigate('/auctions')}
                  className="w-full flex items-center space-x-3 p-3 text-left rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Search className="w-5 h-5 text-gray-600" />
                  <span className="text-sm text-gray-900">Browse Auctions</span>
                </button>
                <button
                  onClick={() => navigate('/create-auction')}
                  className="w-full flex items-center space-x-3 p-3 text-left rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Plus className="w-5 h-5 text-gray-600" />
                  <span className="text-sm text-gray-900">Sell an Item</span>
                </button>
                <button
                  onClick={() => navigate('/analytics')}
                  className="w-full flex items-center space-x-3 p-3 text-left rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <BarChart3 className="w-5 h-5 text-gray-600" />
                  <span className="text-sm text-gray-900">View Analytics</span>
                </button>
                <button
                  onClick={() => navigate('/settings')}
                  className="w-full flex items-center space-x-3 p-3 text-left rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Settings className="w-5 h-5 text-gray-600" />
                  <span className="text-sm text-gray-900">Account Settings</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
