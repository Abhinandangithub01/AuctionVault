import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  Shield,
  Lock,
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock,
  Gavel,
  TrendingUp,
  Download,
  Info,
  RefreshCw,
  Fingerprint,
  DollarSign,
  Activity
} from 'lucide-react'
import { zkAuth } from '../lib/midnight/zkAuthentication'

interface AuctionAnalytics {
  biddingActivity: {
    totalBids: number
    auctionsParticipated: number
    winRate: number
    averageBidAmount: number
    lastActivity: string
  }
  privacyMetrics: {
    zkProofsGenerated: number
    anonymousBids: number
    identityProtected: boolean
    encryptionLevel: 'standard' | 'enhanced' | 'maximum'
  }
  financialSummary: {
    totalSpent: number
    itemsWon: number
    averageWinAmount: number
    escrowTransactions: number
  }
  watchlistActivity: {
    itemsWatched: number
    priceAlerts: number
    categoryPreferences: string[]
    notificationsEnabled: boolean
  }
  securityStatus: {
    accountVerified: boolean
    paymentMethodsSecured: number
    lastSecurityAudit: string
    riskLevel: 'low' | 'medium' | 'high'
  }
}

const AuctionAnalyticsDashboard = () => {
  const navigate = useNavigate()
  const [analytics, setAnalytics] = useState<AuctionAnalytics>({
    biddingActivity: {
      totalBids: 247,
      auctionsParticipated: 89,
      winRate: 23.5,
      averageBidAmount: 1250,
      lastActivity: '2024-01-15'
    },
    privacyMetrics: {
      zkProofsGenerated: 1847,
      anonymousBids: 247,
      identityProtected: true,
      encryptionLevel: 'enhanced'
    },
    financialSummary: {
      totalSpent: 45780,
      itemsWon: 21,
      averageWinAmount: 2180,
      escrowTransactions: 156
    },
    watchlistActivity: {
      itemsWatched: 34,
      priceAlerts: 12,
      categoryPreferences: ['Art', 'Jewelry', 'Collectibles'],
      notificationsEnabled: true
    },
    securityStatus: {
      accountVerified: true,
      paymentMethodsSecured: 3,
      lastSecurityAudit: '2024-01-10',
      riskLevel: 'low'
    }
  })

  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadAnalyticsData()
  }, [])

  const loadAnalyticsData = async () => {
    try {
      const savedAnalytics = localStorage.getItem('auctionAnalytics')
      if (savedAnalytics) {
        const parsed = JSON.parse(savedAnalytics)
        setAnalytics(prev => ({ ...prev, ...parsed }))
      }
    } catch (error) {
      console.error('Error loading analytics data:', error)
    }
  }

  const refreshAnalytics = async () => {
    setLoading(true)
    try {
      // Simulate analytics refresh
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const updatedAnalytics = {
        ...analytics,
        biddingActivity: {
          ...analytics.biddingActivity,
          lastActivity: new Date().toISOString().split('T')[0]
        },
        securityStatus: {
          ...analytics.securityStatus,
          lastSecurityAudit: new Date().toISOString().split('T')[0]
        }
      }
      
      setAnalytics(updatedAnalytics)
      localStorage.setItem('auctionAnalytics', JSON.stringify(updatedAnalytics))
    } catch (error) {
      console.error('Error refreshing analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const exportAnalyticsReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      analytics,
      summary: {
        overallActivity: 'Active',
        privacyLevel: 'High',
        recommendations: ['Consider increasing bid limits', 'Enable more price alerts']
      }
    }
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `auction-analytics-report-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const getStatusColor = (status: string | boolean | number) => {
    if (typeof status === 'boolean') {
      return status ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'
    }
    
    switch (status) {
      case 'enhanced':
      case 'maximum':
      case 'low':
        return 'text-green-600 bg-green-100'
      case 'standard':
      case 'medium':
        return 'text-amber-600 bg-amber-100'
      case 'high':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: Activity },
    { id: 'bidding', name: 'Bidding Activity', icon: Gavel },
    { id: 'privacy', name: 'Privacy & Security', icon: Shield },
    { id: 'financial', name: 'Financial Summary', icon: DollarSign },
    { id: 'watchlist', name: 'Watchlist & Alerts', icon: Eye }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Auction Analytics Dashboard</h1>
            <p className="text-gray-600">Monitor your bidding activity and privacy protection status</p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={refreshAnalytics}
              disabled={loading}
              className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-2" />
              )}
              Refresh
            </button>
            
            <button
              onClick={exportAnalyticsReport}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </button>
          </div>
        </div>

        {/* Analytics Status Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <Gavel className="w-8 h-8 text-purple-600" />
              <span className="px-2 py-1 rounded-full text-xs font-medium text-purple-600 bg-purple-100">
                active
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Total Bids</h3>
            <p className="text-2xl font-bold text-purple-600">{analytics.biddingActivity.totalBids}</p>
            <p className="text-sm text-gray-600">Last activity: {analytics.biddingActivity.lastActivity}</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <Shield className="w-8 h-8 text-green-600" />
              <span className="px-2 py-1 rounded-full text-xs font-medium text-green-600 bg-green-100">
                ZK Protected
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Privacy Proofs</h3>
            <p className="text-2xl font-bold text-green-600">{analytics.privacyMetrics.zkProofsGenerated}</p>
            <p className="text-sm text-gray-600">{analytics.privacyMetrics.anonymousBids} anonymous bids</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <TrendingUp className="w-8 h-8 text-blue-600" />
              <span className="px-2 py-1 rounded-full text-xs font-medium text-blue-600 bg-blue-100">
                {analytics.biddingActivity.winRate}%
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Win Rate</h3>
            <p className="text-2xl font-bold text-blue-600">{analytics.financialSummary.itemsWon}</p>
            <p className="text-sm text-gray-600">items won</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <DollarSign className="w-8 h-8 text-amber-600" />
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(analytics.securityStatus.riskLevel)}`}>
                {analytics.securityStatus.riskLevel} risk
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Total Spent</h3>
            <p className="text-2xl font-bold text-amber-600">${analytics.financialSummary.totalSpent.toLocaleString()}</p>
            <p className="text-sm text-gray-600">{analytics.financialSummary.escrowTransactions} transactions</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-4 h-4 mr-2" />
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && <OverviewTab analytics={analytics} />}
            {activeTab === 'bidding' && <BiddingTab analytics={analytics} />}
            {activeTab === 'privacy' && <PrivacyTab analytics={analytics} />}
            {activeTab === 'financial' && <FinancialTab analytics={analytics} />}
            {activeTab === 'watchlist' && <WatchlistTab analytics={analytics} />}
          </div>
        </div>
      </div>
    </div>
  )
}

