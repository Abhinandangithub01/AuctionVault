import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  User,
  Shield,
  Gavel,
  Award,
  MapPin,
  Edit3,
  Save,
  X,
  CheckCircle,
  AlertTriangle,
  Building,
  Star,
  TrendingUp,
  Clock,
  DollarSign,
  Package,
  Fingerprint
} from 'lucide-react'
import { zkAuth } from '../lib/midnight/zkAuthentication'

interface AuctionProfile {
  anonymousName: string
  userType: 'bidder' | 'seller' | 'both'
  verificationId: string
  joinDate: string
  specialties: string[]
  yearsActive: number
  location: string
  preferredCategories: string[]
  totalBids: number
  auctionsWon: number
  itemsSold: number
  totalRevenue: number
  userRating: number
  responseTime: string
  languages: string[]
  identityVerified: boolean
  paymentVerified: boolean
  businessVerified: boolean
}

const AuctionProfilePage = () => {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<AuctionProfile>({
    anonymousName: 'AuctionMaster_7842',
    userType: 'both',
    verificationId: 'ZK-***-***-9876',
    joinDate: '2023-03-15',
    specialties: ['Fine Art', 'Vintage Collectibles', 'Jewelry'],
    yearsActive: 2,
    location: 'California, USA',
    preferredCategories: ['Art', 'Jewelry', 'Collectibles', 'Antiques'],
    totalBids: 247,
    auctionsWon: 58,
    itemsSold: 34,
    totalRevenue: 125780,
    userRating: 4.8,
    responseTime: 'Within 2 hours',
    languages: ['English', 'Spanish'],
    identityVerified: true,
    paymentVerified: true,
    businessVerified: true
  })
  
  const [isEditing, setIsEditing] = useState(false)
  const [editedProfile, setEditedProfile] = useState(profile)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const identity = zkAuth.getCurrentIdentity()
      if (identity) {
        setProfile(prev => ({
          ...prev,
          anonymousName: identity.username
        }))
      }

      const savedProfile = localStorage.getItem('auctionProfile')
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile)
        setProfile(prev => ({ ...prev, ...parsed }))
        setEditedProfile(prev => ({ ...prev, ...parsed }))
      }
    } catch (error) {
      console.error('Error loading profile:', error)
    }
  }

  const saveProfile = async () => {
    setLoading(true)
    try {
      localStorage.setItem('auctionProfile', JSON.stringify(editedProfile))
      setProfile(editedProfile)
      setIsEditing(false)
    } catch (error) {
      console.error('Error saving profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const cancelEdit = () => {
    setEditedProfile(profile)
    setIsEditing(false)
  }

  const winRate = profile.totalBids > 0 ? (profile.auctionsWon / profile.totalBids * 100).toFixed(1) : 0
  const averageWinAmount = profile.auctionsWon > 0 ? (profile.totalRevenue / profile.auctionsWon).toFixed(0) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Auction Profile</h1>
            <p className="text-gray-600">Your anonymous auction credentials and activity summary</p>
          </div>
          
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              <Edit3 className="w-4 h-4 mr-2" />
              Edit Profile
            </button>
          ) : (
            <div className="flex space-x-2">
              <button
                onClick={saveProfile}
                disabled={loading}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Save
              </button>
              <button
                onClick={cancelEdit}
                className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </button>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Profile */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Identity & Verification</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Anonymous Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.anonymousName}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, anonymousName: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                  ) : (
                    <p className="text-gray-900 font-medium">{profile.anonymousName}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Verification ID (ZK Protected)</label>
                  <p className="text-gray-900 font-mono">{profile.verificationId}</p>
                  <p className="text-xs text-gray-500">Zero-knowledge verified identity</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">User Type</label>
                  {isEditing ? (
                    <select
                      value={editedProfile.userType}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, userType: e.target.value as 'bidder' | 'seller' | 'both' }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="bidder">Bidder Only</option>
                      <option value="seller">Seller Only</option>
                      <option value="both">Bidder & Seller</option>
                    </select>
                  ) : (
                    <p className="text-gray-900 capitalize">{profile.userType}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Member Since</label>
                  <p className="text-gray-900">{new Date(profile.joinDate).toLocaleDateString()}</p>
                </div>
              </div>
            </div>

            {/* Specialties & Categories */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Specialties & Interests</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Primary Specialties</label>
                  <div className="flex flex-wrap gap-2">
                    {profile.specialties.map((specialty, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium"
                      >
                        {specialty}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Categories</label>
                  <div className="flex flex-wrap gap-2">
                    {profile.preferredCategories.map((category, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                      >
                        {category}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Years Active</label>
                    <p className="text-2xl font-bold text-purple-600">{profile.yearsActive}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <p className="text-gray-900">{profile.location}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Auction Statistics */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Auction Performance</h2>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">{profile.totalBids}</div>
                  <div className="text-sm text-gray-600">Total Bids</div>
                </div>
                
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">{profile.auctionsWon}</div>
                  <div className="text-sm text-gray-600">Auctions Won</div>
                </div>
                
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{profile.itemsSold}</div>
                  <div className="text-sm text-gray-600">Items Sold</div>
                </div>
                
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-600">{winRate}%</div>
                  <div className="text-sm text-gray-600">Win Rate</div>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">${profile.totalRevenue.toLocaleString()}</div>
                    <div className="text-sm text-gray-600">Total Revenue</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">${averageWinAmount}</div>
                    <div className="text-sm text-gray-600">Avg. Win Amount</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Verification Status */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Verification Status</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Identity Verified</span>
                  {profile.identityVerified ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                  )}
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Payment Verified</span>
                  {profile.paymentVerified ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                  )}
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Business Verified</span>
                  {profile.businessVerified ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <X className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </div>
              
              <button
                onClick={() => navigate('/auth')}
                className="w-full mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm"
              >
                Complete Verification
              </button>
            </div>

            {/* User Rating */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">User Rating</h3>
              <div className="text-center">
                <div className="text-4xl font-bold text-amber-500">{profile.userRating}</div>
                <div className="flex justify-center mt-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-5 h-5 ${
                        star <= Math.floor(profile.userRating)
                          ? 'text-amber-400 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <div className="text-sm text-gray-600 mt-1">Community Rating</div>
              </div>
            </div>

            {/* Activity Info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Info</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <Clock className="w-5 h-5 text-purple-500 mr-2" />
                  <span className="text-sm text-gray-600">Response Time: {profile.responseTime}</span>
                </div>
                
                <div className="flex items-center">
                  <MapPin className="w-5 h-5 text-purple-500 mr-2" />
                  <span className="text-sm text-gray-600">Location: {profile.location}</span>
                </div>
                
                <div className="flex items-center">
                  <Package className="w-5 h-5 text-purple-500 mr-2" />
                  <span className="text-sm text-gray-600">
                    Languages: {profile.languages.join(', ')}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <button
                  onClick={() => navigate('/settings')}
                  className="w-full flex items-center px-4 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  <Shield className="w-4 h-4 mr-3" />
                  Account Settings
                </button>
                
                <button
                  onClick={() => navigate('/analytics')}
                  className="w-full flex items-center px-4 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  <Fingerprint className="w-4 h-4 mr-3" />
                  Privacy & Security
                </button>
                
                <button
                  onClick={() => navigate('/auctions')}
                  className="w-full flex items-center px-4 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  <Gavel className="w-4 h-4 mr-3" />
                  Browse Auctions
                </button>
                
                <button
                  onClick={() => navigate('/create-auction')}
                  className="w-full flex items-center px-4 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  <Package className="w-4 h-4 mr-3" />
                  Create Auction
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuctionProfilePage
