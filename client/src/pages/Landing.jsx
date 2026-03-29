import { Link } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { useTheme } from '../store/ThemeContext';
import { motion } from 'framer-motion';
import {
  Shield, ArrowRight, Heart, Car, Home, Plane, Star,
  CheckCircle, Users, BarChart3, Zap, Sun, Moon, ChevronRight,
  ShieldCheck, TrendingUp, Headphones, Award
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }
  })
};

const Landing = () => {
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  const categories = [
    { icon: Heart, label: 'Health', color: 'from-red-400 to-rose-600', desc: 'Comprehensive medical coverage' },
    { icon: Shield, label: 'Life', color: 'from-purple-400 to-violet-600', desc: 'Protect your family future' },
    { icon: Car, label: 'Vehicle', color: 'from-blue-400 to-indigo-600', desc: '360° vehicle protection' },
    { icon: Home, label: 'Property', color: 'from-emerald-400 to-green-600', desc: 'Shield your assets' },
    { icon: Plane, label: 'Travel', color: 'from-amber-400 to-orange-600', desc: 'Travel worry-free' },
  ];

  const features = [
    { icon: ShieldCheck, title: 'Smart Recommendations', desc: 'AI-powered policy suggestions based on your profile, age, and risk assessment.' },
    { icon: TrendingUp, title: 'Real-time Analytics', desc: 'Track your policies, premiums, and claims with beautiful interactive dashboards.' },
    { icon: Headphones, title: 'Dedicated Support', desc: '24/7 customer support with dedicated insurance agents for personalized assistance.' },
    { icon: Award, title: 'Quick Claims', desc: 'File and track claims easily. Get faster approvals with our streamlined process.' },
  ];

  const stats = [
    { number: '50K+', label: 'Happy Customers' },
    { number: '₹500Cr', label: 'Claims Settled' },
    { number: '200+', label: 'Policies Available' },
    { number: '99%', label: 'Satisfaction Rate' },
  ];

  const testimonials = [
    { name: 'Priya Sharma', role: 'Business Owner', text: 'InsureFlow made it incredibly easy to find the right health insurance for my family. The AI recommendations were spot on!', rating: 5 },
    { name: 'Rajesh Kumar', role: 'Software Engineer', text: 'Best insurance platform I have ever used. The dashboard gives me complete visibility of all my policies in one place.', rating: 5 },
    { name: 'Anita Desai', role: 'Doctor', text: 'The claims process is so smooth. Filed a claim and got it approved within 48 hours. Highly recommended!', rating: 5 },
  ];

  return (
    <div className="min-h-screen gradient-bg-subtle overflow-hidden">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/70 dark:bg-surface-900/70 backdrop-blur-xl border-b border-surface-200/50 dark:border-surface-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">InsureFlow</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-surface-600 dark:text-surface-400 hover:text-primary-500 transition-colors">Features</a>
            <a href="#policies" className="text-sm font-medium text-surface-600 dark:text-surface-400 hover:text-primary-500 transition-colors">Policies</a>
            <a href="#testimonials" className="text-sm font-medium text-surface-600 dark:text-surface-400 hover:text-primary-500 transition-colors">Reviews</a>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-surface-600" />}
            </button>
            {user ? (
              <Link to="/dashboard" className="btn-primary text-sm py-2.5 px-5">
                Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-ghost text-sm hidden sm:flex">Sign In</Link>
                <Link to="/register" className="btn-primary text-sm py-2.5 px-5">
                  Get Started <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-primary-500/5 to-transparent rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium bg-primary-50 dark:bg-primary-950/50 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900 mb-6">
                <Zap className="w-4 h-4" /> AI-Powered Insurance Platform
              </span>
            </motion.div>

            <motion.h1
              className="text-4xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight text-surface-900 dark:text-white leading-[1.1] mb-6"
              variants={fadeUp} initial="hidden" animate="visible" custom={1}
            >
              Insurance Made{' '}
              <span className="gradient-text">Simple</span>
              <br />
              & Intelligent
            </motion.h1>

            <motion.p
              className="text-lg sm:text-xl text-surface-600 dark:text-surface-400 max-w-2xl mx-auto mb-10 leading-relaxed"
              variants={fadeUp} initial="hidden" animate="visible" custom={2}
            >
              Explore, compare, and purchase insurance policies with AI-powered recommendations.
              Manage everything from one beautiful dashboard.
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
              variants={fadeUp} initial="hidden" animate="visible" custom={3}
            >
              <Link to="/register" className="btn-primary text-base py-3.5 px-8 w-full sm:w-auto">
                Start Free Today <ArrowRight className="w-5 h-5" />
              </Link>
              <a href="#features" className="btn-secondary text-base py-3.5 px-8 w-full sm:w-auto">
                Explore Features
              </a>
            </motion.div>

            {/* Stats */}
            <motion.div
              className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-16 max-w-3xl mx-auto"
              variants={fadeUp} initial="hidden" animate="visible" custom={4}
            >
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl sm:text-3xl font-extrabold gradient-text">{stat.number}</p>
                  <p className="text-sm text-surface-500 mt-1">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Policy Categories */}
      <section id="policies" className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl sm:text-4xl font-bold dark:text-white mb-4">
              Insurance for <span className="gradient-text">Every Need</span>
            </h2>
            <p className="text-surface-500 text-lg max-w-2xl mx-auto">Choose from our comprehensive range of insurance products designed to protect what matters most.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.label}
                className="glass-card-hover p-6 text-center cursor-pointer group"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className={`w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <cat.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-base font-bold dark:text-white mb-1">{cat.label}</h3>
                <p className="text-xs text-surface-500">{cat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-white/50 dark:bg-surface-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl sm:text-4xl font-bold dark:text-white mb-4">
              Why Choose <span className="gradient-text">InsureFlow</span>?
            </h2>
            <p className="text-surface-500 text-lg">Built with cutting-edge technology for the best insurance experience.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feat, i) => (
              <motion.div
                key={feat.title}
                className="glass-card-hover p-8 flex gap-5"
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center flex-shrink-0">
                  <feat.icon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold dark:text-white mb-2">{feat.title}</h3>
                  <p className="text-surface-500 text-sm leading-relaxed">{feat.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl sm:text-4xl font-bold dark:text-white mb-4">
              Loved by <span className="gradient-text">Thousands</span>
            </h2>
            <p className="text-surface-500 text-lg">See what our customers have to say about their experience.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                className="glass-card p-8"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-surface-600 dark:text-surface-300 text-sm leading-relaxed mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white font-bold text-sm">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold dark:text-white">{t.name}</p>
                    <p className="text-xs text-surface-500">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="relative overflow-hidden rounded-3xl gradient-bg p-10 sm:p-16 text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="absolute inset-0 opacity-20">
              <div className="absolute -top-20 -right-20 w-60 h-60 bg-white rounded-full blur-3xl" />
              <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-white rounded-full blur-3xl" />
            </div>
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to Get Protected?
              </h2>
              <p className="text-lg text-white/80 mb-8 max-w-xl mx-auto">
                Join 50,000+ customers who trust InsureFlow for their insurance needs. Start in under 2 minutes.
              </p>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-8 py-4 text-base font-semibold text-primary-600 bg-white rounded-xl hover:bg-surface-50 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
              >
                Create Free Account <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-200 dark:border-surface-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold gradient-text">InsureFlow</span>
            </div>
            <p className="text-sm text-surface-500">© {new Date().getFullYear()} InsureFlow. All rights reserved. Built with ❤️</p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-sm text-surface-500 hover:text-primary-500 transition-colors">Privacy</a>
              <a href="#" className="text-sm text-surface-500 hover:text-primary-500 transition-colors">Terms</a>
              <a href="#" className="text-sm text-surface-500 hover:text-primary-500 transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
