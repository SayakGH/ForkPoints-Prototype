import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, doc, setDoc, getDoc, updateDoc, getDocs } from 'firebase/firestore';
import { QRCodeCanvas } from 'qrcode.react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, Settings, Check, X, Users, Star, Gift, QrCode, Search, Store, Download } from 'lucide-react';
import PullToRefresh from 'react-simple-pull-to-refresh';

export default function OwnerDashboard() {
  const { user, logout } = useAuth();
  const [restaurant, setRestaurant] = useState<any>(null);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [requests, setRequests] = useState<any[]>([]);
  const [loyaltyCards, setLoyaltyCards] = useState<any[]>([]);
  const [customers, setCustomers] = useState<Record<string, any>>({});
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', rewardThreshold: 10, rewardDescription: '' });
  const [setupData, setSetupData] = useState({ name: '', rewardThreshold: 10, rewardDescription: '' });
  const [activeTab, setActiveTab] = useState<'requests' | 'customers' | 'settings'>('requests');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSavingSetup, setIsSavingSetup] = useState(false);
  const [redeemConfirmCard, setRedeemConfirmCard] = useState<any>(null);
  const fetchedCustomerIds = useRef<Set<string>>(new Set());

  const fetchRestaurant = async () => {
    if (!user) return;
    const q = query(collection(db, 'restaurants'), where('ownerId', '==', user.uid));
    const snap = await getDocs(q);
    
    if (snap.empty) {
      setNeedsSetup(true);
      setRestaurant(null);
    } else {
      const data = { id: snap.docs[0].id, ...(snap.docs[0].data() as any) };
      setRestaurant(data);
      setFormData({ name: data.name, rewardThreshold: data.rewardThreshold, rewardDescription: data.rewardDescription });
      setNeedsSetup(false);
    }
  };

  useEffect(() => {
    fetchRestaurant();
  }, [user]);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSavingSetup(true);
    try {
      const newRestRef = doc(collection(db, 'restaurants'));
      const newRestData = {
        ownerId: user.uid,
        name: setupData.name,
        rewardThreshold: Number(setupData.rewardThreshold),
        rewardDescription: setupData.rewardDescription
      };
      await setDoc(newRestRef, newRestData);
      setRestaurant({ id: newRestRef.id, ...newRestData });
      setFormData({ name: newRestData.name, rewardThreshold: newRestData.rewardThreshold, rewardDescription: newRestData.rewardDescription });
      setNeedsSetup(false);
    } catch (error) {
      console.error("Error setting up restaurant:", error);
    } finally {
      setIsSavingSetup(false);
    }
  };

  const fetchCustomers = async (customerIds: string[]) => {
    const custs: Record<string, any> = {};
    let hasNew = false;
    for (const cid of customerIds) {
      if (fetchedCustomerIds.current.has(cid)) continue;
      fetchedCustomerIds.current.add(cid);
      
      const cDoc = await getDoc(doc(db, 'users', cid));
      if (cDoc.exists()) {
        custs[cid] = cDoc.data();
        hasNew = true;
      }
    }
    if (hasNew) {
      setCustomers(prev => ({ ...prev, ...custs }));
    }
  };

  useEffect(() => {
    if (!restaurant) return;

    // Listen to pending scan requests
    const qReq = query(
      collection(db, 'scanRequests'), 
      where('restaurantId', '==', restaurant.id),
      where('status', '==', 'pending')
    );
    
    const unsubReq = onSnapshot(qReq, async (snapshot) => {
      const reqs = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
      setRequests(reqs);

      // Fetch customer details
      const custIds = [...new Set(reqs.map(r => r.customerId))];
      fetchCustomers(custIds);
    });

    // Listen to loyalty cards
    const qCards = query(
      collection(db, 'loyaltyCards'),
      where('restaurantId', '==', restaurant.id)
    );
    
    const unsubCards = onSnapshot(qCards, async (snapshot) => {
      const cards = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
      setLoyaltyCards(cards);

      // Fetch customer details
      const custIds = [...new Set(cards.map(c => c.customerId))];
      fetchCustomers(custIds);
    });

    return () => {
      unsubReq();
      unsubCards();
    };
  }, [restaurant]);

  const handleRefresh = async () => {
    fetchedCustomerIds.current.clear();
    await fetchRestaurant();
    const custIds = [...new Set([...requests.map(r => r.customerId), ...loyaltyCards.map(c => c.customerId)])];
    await fetchCustomers(custIds);
    await new Promise(resolve => setTimeout(resolve, 800)); // UX delay
  };

  const handleSaveSettings = async () => {
    if (!restaurant) return;
    try {
      await updateDoc(doc(db, 'restaurants', restaurant.id), {
        name: formData.name,
        rewardThreshold: Number(formData.rewardThreshold),
        rewardDescription: formData.rewardDescription
      });
      setRestaurant((prev: any) => ({
        ...prev,
        name: formData.name,
        rewardThreshold: Number(formData.rewardThreshold),
        rewardDescription: formData.rewardDescription
      }));
      setIsEditing(false);
    } catch (error) {
      console.error("Error saving settings:", error);
    }
  };

  const downloadQR = () => {
    const canvas = document.getElementById('qr-code') as HTMLCanvasElement;
    if (canvas) {
      const tempCanvas = document.createElement('canvas');
      const ctx = tempCanvas.getContext('2d');
      const padding = 20;
      tempCanvas.width = canvas.width + (padding * 2);
      tempCanvas.height = canvas.height + (padding * 2);

      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        ctx.drawImage(canvas, padding, padding);

        const pngUrl = tempCanvas.toDataURL('image/png').replace('image/png', 'image/octet-stream');
        let downloadLink = document.createElement('a');
        downloadLink.href = pngUrl;
        downloadLink.download = `${restaurant.name.replace(/\s+/g, '_')}_QR.png`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      }
    }
  };

  const handleRequest = async (request: any, action: 'approved' | 'rejected') => {
    // Update request status
    await updateDoc(doc(db, 'scanRequests', request.id), {
      status: action
    });

    if (action === 'approved') {
      // Find or create loyalty card using local state
      const existingCard = loyaltyCards.find(c => c.customerId === request.customerId);
      
      if (!existingCard) {
        await setDoc(doc(collection(db, 'loyaltyCards')), {
          customerId: request.customerId,
          restaurantId: restaurant.id,
          points: 1,
          rewardsClaimed: 0
        });
      } else {
        await updateDoc(doc(db, 'loyaltyCards', existingCard.id), {
          points: existingCard.points + 1
        });
      }
    }
  };

  const executeRedeem = async () => {
    if (!restaurant || !redeemConfirmCard) return;
    const currentClaimed = redeemConfirmCard.rewardsClaimed || 0;
    const availableRewards = Math.floor(redeemConfirmCard.points / restaurant.rewardThreshold) - currentClaimed;
    
    if (availableRewards > 0) {
      await updateDoc(doc(db, 'loyaltyCards', redeemConfirmCard.id), {
        rewardsClaimed: currentClaimed + 1
      });
    }
    setRedeemConfirmCard(null);
  };

  const filteredCards = loyaltyCards.filter(card => {
    const customer = customers[card.customerId];
    if (!customer) return false;
    const q = searchQuery.toLowerCase();
    return (customer.name || '').toLowerCase().includes(q) ||
           (customer.email || '').toLowerCase().includes(q);
  });

  if (needsSetup) {
    return (
      <div className="min-h-screen bg-[var(--color-brand-beige)] flex flex-col items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-[var(--color-brand-teal)]/20"
        >
          <div className="w-20 h-20 bg-[var(--color-brand-yellow)]/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Store className="w-10 h-10 text-[var(--color-brand-navy)]" />
          </div>
          
          <h2 className="text-2xl font-bold text-[var(--color-brand-navy)] text-center mb-2">Set up your Restaurant</h2>
          <p className="text-[var(--color-brand-teal)] text-center mb-8">Tell us about your loyalty program.</p>

          <form onSubmit={handleSetupSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--color-brand-navy)] mb-1">Shop Name</label>
              <input 
                type="text" 
                value={setupData.name}
                onChange={e => setSetupData({...setupData, name: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--color-brand-yellow)] focus:border-transparent outline-none text-[var(--color-brand-navy)]"
                placeholder="e.g. Joe's Coffee"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-brand-navy)] mb-1">Points Needed for Reward</label>
              <input 
                type="number" 
                min="1"
                value={setupData.rewardThreshold}
                onChange={e => setSetupData({...setupData, rewardThreshold: Number(e.target.value)})}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--color-brand-yellow)] focus:border-transparent outline-none text-[var(--color-brand-navy)]"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-brand-navy)] mb-1">Reward Description</label>
              <input 
                type="text" 
                value={setupData.rewardDescription}
                onChange={e => setSetupData({...setupData, rewardDescription: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--color-brand-yellow)] focus:border-transparent outline-none text-[var(--color-brand-navy)]"
                placeholder="e.g. Free Coffee"
                required
              />
            </div>
            <button 
              type="submit"
              disabled={isSavingSetup}
              className="w-full mt-6 bg-[var(--color-brand-navy)] text-white rounded-xl py-4 font-bold hover:bg-opacity-90 transition-colors shadow-md disabled:opacity-50"
            >
              {isSavingSetup ? 'Saving...' : 'Complete Setup'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  if (!restaurant) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-[var(--color-brand-beige)]/30 pb-20">
      <header className="bg-[var(--color-brand-navy)] px-6 py-4 shadow-sm flex justify-between items-center sticky top-0 z-10">
        <div>
          <h1 className="text-xl font-bold text-white">Owner Dashboard</h1>
          <p className="text-sm text-white/80">{restaurant.name}</p>
        </div>
        <button onClick={logout} className="p-2 text-white/80 hover:text-white bg-white/10 rounded-full transition-colors">
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <PullToRefresh onRefresh={handleRefresh} pullingContent={''} className="min-h-[calc(100vh-64px)]">
        <main className="p-6 max-w-md mx-auto space-y-6">
          {/* Tabs */}
          <div className="flex space-x-2 bg-white p-1 rounded-2xl shadow-sm border border-[var(--color-brand-teal)]/20">
            <button 
              onClick={() => setActiveTab('requests')} 
              className={`flex-1 py-2 text-sm font-medium rounded-xl transition-colors flex items-center justify-center ${activeTab === 'requests' ? 'bg-[var(--color-brand-navy)] text-white' : 'text-[var(--color-brand-teal)] hover:bg-gray-50'}`}
            >
              <QrCode className="w-4 h-4 mr-2" />
              Requests
            </button>
            <button 
              onClick={() => setActiveTab('customers')} 
              className={`flex-1 py-2 text-sm font-medium rounded-xl transition-colors flex items-center justify-center ${activeTab === 'customers' ? 'bg-[var(--color-brand-navy)] text-white' : 'text-[var(--color-brand-teal)] hover:bg-gray-50'}`}
            >
              <Users className="w-4 h-4 mr-2" />
              Customers
            </button>
            <button 
              onClick={() => setActiveTab('settings')} 
              className={`flex-1 py-2 text-sm font-medium rounded-xl transition-colors flex items-center justify-center ${activeTab === 'settings' ? 'bg-[var(--color-brand-navy)] text-white' : 'text-[var(--color-brand-teal)] hover:bg-gray-50'}`}
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </button>
          </div>

          {activeTab === 'requests' && (
            <div className="space-y-6">
              {/* QR Code Section */}
              <div className="bg-white rounded-3xl p-8 shadow-sm text-center border border-[var(--color-brand-teal)]/20">
                <h2 className="text-lg font-bold text-[var(--color-brand-navy)] mb-2">Your Store QR Code</h2>
                <p className="text-[var(--color-brand-teal)] text-sm mb-6">Customers scan this to request points.</p>
                <div className="bg-white p-4 rounded-2xl inline-block shadow-sm border border-[var(--color-brand-teal)]/20">
                  <QRCodeCanvas id="qr-code" value={restaurant.id} size={200} />
                </div>
                <button 
                  onClick={downloadQR}
                  className="mt-6 w-full flex items-center justify-center space-x-2 bg-[var(--color-brand-yellow)] text-[var(--color-brand-navy)] rounded-xl py-3 font-bold hover:bg-opacity-90 transition-colors shadow-sm"
                >
                  <Download className="w-5 h-5" />
                  <span>Download QR Code</span>
                </button>
              </div>

              {/* Pending Requests */}
              <div>
                <h2 className="text-sm font-semibold text-[var(--color-brand-teal)] uppercase tracking-wider mb-4 flex items-center">
                  <Users className="w-4 h-4 mr-2" />
                  Pending Approvals ({requests.length})
                </h2>
                
                <div className="space-y-3">
                  <AnimatePresence>
                    {requests.length === 0 && (
                      <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="text-center py-8 bg-white rounded-2xl border border-dashed border-[var(--color-brand-teal)]/30 text-[var(--color-brand-teal)] text-sm shadow-sm"
                      >
                        No pending requests
                      </motion.div>
                    )}
                    {requests.map(req => {
                      const customer = customers[req.customerId];
                      return (
                        <motion.div
                          key={req.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="bg-white p-4 rounded-2xl shadow-sm border border-[var(--color-brand-teal)]/20 flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-3 w-full">
                            <div className="w-10 h-10 bg-[var(--color-brand-yellow)]/20 rounded-full flex items-center justify-center text-[var(--color-brand-navy)] font-bold shrink-0">
                              {customer?.name?.charAt(0) || '?'}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <p className="font-medium text-[var(--color-brand-navy)] truncate pr-2">{customer?.name || 'Customer'}</p>
                                <div className="flex space-x-2 shrink-0">
                                  <button 
                                    onClick={() => handleRequest(req, 'rejected')}
                                    className="p-1.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-full transition-colors"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                  <button 
                                    onClick={() => handleRequest(req, 'approved')}
                                    className="p-1.5 text-green-600 bg-green-50 hover:bg-green-100 rounded-full transition-colors"
                                  >
                                    <Check className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                              <p className="text-xs text-[var(--color-brand-teal)] truncate">{customer?.email || 'No contact info'}</p>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'customers' && (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-[var(--color-brand-teal)] uppercase tracking-wider mb-4 flex items-center">
                <Users className="w-4 h-4 mr-2" />
                All Customers ({loyaltyCards.length})
              </h2>
              
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-brand-teal)]" />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white border border-[var(--color-brand-teal)]/20 rounded-xl focus:ring-2 focus:ring-[var(--color-brand-yellow)] focus:border-transparent outline-none text-[var(--color-brand-navy)]"
                />
              </div>
              
              {filteredCards.length === 0 && (
                <div className="text-center py-8 bg-white rounded-2xl border border-dashed border-[var(--color-brand-teal)]/30 text-[var(--color-brand-teal)] text-sm shadow-sm">
                  No customers found
                </div>
              )}
              
              <div className="space-y-3">
                {filteredCards.map(card => {
                  const customer = customers[card.customerId];
                  const currentClaimed = card.rewardsClaimed || 0;
                  const availableRewards = Math.floor(card.points / restaurant.rewardThreshold) - currentClaimed;
                  const canRedeem = availableRewards > 0;
                  return (
                    <div key={card.id} className="bg-white p-4 rounded-2xl shadow-sm border border-[var(--color-brand-teal)]/20 flex flex-col space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3 w-full">
                          <div className="w-10 h-10 bg-[var(--color-brand-yellow)]/20 rounded-full flex items-center justify-center text-[var(--color-brand-navy)] font-bold shrink-0">
                            {customer?.name?.charAt(0) || '?'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-[var(--color-brand-navy)] truncate">{customer?.name || 'Customer'}</p>
                            <p className="text-xs text-[var(--color-brand-teal)] truncate">{customer?.email || 'No contact info'}</p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end shrink-0 pl-2">
                          <span className="font-bold text-2xl text-[var(--color-brand-navy)] leading-none">{card.points}</span>
                        </div>
                      </div>
                      {canRedeem && (
                        <button
                          onClick={() => setRedeemConfirmCard(card)}
                          className="w-full py-2 bg-[var(--color-brand-yellow)] text-[var(--color-brand-navy)] text-sm font-bold rounded-xl shadow-sm hover:bg-opacity-90 transition-colors flex justify-center items-center space-x-2"
                        >
                          <span>Redeem Reward</span>
                          <span className="bg-[var(--color-brand-navy)] text-white text-xs px-2 py-0.5 rounded-full">{availableRewards}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-[var(--color-brand-teal)]/20">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-[var(--color-brand-navy)] flex items-center">
                  <Settings className="w-5 h-5 mr-2 text-[var(--color-brand-teal)]" />
                  Restaurant Profile
                </h2>
                {!isEditing && (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="text-sm font-medium text-[var(--color-brand-teal)] hover:text-[var(--color-brand-navy)]"
                  >
                    Edit
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[var(--color-brand-navy)] mb-1">Restaurant Name</label>
                    <input 
                      type="text" 
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-[var(--color-brand-yellow)] focus:border-transparent outline-none text-[var(--color-brand-navy)]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--color-brand-navy)] mb-1">Points Needed for Reward</label>
                    <input 
                      type="number" 
                      value={formData.rewardThreshold}
                      onChange={e => setFormData({...formData, rewardThreshold: Number(e.target.value)})}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-[var(--color-brand-yellow)] focus:border-transparent outline-none text-[var(--color-brand-navy)]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--color-brand-navy)] mb-1">Reward Description</label>
                    <input 
                      type="text" 
                      value={formData.rewardDescription}
                      onChange={e => setFormData({...formData, rewardDescription: e.target.value})}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-[var(--color-brand-yellow)] focus:border-transparent outline-none text-[var(--color-brand-navy)]"
                      placeholder="e.g. Free Coffee"
                    />
                  </div>
                  <div className="flex space-x-3 pt-2">
                    <button 
                      onClick={() => {
                        setIsEditing(false);
                        setFormData({ name: restaurant.name, rewardThreshold: restaurant.rewardThreshold, rewardDescription: restaurant.rewardDescription });
                      }}
                      className="flex-1 py-2 px-4 border border-gray-200 rounded-xl text-[var(--color-brand-teal)] font-medium hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleSaveSettings}
                      className="flex-1 py-2 px-4 bg-[var(--color-brand-navy)] rounded-xl text-white font-medium hover:bg-opacity-90 transition-colors"
                    >
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-[var(--color-brand-beige)]/20 rounded-2xl">
                    <div className="flex items-center space-x-3">
                      <Store className="w-5 h-5 text-[var(--color-brand-navy)]" />
                      <span className="font-medium text-[var(--color-brand-navy)]">Shop Name</span>
                    </div>
                    <span className="font-bold text-[var(--color-brand-navy)] text-right max-w-[50%] truncate">
                      {restaurant.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-[var(--color-brand-beige)]/20 rounded-2xl">
                    <div className="flex items-center space-x-3">
                      <Star className="w-5 h-5 text-[var(--color-brand-yellow)]" />
                      <span className="font-medium text-[var(--color-brand-navy)]">Points Needed</span>
                    </div>
                    <span className="font-bold text-xl text-[var(--color-brand-navy)]">{restaurant.rewardThreshold}</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-[var(--color-brand-beige)]/20 rounded-2xl">
                    <div className="flex items-center space-x-3">
                      <Gift className="w-5 h-5 text-[var(--color-brand-teal)]" />
                      <span className="font-medium text-[var(--color-brand-navy)]">Reward</span>
                    </div>
                    <span className="font-medium text-[var(--color-brand-teal)] text-right max-w-[50%] truncate">
                      {restaurant.rewardDescription}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </PullToRefresh>

      {/* Redeem Confirmation Modal */}
      <AnimatePresence>
        {redeemConfirmCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 shadow-xl max-w-sm w-full border border-[var(--color-brand-teal)]/20"
            >
              <h3 className="text-xl font-bold text-[var(--color-brand-navy)] mb-2">Confirm Redemption</h3>
              <p className="text-[var(--color-brand-teal)] mb-6">
                Are you sure you want to redeem a reward for <span className="font-bold">{customers[redeemConfirmCard.customerId]?.name}</span>? They have <span className="font-bold">{Math.floor(redeemConfirmCard.points / restaurant.rewardThreshold) - (redeemConfirmCard.rewardsClaimed || 0)}</span> rewards available.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setRedeemConfirmCard(null)}
                  className="flex-1 py-3 px-4 border border-gray-200 rounded-xl text-[var(--color-brand-teal)] font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={executeRedeem}
                  className="flex-1 py-3 px-4 bg-[var(--color-brand-yellow)] rounded-xl text-[var(--color-brand-navy)] font-bold hover:bg-opacity-90 transition-colors"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