const OverviewTab: React.FC<{ analytics: AuctionAnalytics }> = ({ analytics }) => (
  <div className="space-y-6">
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Summary</h3>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
            <div className="flex items-center">
              <Activity className="w-5 h-5 text-purple-600 mr-3" />
              <span className="font-medium text-gray-900">Bidding Status</span>
            </div>
            <span className="text-purple-600 font-semibold">Active</span>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
            <div className="flex items-center">
              <Shield className="w-5 h-5 text-green-600 mr-3" />
              <span className="font-medium text-gray-900">Privacy Level</span>
            </div>
            <span className="text-green-600 font-semibold">Maximum</span>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center">
              <TrendingUp className="w-5 h-5 text-blue-600 mr-3" />
              <span className="font-medium text-gray-900">Performance</span>
            </div>
            <span className="text-blue-600 font-semibold">Above Average</span>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-amber-50 rounded-lg">
            <div className="flex items-center">
              <Lock className="w-5 h-5 text-amber-600 mr-3" />
              <span className="font-medium text-gray-900">Security Score</span>
            </div>
            <span className="text-amber-600 font-semibold">95/100</span>
          </div>
        </div>
      </div>
    </div>
  </div>
)

const BiddingTab: React.FC<{ analytics: AuctionAnalytics }> = ({ analytics }) => (
  <div className="space-y-6">
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Bidding Performance</h3>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-purple-600">{analytics.biddingActivity.totalBids}</div>
          <div className="text-sm text-gray-600">Total Bids Placed</div>
        </div>
        
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{analytics.biddingActivity.auctionsParticipated}</div>
          <div className="text-sm text-gray-600">Auctions Participated</div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{analytics.biddingActivity.winRate}%</div>
          <div className="text-sm text-gray-600">Win Rate</div>
        </div>
      </div>
    </div>
  </div>
)

