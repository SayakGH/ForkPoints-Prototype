import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { 
  QrCode, Store, Coffee, Zap, TrendingUp, ShieldCheck, 
  Smartphone, Award, BarChart3, CheckCircle2, Star, 
  ArrowRight, PlayCircle, Check, Users, LayoutDashboard, Quote, ChevronRight
} from 'lucide-react';

export default function Landing() {
  const { loginWithGoogle, user, role } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState('');
  const [isCustomerLoading, setIsCustomerLoading] = useState(false);
  const [isOwnerLoading, setIsOwnerLoading] = useState(false);

  // If already logged in, redirect based on role
  React.useEffect(() => {
    if (user && role) {
      navigate(`/${role}`);
    }
  }, [user, role, navigate]);

  const handleCustomerLogin = async () => {
    if (isCustomerLoading || isOwnerLoading) return;
    setIsCustomerLoading(true);
    try {
      await loginWithGoogle('customer');
    } catch (error: any) {
      console.error(error);
      if (error.code !== 'auth/cancelled-popup-request' && error.code !== 'auth/popup-closed-by-user') {
        setError(error.message || 'Failed to login with Google');
      }
    } finally {
      setIsCustomerLoading(false);
    }
  };

  const handleOwnerLogin = async () => {
    if (isCustomerLoading || isOwnerLoading) return;
    setIsOwnerLoading(true);
    try {
      await loginWithGoogle('owner');
    } catch (error: any) {
      console.error(error);
      if (error.code !== 'auth/cancelled-popup-request' && error.code !== 'auth/popup-closed-by-user') {
        setError(error.message || 'Failed to login with Google');
      }
    } finally {
      setIsOwnerLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-[var(--color-brand-navy)] selection:bg-[var(--color-brand-teal)] selection:text-white overflow-x-hidden">
      
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-[var(--color-brand-navy)]/95 backdrop-blur-md z-50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-[var(--color-brand-yellow)] rounded-lg flex items-center justify-center">
              <QrCode className="w-5 h-5 text-[var(--color-brand-navy)]" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">ForkPoints</span>
          </div>
        </div>
      </nav>

      {/* SECTION 1: HERO */}
      <section className="pt-32 pb-16 md:pt-40 md:pb-24 px-6 text-center relative overflow-hidden bg-[var(--color-brand-navy)] text-white">
        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-[var(--color-brand-teal)]/20 rounded-full blur-3xl -z-10" />
        <div className="absolute top-40 right-10 w-64 h-64 bg-[var(--color-brand-yellow)]/20 rounded-full blur-3xl -z-10" />
        
        <div className="max-w-5xl mx-auto relative z-10">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-6 leading-[1.1]"
          >
            Turn First-Time Diners Into <span className="text-[var(--color-brand-yellow)]">Regulars</span>—Automatically
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg sm:text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            A QR-based loyalty system for restaurants. No apps, no hardware, no hassle.
          </motion.p>

          {error && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 text-red-500 font-medium bg-red-50 py-2 px-4 rounded-lg inline-block">
              {error}
            </motion.div>
          )}

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button 
              onClick={() => document.getElementById('login-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="w-full sm:w-auto bg-[var(--color-brand-yellow)] text-[var(--color-brand-navy)] px-8 py-4 rounded-full font-bold text-lg hover:bg-opacity-90 transition-all active:scale-95 shadow-lg flex items-center justify-center"
            >
              Get Started <ArrowRight className="ml-2 w-5 h-5" />
            </button>
            <button className="w-full sm:w-auto bg-white/10 border border-white/20 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/20 transition-all active:scale-95 shadow-sm flex items-center justify-center backdrop-blur-sm">
              <PlayCircle className="mr-2 w-5 h-5" /> Watch Demo
            </button>
          </motion.div>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 text-sm font-medium text-[var(--color-brand-teal)] flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[var(--color-brand-teal)]" /> Setup in under 1 minute • No credit card required
          </motion.p>
        </div>
      </section>

      {/* SECTION 10: TRUST / LOGOS */}
      <section className="py-8 md:py-10 border-y border-[var(--color-brand-teal)]/20 bg-[var(--color-brand-beige)]/50">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-xs md:text-sm font-bold text-[var(--color-brand-teal)] uppercase tracking-widest mb-6">Trusted by modern food businesses</p>
          <div className="flex flex-wrap justify-center gap-6 md:gap-16 opacity-60 grayscale">
            <div className="flex items-center gap-2 font-bold text-lg md:text-xl"><Coffee className="w-5 h-5 md:w-6 md:h-6"/> Brew & Co.</div>
            <div className="flex items-center gap-2 font-bold text-lg md:text-xl"><Store className="w-5 h-5 md:w-6 md:h-6"/> The Daily Catch</div>
            <div className="flex items-center gap-2 font-bold text-lg md:text-xl"><Star className="w-5 h-5 md:w-6 md:h-6"/> Burger Joint</div>
            <div className="flex items-center gap-2 font-bold text-lg md:text-xl"><Zap className="w-5 h-5 md:w-6 md:h-6"/> Fast Bowls</div>
          </div>
        </div>
      </section>

      {/* SECTION 2: HOW IT WORKS */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--color-brand-navy)] mb-4">How It Works</h2>
            <p className="text-base md:text-lg text-[var(--color-brand-navy)]/70 max-w-2xl mx-auto">A seamless experience for both you and your customers.</p>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 relative">
            {/* Connecting line for desktop */}
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-[var(--color-brand-teal)]/20 -z-10 -translate-y-1/2" />
            
            {[
              { icon: Smartphone, title: "1. Customer Scans QR", desc: "No app download required. Opens instantly in their browser." },
              { icon: QrCode, title: "2. Requests Points", desc: "Simple one-tap request after dining or making a purchase." },
              { icon: ShieldCheck, title: "3. Business Approves", desc: "Approve requests from your dashboard. Full control prevents fraud." },
              { icon: TrendingUp, title: "4. Customer Levels Up", desc: "Gamified tiers encourage repeat visits and higher spending." }
            ].map((step, i) => (
              <div key={i} className="bg-white border border-[var(--color-brand-teal)]/20 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow relative">
                <div className="w-12 h-12 bg-[var(--color-brand-beige)] rounded-2xl flex items-center justify-center mb-6 border border-[var(--color-brand-yellow)]/30">
                  <step.icon className="w-6 h-6 text-[var(--color-brand-navy)]" />
                </div>
                <h3 className="text-lg md:text-xl font-bold text-[var(--color-brand-navy)] mb-2">{step.title}</h3>
                <p className="text-sm md:text-base text-[var(--color-brand-navy)]/70 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: VALUE PROPOSITIONS */}
      <section className="py-16 md:py-24 bg-[var(--color-brand-beige)]/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
            <div className="space-y-8 md:space-y-12">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-[var(--color-brand-navy)] mb-4 md:mb-6 leading-tight">Everything you need to build a loyal customer base.</h2>
                <p className="text-base md:text-lg text-[var(--color-brand-navy)]/70">ForkPoints is designed to be frictionless. We removed all the barriers that make traditional loyalty programs fail.</p>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-6 md:gap-8">
                <div>
                  <div className="w-10 h-10 bg-[var(--color-brand-teal)]/10 rounded-xl flex items-center justify-center mb-4">
                    <Zap className="w-5 h-5 text-[var(--color-brand-teal)]" />
                  </div>
                  <h4 className="font-bold text-[var(--color-brand-navy)] mb-2">Setup in Minutes</h4>
                  <p className="text-[var(--color-brand-navy)]/70 text-sm">No integrations, no tech skills needed. Print your QR and start.</p>
                </div>
                <div>
                  <div className="w-10 h-10 bg-[var(--color-brand-yellow)]/20 rounded-xl flex items-center justify-center mb-4">
                    <Users className="w-5 h-5 text-[var(--color-brand-yellow)]" />
                  </div>
                  <h4 className="font-bold text-[var(--color-brand-navy)] mb-2">Boost Retention</h4>
                  <p className="text-[var(--color-brand-navy)]/70 text-sm">Gamified system increases repeat visits and engagement.</p>
                </div>
                <div>
                  <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center mb-4">
                    <ShieldCheck className="w-5 h-5 text-red-600" />
                  </div>
                  <h4 className="font-bold text-[var(--color-brand-navy)] mb-2">Zero Fraud</h4>
                  <p className="text-[var(--color-brand-navy)]/70 text-sm">All points are approved manually by the business.</p>
                </div>
                <div>
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                    <Smartphone className="w-5 h-5 text-blue-600" />
                  </div>
                  <h4 className="font-bold text-[var(--color-brand-navy)] mb-2">No App Required</h4>
                  <p className="text-[var(--color-brand-navy)]/70 text-sm">Works instantly on any smartphone browser.</p>
                </div>
              </div>
            </div>
            
            {/* SECTION 7: DASHBOARD PREVIEW */}
            <div className="relative mt-8 md:mt-0">
              <div className="absolute inset-0 bg-gradient-to-tr from-[var(--color-brand-teal)] to-[var(--color-brand-navy)] rounded-[2.5rem] transform rotate-3 scale-105 opacity-20 blur-lg" />
              <div className="bg-white border border-[var(--color-brand-teal)]/20 rounded-[2.5rem] p-6 md:p-8 shadow-2xl relative z-10">
                <div className="flex items-center justify-between mb-6 md:mb-8 border-b border-[var(--color-brand-teal)]/10 pb-4">
                  <div className="flex items-center gap-3">
                    <LayoutDashboard className="w-6 h-6 text-[var(--color-brand-navy)]" />
                    <h3 className="font-bold text-base md:text-lg">Owner Dashboard</h3>
                  </div>
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full">Live</span>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-[var(--color-brand-beige)]/30 p-3 md:p-4 rounded-2xl flex justify-between items-center border border-[var(--color-brand-teal)]/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[var(--color-brand-yellow)]/20 rounded-full flex items-center justify-center font-bold text-[var(--color-brand-navy)]">S</div>
                      <div>
                        <p className="font-bold text-sm">Sarah Jenkins</p>
                        <p className="text-xs text-[var(--color-brand-teal)]">Requested 1 point</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100">✕</button>
                      <button className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-100">✓</button>
                    </div>
                  </div>
                  
                  <div className="bg-[var(--color-brand-beige)]/30 p-3 md:p-4 rounded-2xl flex justify-between items-center border border-[var(--color-brand-teal)]/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[var(--color-brand-teal)]/20 rounded-full flex items-center justify-center font-bold text-[var(--color-brand-navy)]">M</div>
                      <div>
                        <p className="font-bold text-sm">Mike Ross</p>
                        <p className="text-xs text-[var(--color-brand-teal)]">Requested 1 point</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100">✕</button>
                      <button className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-100">✓</button>
                    </div>
                  </div>
                </div>
                
                <p className="text-center text-xs md:text-sm text-[var(--color-brand-teal)] mt-6 font-medium">Control everything from one simple dashboard.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: GAMIFICATION & SECTION 5: BENEFITS */}
      <section className="py-16 md:py-24 bg-[var(--color-brand-navy)] text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--color-brand-teal)] rounded-full mix-blend-screen filter blur-[100px] opacity-20" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[var(--color-brand-yellow)] rounded-full mix-blend-screen filter blur-[100px] opacity-10" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 md:mb-6">Turn Dining Into a Game Customers Want to Win</h2>
            <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto">
              Customers earn points, unlock levels, and receive rewards. This creates a habit loop that drives repeat visits.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 md:gap-8 mb-12 md:mb-20">
            {['Newbie', 'Regular', 'Foodie', 'VIP', 'Elite', 'Legend'].map((tier, i) => (
              <div key={tier} className="flex items-center">
                <div className={`px-4 py-2 md:px-6 md:py-3 rounded-2xl font-bold text-xs md:text-base border ${
                  i === 5 ? 'bg-[var(--color-brand-yellow)] text-[var(--color-brand-navy)] border-[var(--color-brand-yellow)] shadow-[0_0_20px_rgba(255,197,112,0.4)]' : 
                  'bg-white/10 border-white/20 text-white backdrop-blur-sm'
                }`}>
                  {tier}
                </div>
                {i < 5 && <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-slate-500 mx-1 md:mx-4 hidden sm:block" />}
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 border-t border-white/10 pt-12 md:pt-16">
            {[
              "Increase repeat visits",
              "Improve customer retention",
              "Boost average order value",
              "Reduce reliance on discounts"
            ].map((benefit, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[var(--color-brand-teal)]/20 flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4 text-[var(--color-brand-teal)]" />
                </div>
                <span className="font-medium text-sm md:text-base">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: TARGET AUDIENCE & SECTION 8: SOCIAL PROOF */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 md:gap-16">
            <div>
              <h2 className="text-3xl font-bold text-[var(--color-brand-navy)] mb-4 md:mb-6">Perfect for modern food businesses</h2>
              <p className="text-base md:text-lg text-[var(--color-brand-navy)]/70 mb-8">Whether you run a cozy local café or a bustling casual dining spot, ForkPoints adapts to your needs.</p>
              
              <div className="grid grid-cols-2 gap-3 md:gap-4">
                {['Cafés', 'Casual Dining', 'Cloud Kitchens', 'Dessert Shops', 'Food Trucks', 'Bakeries'].map(type => (
                  <div key={type} className="flex items-center gap-2 bg-[var(--color-brand-beige)]/30 p-3 rounded-xl border border-[var(--color-brand-teal)]/20">
                    <Store className="w-4 h-4 text-[var(--color-brand-teal)]" />
                    <span className="font-medium text-xs md:text-sm text-[var(--color-brand-navy)]">{type}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[var(--color-brand-beige)]/50 rounded-3xl p-6 md:p-8 border border-[var(--color-brand-teal)]/20 relative shadow-sm">
              <Quote className="absolute top-4 right-4 md:top-6 md:right-6 w-8 h-8 md:w-12 md:h-12 text-[var(--color-brand-yellow)]/40" />
              <div className="flex gap-1 mb-4 md:mb-6">
                {[1,2,3,4,5].map(star => <Star key={star} className="w-4 h-4 md:w-5 md:h-5 fill-[var(--color-brand-yellow)] text-[var(--color-brand-yellow)]" />)}
              </div>
              <p className="text-lg md:text-xl text-[var(--color-brand-navy)] font-medium italic mb-6 md:mb-8 leading-relaxed">
                "Since switching to ForkPoints, our repeat customer rate has jumped by 40%. Customers love seeing their level go up, and we love not dealing with punch cards or expensive POS integrations."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-full overflow-hidden border border-[var(--color-brand-teal)]/20">
                  <img src="https://picsum.photos/seed/owner/100/100" alt="Owner" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="font-bold text-sm md:text-base text-[var(--color-brand-navy)]">David Chen</p>
                  <p className="text-xs md:text-sm text-[var(--color-brand-teal)]">Owner, The Daily Catch</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11 & 12: FINAL CTA & USER SPLIT */}
      <section id="login-section" className="py-16 md:py-24 bg-[var(--color-brand-beige)]/30 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="bg-[var(--color-brand-navy)] rounded-[2rem] md:rounded-[3rem] p-8 md:p-16 text-center shadow-2xl relative overflow-hidden">
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-brand-teal)] rounded-full mix-blend-screen filter blur-[80px] opacity-30" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-[var(--color-brand-yellow)] rounded-full mix-blend-screen filter blur-[80px] opacity-20" />
            
            <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 md:mb-6 leading-tight">
                Ready to Turn Your Customers Into Regulars?
              </h2>
              <p className="text-base md:text-xl text-slate-300 mb-8 md:mb-12 max-w-2xl mx-auto">
                Join hundreds of restaurants using ForkPoints to drive repeat business.
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center gap-4 max-w-xl mx-auto">
                <button
                  onClick={handleOwnerLogin}
                  disabled={isOwnerLoading}
                  className="flex-1 flex items-center justify-center space-x-3 bg-[var(--color-brand-yellow)] text-[var(--color-brand-navy)] rounded-2xl py-4 md:py-5 font-bold text-base md:text-lg hover:bg-opacity-90 transition-all active:scale-95 shadow-lg"
                >
                  <Store className="w-5 h-5 md:w-6 md:h-6" />
                  <span>I Own a Restaurant</span>
                </button>
                
                <button
                  onClick={handleCustomerLogin}
                  disabled={isCustomerLoading}
                  className="flex-1 flex items-center justify-center space-x-3 bg-white/10 border border-white/20 text-white rounded-2xl py-4 md:py-5 font-bold text-base md:text-lg hover:bg-white/20 transition-all active:scale-95 backdrop-blur-sm"
                >
                  <Coffee className="w-5 h-5 md:w-6 md:h-6" />
                  <span>I'm a Customer</span>
                </button>
              </div>
              
              <div className="mt-8 md:mt-10 flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-6 text-xs md:text-sm font-medium text-slate-300">
                <span className="flex items-center justify-center gap-2"><CheckCircle2 className="w-4 h-4 text-[var(--color-brand-teal)]" /> No hardware required</span>
                <span className="flex items-center justify-center gap-2"><CheckCircle2 className="w-4 h-4 text-[var(--color-brand-teal)]" /> No app downloads</span>
                <span className="flex items-center justify-center gap-2"><CheckCircle2 className="w-4 h-4 text-[var(--color-brand-teal)]" /> Secure and reliable</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[var(--color-brand-navy)] py-8 md:py-12 border-t border-[var(--color-brand-teal)]/20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 md:gap-6">
          <div className="flex items-center space-x-2">
            <QrCode className="w-6 h-6 text-[var(--color-brand-yellow)]" />
            <span className="font-bold text-xl tracking-tight text-white">ForkPoints</span>
          </div>
          <p className="text-white/60 text-xs md:text-sm text-center">© {new Date().getFullYear()} ForkPoints. All rights reserved.</p>
          <div className="flex gap-4 md:gap-6 text-xs md:text-sm font-medium text-white/60">
            <a href="#" className="hover:text-[var(--color-brand-yellow)] transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-[var(--color-brand-yellow)] transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
