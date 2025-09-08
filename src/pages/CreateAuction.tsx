import React, { useState, useEffect } from 'react';
import { Upload, Camera, DollarSign, Clock, Shield, CheckCircle, AlertCircle } from 'lucide-react';
import { realTimeAuctionEngine } from '../lib/midnight/realTimeAuctionEngine';
import { zkProofSystem, SellerProofInputs } from '../lib/midnight/zkProofSystem';

interface AuctionFormData {
  title: string;
  description: string;
  category: string;
  startingBid: number;
  minBidIncrement: number;
  maxBidAmount: number;
  duration: number;
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  images: string[];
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

export default function CreateAuction() {
  const [formData, setFormData] = useState<AuctionFormData>({
    title: '',
    description: '',
    category: 'art',
    startingBid: 0,
    minBidIncrement: 10,
    maxBidAmount: 100000,
    duration: 7,
    condition: 'good',
    images: [],
    shipping: {
      cost: 10,
      methods: ['standard'],
      locations: ['domestic']
    },
    metadata: {}
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'verified' | 'failed'>('pending');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [previewImages, setPreviewImages] = useState<string[]>([]);

  const categories = [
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

  const shippingMethods = [
    { value: 'standard', label: 'Standard Shipping' },
    { value: 'express', label: 'Express Shipping' },
    { value: 'overnight', label: 'Overnight Delivery' },
    { value: 'insured', label: 'Insured Shipping' },
    { value: 'white-glove', label: 'White Glove Service' },
    { value: 'pickup', label: 'Local Pickup Only' }
  ];

  useEffect(() => {
    verifySellerCredentials();
  }, []);

  const verifySellerCredentials = async () => {
    try {
      const sellerId = localStorage.getItem('userId') || 'anonymous_seller';
      
      const sellerProofInputs: SellerProofInputs = {
        sellerSecret: `seller_secret_${sellerId}`,
        kycHash: `kyc_${sellerId}`,
        reputationScore: 85,
        businessLicense: `license_${sellerId}`,
        taxId: `tax_${sellerId}`,
        minReputationRequired: 70,
        verificationLevel: 2,
        auctionCategory: 1
      };

      const proof = await zkProofSystem.generateSellerProof(sellerProofInputs);
      const isValid = await zkProofSystem.verifyProof('seller_verification', proof);
      
      setVerificationStatus(isValid ? 'verified' : 'failed');
    } catch (error) {
      console.error('Seller verification failed:', error);
      setVerificationStatus('failed');
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleNestedInputChange = (parent: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent as keyof AuctionFormData],
        [field]: value
      }
    }));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newImages: string[] = [];
    const newPreviews: string[] = [];

    Array.from(files).forEach((file, index) => {
      if (formData.images.length + index < 10) { // Max 10 images
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          newImages.push(result);
          newPreviews.push(result);
          
          if (newImages.length === files.length) {
            setFormData(prev => ({
              ...prev,
              images: [...prev.images, ...newImages]
            }));
            setPreviewImages(prev => [...prev, ...newPreviews]);
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    setPreviewImages(prev => prev.filter((_, i) => i !== index));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (formData.startingBid <= 0) newErrors.startingBid = 'Starting bid must be greater than 0';
    if (formData.minBidIncrement <= 0) newErrors.minBidIncrement = 'Bid increment must be greater than 0';
    if (formData.maxBidAmount <= formData.startingBid) newErrors.maxBidAmount = 'Maximum bid must be greater than starting bid';
    if (formData.images.length === 0) newErrors.images = 'At least one image is required';
    if (formData.shipping.cost < 0) newErrors.shippingCost = 'Shipping cost cannot be negative';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    if (verificationStatus !== 'verified') {
      alert('Seller verification required before creating auctions');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const sellerId = localStorage.getItem('userId') || 'anonymous_seller';
      const endTime = new Date(Date.now() + formData.duration * 24 * 60 * 60 * 1000).toISOString();
      
      const auctionData = {
        ...formData,
        endTime,
        authenticity: 'unverified' as const,
        startTime: new Date().toISOString()
      };

      const auctionId = await realTimeAuctionEngine.createAuction(auctionData, sellerId);
      
      alert(`Auction created successfully! ID: ${auctionId}`);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        category: 'art',
        startingBid: 0,
        minBidIncrement: 10,
        maxBidAmount: 100000,
        duration: 7,
        condition: 'good',
        images: [],
        shipping: {
          cost: 10,
          methods: ['standard'],
          locations: ['domestic']
        },
        metadata: {}
      });
      setPreviewImages([]);
      
    } catch (error) {
      console.error('Failed to create auction:', error);
      alert('Failed to create auction. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Create New Auction</h1>
            <div className="flex items-center space-x-2">
              {verificationStatus === 'verified' && (
                <div className="flex items-center text-green-600">
                  <CheckCircle className="w-5 h-5 mr-1" />
                  <span className="text-sm font-medium">Verified Seller</span>
                </div>
              )}
              {verificationStatus === 'failed' && (
                <div className="flex items-center text-red-600">
                  <AlertCircle className="w-5 h-5 mr-1" />
                  <span className="text-sm font-medium">Verification Required</span>
                </div>
              )}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Auction Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                    errors.title ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter a descriptive title for your auction"
                />
                {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Condition *
                </label>
                <select
                  value={formData.condition}
                  onChange={(e) => handleInputChange('condition', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="new">New</option>
                  <option value="like-new">Like New</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="poor">Poor</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={4}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                  errors.description ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Provide detailed information about the item, including provenance, condition details, and any relevant history"
              />
              {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
            </div>

            {/* Images */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Images * (Max 10)
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                <div className="text-center">
                  <Camera className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-4">
                    <label className="cursor-pointer bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
                      <Upload className="w-4 h-4 inline mr-2" />
                      Upload Images
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">PNG, JPG, GIF up to 10MB each</p>
                </div>
              </div>
              
              {previewImages.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  {previewImages.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {errors.images && <p className="text-red-500 text-sm mt-1">{errors.images}</p>}
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Starting Bid ($) *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.startingBid}
                    onChange={(e) => handleInputChange('startingBid', parseFloat(e.target.value) || 0)}
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                      errors.startingBid ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                </div>
                {errors.startingBid && <p className="text-red-500 text-sm mt-1">{errors.startingBid}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Min Bid Increment ($) *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    min="1"
                    value={formData.minBidIncrement}
                    onChange={(e) => handleInputChange('minBidIncrement', parseInt(e.target.value) || 1)}
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                      errors.minBidIncrement ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                </div>
                {errors.minBidIncrement && <p className="text-red-500 text-sm mt-1">{errors.minBidIncrement}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Maximum Bid ($) *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    min="0"
                    value={formData.maxBidAmount}
                    onChange={(e) => handleInputChange('maxBidAmount', parseFloat(e.target.value) || 0)}
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                      errors.maxBidAmount ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                </div>
                {errors.maxBidAmount && <p className="text-red-500 text-sm mt-1">{errors.maxBidAmount}</p>}
              </div>
            </div>

            {/* Duration */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Auction Duration *
              </label>
              <div className="flex items-center space-x-4">
                <Clock className="text-gray-400 w-5 h-5" />
                <select
                  value={formData.duration}
                  onChange={(e) => handleInputChange('duration', parseInt(e.target.value))}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value={1}>1 Day</option>
                  <option value={3}>3 Days</option>
                  <option value={7}>7 Days</option>
                  <option value={14}>14 Days</option>
                  <option value={30}>30 Days</option>
                </select>
              </div>
            </div>

            {/* Shipping */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Shipping Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Shipping Cost ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.shipping.cost}
                    onChange={(e) => handleNestedInputChange('shipping', 'cost', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Shipping Methods
                  </label>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {shippingMethods.map(method => (
                      <label key={method.value} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.shipping.methods.includes(method.value)}
                          onChange={(e) => {
                            const methods = e.target.checked
                              ? [...formData.shipping.methods, method.value]
                              : formData.shipping.methods.filter(m => m !== method.value);
                            handleNestedInputChange('shipping', 'methods', methods);
                          }}
                          className="mr-2"
                        />
                        <span className="text-sm">{method.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Item Metadata */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Additional Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
                  <input
                    type="text"
                    value={formData.metadata.brand || ''}
                    onChange={(e) => handleNestedInputChange('metadata', 'brand', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Model</label>
                  <input
                    type="text"
                    value={formData.metadata.model || ''}
                    onChange={(e) => handleNestedInputChange('metadata', 'model', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                  <input
                    type="number"
                    value={formData.metadata.year || ''}
                    onChange={(e) => handleNestedInputChange('metadata', 'year', parseInt(e.target.value) || undefined)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Weight (lbs)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.metadata.weight || ''}
                    onChange={(e) => handleNestedInputChange('metadata', 'weight', parseFloat(e.target.value) || undefined)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Dimensions</label>
                <input
                  type="text"
                  value={formData.metadata.dimensions || ''}
                  onChange={(e) => handleNestedInputChange('metadata', 'dimensions', e.target.value)}
                  placeholder="e.g., 12 x 8 x 4 inches"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex items-center justify-between pt-6 border-t">
              <div className="flex items-center text-sm text-gray-600">
                <Shield className="w-4 h-4 mr-2" />
                <span>All auctions are protected by zero-knowledge privacy</span>
              </div>
              
              <button
                type="submit"
                disabled={isSubmitting || verificationStatus !== 'verified'}
                className={`px-8 py-3 rounded-lg font-medium transition-colors ${
                  isSubmitting || verificationStatus !== 'verified'
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-purple-600 hover:bg-purple-700 text-white'
                }`}
              >
                {isSubmitting ? 'Creating Auction...' : 'Create Auction'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
