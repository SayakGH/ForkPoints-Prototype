import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, getDocs, doc, getDoc, updateDoc } from 'firebase/firestore';
import { Scanner } from '@yudiel/react-qr-scanner';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, QrCode, Gift, CheckCircle2, XCircle, Clock, Search, Trophy, Sparkles } from 'lucide-react';
import PullToRefresh from 'react-simple-pull-to-refresh';

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const [cards, setCards] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<Record<string, any>>({});
  const [requests, setRequests] = useState<any[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const fetchedRestaurantIds = useRef<Set<string>>(new Set());

  const getLevel = (points: number) => {
    if (points >= 2000) return { name: 'Legend', next: null };
    if (points >= 1200) return { name: 'Elite', next: 2000 };
    if (points >= 500) return { name: 'VIP', next: 1200 };
    if (points >= 200) return { name: 'Foodie', next: 500 };
    if (points >= 50) return { name: 'Regular', next: 200 };
    return { name: 'Newbie', next: 50 };
  };

  const totalPoints = cards.reduce((sum, card) => sum + (card.points || 0), 0);
  const levelInfo = getLevel(totalPoints);

  const fetchRestaurants = async (restIds: string[]) => {
    const rests: Record<string, any> = {};
    let hasNew = false;
    for (const rid of restIds) {
      if (fetchedRestaurantIds.current.has(rid)) continue;
      fetchedRestaurantIds.current.add(rid);
      
      const restRef = doc(db, 'restaurants', rid);
      const restSnap = await getDoc(restRef);
      if (restSnap.exists()) {
        rests[rid] = { id: restSnap.id, ...(restSnap.data() as any) };
        hasNew = true;
      }
    }
    if (hasNew) {
      setRestaurants(prev => ({ ...prev, ...rests }));
    }
  };

  useEffect(() => {
    if (!user) return;

    // Listen to loyalty cards
    const qCards = query(collection(db, 'loyaltyCards'), where('customerId', '==', user.uid));
    const unsubCards = onSnapshot(qCards, async (snapshot) => {
      const cardsData = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
      setCards(cardsData);

      // Fetch restaurant details for these cards
      const restIds = [...new Set(cardsData.map(c => c.restaurantId))];
      fetchRestaurants(restIds);
    });

    // Listen to scan requests
    const qRequests = query(collection(db, 'scanRequests'), where('customerId', '==', user.uid));
    const unsubRequests = onSnapshot(qRequests, async (snapshot) => {
      const reqsData = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
      setRequests(reqsData);

      // Fetch restaurant details for these requests
      const restIds = [...new Set(reqsData.map(r => r.restaurantId))];
      fetchRestaurants(restIds);
    });

    return () => {
      unsubCards();
      unsubRequests();
    };
  }, [user]);

  const handleRefresh = async () => {
    fetchedRestaurantIds.current.clear();
    const restIds = [...new Set([...cards.map(c => c.restaurantId), ...requests.map(r => r.restaurantId)])];
    await fetchRestaurants(restIds);
    await new Promise(resolve => setTimeout(resolve, 800)); // UX delay
  };

  const handleScan = async (text: string) => {
    if (!user) return;
    setIsScanning(false);
    
    try {
      // Expecting text to be restaurantId
      const restaurantId = text;
      
      // Check if restaurant exists
      const restRef = doc(db, 'restaurants', restaurantId);
      const restSnap = await getDoc(restRef);
      
      if (!restSnap.exists()) {
        setScanMessage({ type: 'error', text: 'Invalid QR Code' });
        return;
      }

      // Check for existing pending request using local state
      const hasPending = requests.some(r => r.restaurantId === restaurantId && r.status === 'pending');
      
      if (hasPending) {
        setScanMessage({ type: 'error', text: 'You already have a pending request for this restaurant.' });
        setTimeout(() => setScanMessage(null), 3000);
        return;
      }

      // Create scan request
      await addDoc(collection(db, 'scanRequests'), {
        customerId: user.uid,
        restaurantId: restaurantId,
        status: 'pending',
        createdAt: new Date().toISOString()
      });

      setScanMessage({ type: 'success', text: 'Scan sent! Waiting for owner approval.' });
      setTimeout(() => setScanMessage(null), 3000);
    } catch (error) {
      console.error(error);
      setScanMessage({ type: 'error', text: 'Failed to process scan' });
    }
  };

  const filteredCards = cards.filter(card => {
    const rest = restaurants[card.restaurantId];
    if (!rest) return false;
    return rest.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-[var(--color-brand-beige)]/30 pb-24 md:pb-12 font-sans selection:bg-[var(--color-brand-teal)] selection:text-white">
      {/* Header */}
      <header className="bg-[var(--color-brand-navy)] px-6 py-4 shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--color-brand-yellow)] rounded-xl flex items-center justify-center shadow-inner">
              <QrCode className="w-6 h-6 text-[var(--color-brand-navy)]" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">ForkPoints</h1>
              <p className="text-xs md:text-sm text-white/70 font-medium">Welcome back, {user?.displayName?.split(' ')[0] || 'Foodie'}</p>
            </div>
          </div>
          <button onClick={logout} className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all active:scale-95">
            <LogOut className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>
      </header>

      <PullToRefresh onRefresh={handleRefresh} pullingContent={''} className="min-h-[calc(100vh-80px)]">
        <main className="p-4 md:p-8 max-w-7xl mx-auto">
          
          {/* Scan Message */}
          <AnimatePresence>
            {scanMessage && (
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                className={`mb-6 p-4 rounded-2xl flex items-center space-x-3 shadow-sm border ${
                  scanMessage.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {scanMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <XCircle className="w-5 h-5 shrink-0" />}
                <p className="font-medium text-sm md:text-base">{scanMessage.text}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col md:flex-row gap-6 md:gap-8">
            
            {/* LEFT COLUMN (Desktop Sidebar / Top Mobile) */}
            <div className="w-full md:w-1/3 lg:w-1/4 space-y-6">
              
              {/* Level Card */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-[2rem] p-6 shadow-sm border border-[var(--color-brand-teal)]/10 relative overflow-hidden group"
              >
                <div className="absolute -right-12 -top-12 w-40 h-40 bg-[var(--color-brand-yellow)]/10 rounded-full blur-3xl group-hover:bg-[var(--color-brand-yellow)]/20 transition-colors duration-500" />
                <div className="absolute -left-12 -bottom-12 w-40 h-40 bg-[var(--color-brand-teal)]/5 rounded-full blur-3xl" />
                
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-[var(--color-brand-yellow)] to-orange-400 rounded-2xl flex items-center justify-center shadow-lg mb-4 transform -rotate-3 group-hover:rotate-0 transition-transform duration-300">
                    <Trophy className="w-8 h-8 text-white" />
                  </div>
                  <p className="text-sm text-[var(--color-brand-teal)] font-bold uppercase tracking-widest mb-1">Your Status</p>
                  <h2 className="text-3xl font-extrabold text-[var(--color-brand-navy)] mb-1">{levelInfo.name}</h2>
                  
                  <div className="w-full mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Total Points</p>
                    <p className="text-4xl font-black text-[var(--color-brand-navy)]">{totalPoints}</p>
                    {levelInfo.next && (
                      <p className="text-xs text-[var(--color-brand-teal)] font-medium mt-2 flex items-center justify-center gap-1">
                        <Sparkles className="w-3 h-3" /> {levelInfo.next - totalPoints} points to {getLevel(levelInfo.next).name}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Desktop Scan Button */}
              <div className="hidden md:block">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsScanning(true)}
                  className="w-full bg-[var(--color-brand-navy)] text-white rounded-[1.5rem] py-5 px-6 font-bold shadow-lg flex items-center justify-center space-x-3 hover:bg-opacity-90 transition-all"
                >
                  <QrCode className="w-6 h-6 text-[var(--color-brand-yellow)]" />
                  <span className="text-lg">Scan QR Code</span>
                </motion.button>
              </div>

              {/* Pending Requests */}
              {requests.filter(r => r.status === 'pending').length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-3"
                >
                  <h2 className="text-xs font-bold text-[var(--color-brand-teal)] uppercase tracking-widest px-2">Pending Approvals</h2>
                  <div className="space-y-2">
                    {requests.filter(r => r.status === 'pending').map(req => {
                      const rest = restaurants[req.restaurantId];
                      return (
                        <div key={req.id} className="bg-white border border-[var(--color-brand-yellow)]/30 rounded-2xl p-4 flex items-center justify-between shadow-sm relative overflow-hidden">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--color-brand-yellow)]" />
                          <div className="flex items-center space-x-3 pl-2">
                            <div className="w-10 h-10 bg-[var(--color-brand-yellow)]/10 rounded-full flex items-center justify-center">
                              <Clock className="w-5 h-5 text-[var(--color-brand-yellow)] animate-pulse" />
                            </div>
                            <div>
                              <p className="font-bold text-sm text-[var(--color-brand-navy)]">{rest?.name || 'Restaurant'}</p>
                              <p className="text-xs text-slate-500 font-medium">Waiting for owner...</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </div>

            {/* RIGHT COLUMN (Main Content) */}
            <div className="w-full md:w-2/3 lg:w-3/4 space-y-6">
              
              {/* Search and Title */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-[2rem] shadow-sm border border-[var(--color-brand-teal)]/10">
                <h2 className="text-lg md:text-xl font-extrabold text-[var(--color-brand-navy)] px-2">Your Loyalty Cards</h2>
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search restaurants..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-[var(--color-brand-teal)]/20 outline-none text-[var(--color-brand-navy)] font-medium text-sm transition-all"
                  />
                </div>
              </div>

              {/* Cards Grid */}
              {filteredCards.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-16 bg-white rounded-[2rem] border border-dashed border-[var(--color-brand-teal)]/20 shadow-sm"
                >
                  <div className="w-20 h-20 bg-[var(--color-brand-beige)] rounded-full flex items-center justify-center mx-auto mb-4">
                    <Gift className="w-10 h-10 text-[var(--color-brand-teal)]/50" />
                  </div>
                  <p className="text-lg text-[var(--color-brand-navy)] font-bold">No cards found</p>
                  <p className="text-sm text-slate-500 mt-1 font-medium">Scan a restaurant's QR code to start earning points!</p>
                </motion.div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredCards.map((card, index) => {
                    const rest = restaurants[card.restaurantId];
                    if (!rest) return null;
                    
                    const currentClaimed = card.rewardsClaimed || 0;
                    const availableRewards = Math.floor(card.points / rest.rewardThreshold) - currentClaimed;
                    const isRewardReady = availableRewards > 0;
                    const currentProgressPoints = card.points % rest.rewardThreshold;
                    const progress = (currentProgressPoints / rest.rewardThreshold) * 100;

                    return (
                      <motion.div
                        key={card.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.05 }}
                        whileHover={{ y: -4 }}
                        className={`relative overflow-hidden rounded-[2rem] p-6 text-white transition-all duration-300 shadow-md ${
                          isRewardReady 
                            ? 'bg-gradient-to-br from-[var(--color-brand-yellow)] to-orange-400 shadow-[0_8px_30px_rgba(255,197,112,0.4)]' 
                            : 'bg-gradient-to-br from-[var(--color-brand-teal)] to-[var(--color-brand-navy)]'
                        }`}
                      >
                        <div className="relative z-10 flex flex-col h-full">
                          <div className="flex justify-between items-start mb-8">
                            <div className="pr-4">
                              <h3 className={`text-xl font-black leading-tight ${isRewardReady ? 'text-[var(--color-brand-navy)]' : 'text-white'}`}>{rest.name}</h3>
                              <p className={`text-xs font-medium mt-2 ${isRewardReady ? 'text-[var(--color-brand-navy)]/70' : 'text-white/70'}`}>{rest.rewardDescription}</p>
                            </div>
                            <div className={`shrink-0 bg-white/20 backdrop-blur-md rounded-2xl px-4 py-3 text-center shadow-inner ${isRewardReady ? 'text-[var(--color-brand-navy)]' : 'text-white'}`}>
                              <span className="block text-3xl font-black leading-none">{card.points}</span>
                              <span className="block text-[9px] font-bold uppercase tracking-widest mt-1 opacity-90">Pts</span>
                            </div>
                          </div>

                          <div className="mt-auto">
                            {availableRewards > 0 && (
                              <motion.div 
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="mb-4 bg-white/30 backdrop-blur-sm rounded-xl p-3 flex items-center justify-between border border-white/20 shadow-sm"
                              >
                                <span className="text-[var(--color-brand-navy)] font-black text-sm flex items-center gap-2">
                                  <Gift className="w-4 h-4" /> Reward Ready!
                                </span>
                                <span className="bg-[var(--color-brand-navy)] text-white text-xs font-black px-3 py-1 rounded-full shadow-inner">{availableRewards}</span>
                              </motion.div>
                            )}

                            <div className="space-y-3">
                              <div className={`flex justify-between text-xs font-bold uppercase tracking-wider ${isRewardReady ? 'text-[var(--color-brand-navy)]/80' : 'text-white/80'}`}>
                                <span>Next Reward</span>
                                <span>{currentProgressPoints} / {rest.rewardThreshold}</span>
                              </div>
                              <div className="h-4 bg-black/20 rounded-full overflow-hidden shadow-inner p-1">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${progress}%` }}
                                  transition={{ duration: 1, ease: "easeOut", delay: 0.2 + (index * 0.05) }}
                                  className={`h-full rounded-full shadow-sm ${isRewardReady ? 'bg-[var(--color-brand-navy)]' : 'bg-white'}`}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Decorative background elements */}
                        <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                        <div className="absolute -top-16 -left-16 w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none" />
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </main>
      </PullToRefresh>

      {/* Floating Action Button (Mobile Only) */}
      <div className="md:hidden fixed bottom-6 left-0 right-0 flex justify-center px-6 z-40">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsScanning(true)}
          className="w-full max-w-sm bg-[var(--color-brand-navy)] text-white rounded-2xl py-4 px-8 font-bold shadow-[0_8px_30px_rgba(15,33,55,0.3)] flex items-center justify-center space-x-3"
        >
          <QrCode className="w-6 h-6 text-[var(--color-brand-yellow)]" />
          <span className="text-lg">Scan QR Code</span>
        </motion.button>
      </div>

      {/* Scanner Modal */}
      <AnimatePresence>
        {isScanning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[var(--color-brand-navy)]/95 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-sm bg-white rounded-[2rem] overflow-hidden shadow-2xl border border-white/10"
            >
              <div className="p-5 bg-[var(--color-brand-navy)] text-white flex justify-between items-center border-b border-white/10">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-[var(--color-brand-yellow)]" />
                  Scan Restaurant QR
                </h3>
                <button onClick={() => setIsScanning(false)} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
              <div className="aspect-square w-full bg-black relative">
                <Scanner onScan={(result) => handleScan(result[0].rawValue)} />
                {/* Scanner overlay guides */}
                <div className="absolute inset-0 pointer-events-none border-[40px] border-black/40" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-[var(--color-brand-yellow)] rounded-2xl pointer-events-none" />
              </div>
              <div className="p-4 bg-white text-center">
                <p className="text-sm font-medium text-slate-500">Position the QR code within the frame</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
