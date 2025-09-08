import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  Gavel,
  Shield,
  Lock,
  Users,
  CheckCircle,
  ArrowRight,
  Eye,
  CreditCard,
  Building,
  Globe,
  Star,
  Award,
  Clock,
  TrendingUp,
  UserCheck,
  Zap
} from 'lucide-react'

const LandingPage = () => {
  const navigate = useNavigate()
  const [currentFeature, setCurrentFeature] = useState(0)

  const features = [
    {
      icon: Gavel,
      title: "Anonymous Bidding",
      description: "Place bids on premium items while maintaining complete anonymity through zero-knowledge proofs"
    },
    {
      icon: Shield,
      title: "Seller Verification",
      description: "Verify seller authenticity and item provenance without revealing personal information"
    },
    {
      icon: Lock,
      title: "Secure Escrow",
      description: "All transactions protected by cryptographic escrow and smart contract technology"
    },
    {
      icon: TrendingUp,
      title: "Real-Time Analytics",
      description: "Live auction tracking, bidding patterns, and market insights with privacy preservation"
    }
  ]

  const stats = [
    { number: "2,500+", label: "Active Auctions", icon: Gavel },
    { number: "15,000+", label: "Verified Bidders", icon: UserCheck },
    { number: "99.9%", label: "Privacy Protection", icon: Shield },
    { number: "$50M+", label: "Items Sold", icon: TrendingUp }
  ]

  const categories = [
    "Fine Art", "Luxury Watches", "Vintage Cars", "Rare Books",
    "Jewelry & Gems", "Antiques", "Wine & Spirits", "Collectibles",
    "Real Estate", "Technology", "Fashion", "Sports Memorabilia"
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <Gavel className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
                <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  AuctionVault
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-purple-600 font-medium mb-4">
                Confidential auction platform
              </p>
              <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Bid on premium items anonymously through zero-knowledge cryptography. 
                Protect your privacy while accessing exclusive auctions and luxury goods.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
            >
              <button
                onClick={() => navigate('/auctions')}
                className="flex items-center justify-center px-8 py-4 bg-purple-600 text-white rounded-xl font-semibold text-lg hover:bg-purple-700 transition-colors shadow-lg"
              >
                <Gavel className="w-5 h-5 mr-2" />
                Browse Live Auctions
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
              <button
                onClick={() => navigate('/create-auction')}
                className="flex items-center justify-center px-8 py-4 bg-white text-gray-700 rounded-xl font-semibold text-lg hover:bg-gray-50 transition-colors border-2 border-gray-200"
              >
                Sell Your Items
              </button>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap justify-center gap-8 text-sm text-gray-600"
            >
              <div className="flex items-center">
                <Shield className="w-4 h-4 mr-2 text-green-600" />
                Zero-Knowledge Privacy
              </div>
              <div className="flex items-center">
                <Lock className="w-4 h-4 mr-2 text-blue-600" />
                Cryptographic Escrow
              </div>
              <div className="flex items-center">
                <Award className="w-4 h-4 mr-2 text-purple-600" />
                Verified Sellers
              </div>
              <div className="flex items-center">
                <CreditCard className="w-4 h-4 mr-2 text-amber-600" />
                Secure Payments
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-12 h-12 mx-auto mb-4 bg-purple-100 rounded-xl flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-purple-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Privacy-First Auction Platform
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Advanced cryptography ensures your bidding activity remains confidential while accessing premium auctions
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-6 rounded-2xl transition-all duration-300 ${
                    currentFeature === index
                      ? 'bg-white shadow-lg border-l-4 border-purple-600'
                      : 'bg-white/50 hover:bg-white hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      currentFeature === index ? 'bg-purple-100' : 'bg-gray-100'
                    }`}>
                      <feature.icon className={`w-6 h-6 ${
                        currentFeature === index ? 'text-purple-600' : 'text-gray-600'
                      }`} />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="relative">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="bg-white rounded-3xl p-8 shadow-2xl"
              >
                <div className="text-center mb-6">
                  <div className="w-16 h-16 mx-auto bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center mb-4">
                    <Zap className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Zero-Knowledge Bidding</h3>
                  <p className="text-gray-600">Your identity and bidding patterns remain private while accessing exclusive auctions</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center p-3 bg-green-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
                    <span className="text-sm text-gray-700">Anonymous bid placement</span>
                  </div>
                  <div className="flex items-center p-3 bg-purple-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-purple-600 mr-3" />
                    <span className="text-sm text-gray-700">Seller verification confirmed</span>
                  </div>
                  <div className="flex items-center p-3 bg-blue-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-blue-600 mr-3" />
                    <span className="text-sm text-gray-700">Secure escrow established</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Premium Categories
            </h2>
            <p className="text-xl text-gray-600">
              Discover luxury items across all premium categories
            </p>
          </div>

          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((category, index) => (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="p-4 bg-gray-50 rounded-xl text-center hover:bg-purple-50 hover:text-purple-700 transition-colors cursor-pointer"
              >
                <Star className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                <span className="font-medium">{category}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              How AuctionVault Works
            </h2>
            <p className="text-xl text-gray-600">
              Three simple steps to start bidding while maintaining complete privacy
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: 1,
                title: "Browse Premium Auctions",
                description: "Explore curated auctions featuring luxury items, art, and collectibles from verified sellers.",
                icon: Eye
              },
              {
                step: 2,
                title: "Bid Anonymously",
                description: "Place bids using zero-knowledge proofs that protect your identity and bidding patterns.",
                icon: Gavel
              },
              {
                step: 3,
                title: "Secure Transaction",
                description: "Complete purchases through our cryptographic escrow system with full payment protection.",
                icon: Shield
              }
            ].map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="text-center"
              >
                <div className="relative mb-6">
                  <div className="w-20 h-20 mx-auto bg-white rounded-2xl shadow-lg flex items-center justify-center">
                    <step.icon className="w-10 h-10 text-purple-600" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {step.step}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Start Bidding?
            </h2>
            <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
              Join thousands of collectors who have discovered rare items through our secure, anonymous auction platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/auctions')}
                className="px-8 py-4 bg-white text-purple-600 rounded-xl font-semibold text-lg hover:bg-gray-100 transition-colors shadow-lg"
              >
                Explore Auctions
              </button>
              <button
                onClick={() => navigate('/create-auction')}
                className="px-8 py-4 bg-transparent text-white border-2 border-white rounded-xl font-semibold text-lg hover:bg-white hover:text-purple-600 transition-colors"
              >
                Sell Your Items
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

export default LandingPage
