import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Shield, User, CheckCircle, Loader, ArrowLeft, Gavel, Building, Award, Lock, CreditCard } from 'lucide-react'
import { zkAuth } from '../lib/midnight/zkAuthentication'

const Authentication = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [identity, setIdentity] = useState<any>(null)
  const [selectedCredential, setSelectedCredential] = useState('')
  const [userType, setUserType] = useState<'bidder' | 'seller' | ''>('')

  const sellerCredentials = [
    { 
      id: 'business_verification', 
      name: 'Business Verification', 
      description: 'Verify legitimate business registration and good standing',
      icon: Building
    },
    { 
      id: 'item_authenticity', 
      name: 'Item Authenticity Certification', 
      description: 'Verify ability to authenticate and certify luxury items',
      icon: Award
    },
    { 
      id: 'insurance_coverage', 
      name: 'Insurance Coverage', 
      description: 'Verify adequate insurance for high-value item transactions',
      icon: Shield
    }
  ]

  const bidderVerification = [
    {
      id: 'identity_verification',
      name: 'Identity Verification',
      description: 'Secure identity verification for confidential auction participation',
      icon: User
    },
    {
      id: 'financial_capacity',
      name: 'Financial Capacity Verification',
      description: 'Verify financial capacity for premium auction participation',
      icon: CreditCard
    }
  ]

  const handleUserTypeSelection = (type: 'bidder' | 'seller') => {
    setUserType(type)
    setStep(2)
  }

  const handleCredentialSelection = (credentialId: string) => {
    setSelectedCredential(credentialId)
    setStep(3)
  }

  const handleAuthentication = async () => {
    setLoading(true)
    
    try {
      const authResult = await zkAuth.authenticate({
        userType,
        credential: selectedCredential,
        requiresProof: true
      })
      
      if (authResult.success) {
        setIdentity(authResult.identity)
        setStep(4)
        
        setTimeout(() => {
          navigate('/dashboard')
        }, 2000)
      }
    } catch (error) {
      console.error('Authentication failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const renderStep1 = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center"
    >
      <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center">
        <Gavel className="w-10 h-10 text-white" />
      </div>
      
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Join AuctionVault</h1>
      <p className="text-gray-600 mb-8 max-w-md mx-auto">
        Choose your role to access our confidential auction platform with zero-knowledge privacy protection.
      </p>
      
      <div className="space-y-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleUserTypeSelection('bidder')}
          className="w-full p-6 bg-white border-2 border-gray-200 rounded-xl hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 text-left"
        >
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <User className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Join as Bidder</h3>
              <p className="text-gray-600">Participate in premium auctions anonymously</p>
            </div>
          </div>
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleUserTypeSelection('seller')}
          className="w-full p-6 bg-white border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 text-left"
        >
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Building className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Join as Seller</h3>
              <p className="text-gray-600">List premium items with verified authenticity</p>
            </div>
          </div>
        </motion.button>
      </div>
    </motion.div>
  )

  const renderStep2 = () => {
    const credentials = userType === 'seller' ? sellerCredentials : bidderVerification
    const title = userType === 'seller' ? 'Seller Verification' : 'Bidder Verification'
    const subtitle = userType === 'seller' 
      ? 'Select verification method to establish seller credibility'
      : 'Select verification method to participate in auctions'

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <button
          onClick={() => setStep(1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to role selection
        </button>
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
          <p className="text-gray-600">{subtitle}</p>
        </div>
        
        <div className="space-y-4">
          {credentials.map((credential) => {
            const Icon = credential.icon
            return (
              <motion.button
                key={credential.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCredentialSelection(credential.id)}
                className="w-full p-6 bg-white border-2 border-gray-200 rounded-xl hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 text-left"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{credential.name}</h3>
                    <p className="text-gray-600 text-sm">{credential.description}</p>
                  </div>
                </div>
              </motion.button>
            )
          })}
        </div>
      </motion.div>
    )
  }

  const renderStep3 = () => {
    const selectedCred = [...sellerCredentials, ...bidderVerification].find(c => c.id === selectedCredential)
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <button
          onClick={() => setStep(2)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to verification options
        </button>
        
        <div className="w-16 h-16 mx-auto mb-6 bg-purple-100 rounded-xl flex items-center justify-center">
          <Lock className="w-8 h-8 text-purple-600" />
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Zero-Knowledge Verification</h2>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          We'll verify your {selectedCred?.name.toLowerCase()} using zero-knowledge proofs to protect your privacy.
        </p>
        
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-6 mb-8">
          <div className="flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-purple-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Privacy Protected</h3>
          <p className="text-sm text-gray-600">
            Your verification details remain completely private. Only the verification status is shared.
          </p>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleAuthentication}
          disabled={loading}
          className="w-full bg-purple-600 text-white py-4 px-6 rounded-xl font-semibold hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {loading ? (
            <>
              <Loader className="w-5 h-5 mr-2 animate-spin" />
              Generating ZK Proof...
            </>
          ) : (
            <>
              <Shield className="w-5 h-5 mr-2" />
              Complete Verification
            </>
          )}
        </motion.button>
      </motion.div>
    )
  }

  const renderStep4 = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center"
    >
      <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
        <CheckCircle className="w-10 h-10 text-green-600" />
      </div>
      
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Verification Complete!</h2>
      <p className="text-gray-600 mb-8">
        Welcome to AuctionVault. Your identity has been verified using zero-knowledge proofs.
      </p>
      
      <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-8">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">User Type:</span>
            <span className="font-medium text-gray-900 capitalize">{userType}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Verification:</span>
            <span className="font-medium text-green-600">Verified</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Privacy Level:</span>
            <span className="font-medium text-purple-600">Zero-Knowledge Protected</span>
          </div>
        </div>
      </div>
      
      <p className="text-sm text-gray-500">Redirecting to dashboard...</p>
    </motion.div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
        </div>
        
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            Protected by zero-knowledge cryptography
          </p>
        </div>
      </div>
    </div>
  )
}

export default Authentication