const PrivacyTab: React.FC<{ analytics: AuctionAnalytics }> = ({ analytics }) => (
  <div className="space-y-6">
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Privacy & Security Status</h3>
      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
          <div>
            <div className="font-medium text-gray-900">Identity Protection</div>
            <div className="text-sm text-gray-600">Zero-knowledge proof verification active</div>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(analytics.privacyMetrics.identityProtected)}`}>
            {analytics.privacyMetrics.identityProtected ? 'Protected' : 'Exposed'}
          </span>
        </div>
        
        <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
          <div>
            <div className="font-medium text-gray-900">Encryption Level</div>
            <div className="text-sm text-gray-600">{analytics.privacyMetrics.zkProofsGenerated} ZK proofs generated</div>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(analytics.privacyMetrics.encryptionLevel)}`}>
            {analytics.privacyMetrics.encryptionLevel}
          </span>
        </div>
      </div>
    </div>
  </div>
)

const FinancialTab: React.FC<{ analytics: AuctionAnalytics }> = ({ analytics }) => (
  <div className="space-y-6">
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Overview</h3>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="font-medium text-gray-900 mb-2">Total Spent</div>
            <div className="text-2xl font-bold text-green-600">${analytics.financialSummary.totalSpent.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Across all auctions</div>
          </div>
          
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="font-medium text-gray-900 mb-2">Items Won</div>
            <div className="text-2xl font-bold text-blue-600">{analytics.financialSummary.itemsWon}</div>
            <div className="text-sm text-gray-600">Successful purchases</div>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="font-medium text-gray-900 mb-2">Average Win Amount</div>
            <div className="text-2xl font-bold text-purple-600">${analytics.financialSummary.averageWinAmount.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Per successful bid</div>
          </div>
          
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="font-medium text-gray-900 mb-2">Escrow Transactions</div>
            <div className="text-2xl font-bold text-amber-600">{analytics.financialSummary.escrowTransactions}</div>
            <div className="text-sm text-gray-600">Secure payments processed</div>
          </div>
        </div>
      </div>
    </div>
  </div>
)

const WatchlistTab: React.FC<{ analytics: AuctionAnalytics }> = ({ analytics }) => (
  <div className="space-y-6">
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Watchlist & Preferences</h3>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="font-medium text-gray-900 mb-2">Items Watched</div>
            <div className="text-2xl font-bold text-blue-600">{analytics.watchlistActivity.itemsWatched}</div>
            <div className="text-sm text-gray-600">Currently tracking</div>
          </div>
          
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="font-medium text-gray-900 mb-2">Price Alerts</div>
            <div className="text-2xl font-bold text-green-600">{analytics.watchlistActivity.priceAlerts}</div>
            <div className="text-sm text-gray-600">Active notifications</div>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="font-medium text-gray-900 mb-2">Preferred Categories</div>
            <div className="space-y-2">
              {analytics.watchlistActivity.categoryPreferences.map((category, index) => (
                <div key={index} className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded inline-block mr-2">
                  {category}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
)

export default AuctionAnalyticsDashboard
