require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Policy = require('../models/Policy');
const UserPolicy = require('../models/UserPolicy');
const Claim = require('../models/Claim');
const Lead = require('../models/Lead');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');

const connectDB = require('../config/db');

const seed = async () => {
  try {
    await connectDB();
    console.log('🌱 Starting seed process...\n');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Policy.deleteMany({}),
      UserPolicy.deleteMany({}),
      Claim.deleteMany({}),
      Lead.deleteMany({}),
      Payment.deleteMany({}),
      Notification.deleteMany({})
    ]);
    console.log('🗑️  Cleared existing data');

    // Create Users
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@insureflow.com',
        password: 'admin123',
        role: 'admin',
        phone: '+91 9876543210',
        isVerified: true,
        avatar: '',
        occupation: 'System Administrator'
      },
      {
        name: 'Rahul Sharma',
        email: 'agent@insureflow.com',
        password: 'agent123',
        role: 'agent',
        phone: '+91 9876543211',
        isVerified: true,
        occupation: 'Insurance Agent',
        address: { city: 'Mumbai', state: 'Maharashtra', country: 'India' }
      },
      {
        name: 'Priya Patel',
        email: 'agent2@insureflow.com',
        password: 'agent123',
        role: 'agent',
        phone: '+91 9876543215',
        isVerified: true,
        occupation: 'Senior Insurance Agent',
        address: { city: 'Delhi', state: 'Delhi', country: 'India' }
      },
      {
        name: 'Amit Kumar',
        email: 'customer@insureflow.com',
        password: 'customer123',
        role: 'customer',
        phone: '+91 9876543212',
        dateOfBirth: new Date('1990-05-15'),
        income: 800000,
        occupation: 'Software Engineer',
        riskProfile: 'medium',
        isVerified: true,
        address: { city: 'Bangalore', state: 'Karnataka', country: 'India' }
      },
      {
        name: 'Sneha Reddy',
        email: 'customer2@insureflow.com',
        password: 'customer123',
        role: 'customer',
        phone: '+91 9876543213',
        dateOfBirth: new Date('1985-11-20'),
        income: 1200000,
        occupation: 'Doctor',
        riskProfile: 'low',
        isVerified: true,
        address: { city: 'Hyderabad', state: 'Telangana', country: 'India' }
      },
      {
        name: 'Vikram Singh',
        email: 'customer3@insureflow.com',
        password: 'customer123',
        role: 'customer',
        phone: '+91 9876543214',
        dateOfBirth: new Date('1978-03-10'),
        income: 500000,
        occupation: 'Teacher',
        riskProfile: 'high',
        isVerified: true,
        address: { city: 'Jaipur', state: 'Rajasthan', country: 'India' }
      }
    ]);
    console.log(`✅ Created ${users.length} users`);

    const admin = users[0];
    const agent1 = users[1];
    const agent2 = users[2];
    const customer1 = users[3];
    const customer2 = users[4];
    const customer3 = users[5];

    // Create Policies
    const policies = await Policy.create([
      {
        name: 'HealthShield Plus',
        category: 'Health',
        description: 'Comprehensive health insurance covering hospitalization, surgery, and critical illness. Includes cashless treatment at 5000+ hospitals nationwide with no room rent capping.',
        shortDescription: 'Complete health coverage with cashless treatment',
        features: ['Cashless hospitalization', 'No room rent capping', 'Pre & post hospitalization', 'Day care procedures', 'Annual health checkup', 'Maternity cover', 'Ambulance charges'],
        premium: { baseAmount: 1500, frequency: 'monthly' },
        coverage: 1000000,
        duration: 12,
        minAge: 18,
        maxAge: 65,
        provider: 'InsureFlow Health',
        icon: 'heart-pulse',
        color: '#EF4444',
        popularity: 85,
        rating: 4.8,
        createdBy: admin._id
      },
      {
        name: 'LifeGuard Premium',
        category: 'Life',
        description: 'Term life insurance with comprehensive coverage for your family financial security. Provides guaranteed sum assured with optional riders for accidental death and critical illness.',
        shortDescription: 'Secure your family\'s financial future',
        features: ['Guaranteed sum assured', 'Tax benefits u/s 80C', 'Accidental death benefit', 'Critical illness rider', 'Premium waiver on disability', 'Flexible payout options'],
        premium: { baseAmount: 2000, frequency: 'monthly' },
        coverage: 5000000,
        duration: 240,
        minAge: 21,
        maxAge: 60,
        provider: 'InsureFlow Life',
        icon: 'shield',
        color: '#8B5CF6',
        popularity: 92,
        rating: 4.9,
        createdBy: admin._id
      },
      {
        name: 'AutoSecure 360°',
        category: 'Vehicle',
        description: 'Comprehensive motor insurance covering own damage, third-party liability, and personal accident. Includes roadside assistance and zero depreciation cover.',
        shortDescription: 'Complete protection for your vehicle',
        features: ['Own damage cover', 'Third-party liability', 'Zero depreciation', 'Roadside assistance 24/7', 'Engine protection', 'NCB protection', 'Passenger cover'],
        premium: { baseAmount: 800, frequency: 'monthly' },
        coverage: 500000,
        duration: 12,
        minAge: 18,
        maxAge: 70,
        provider: 'InsureFlow Motor',
        icon: 'car',
        color: '#3B82F6',
        popularity: 78,
        rating: 4.6,
        createdBy: admin._id
      },
      {
        name: 'HomeGuard Elite',
        category: 'Property',
        description: 'Protect your most valuable asset with comprehensive home insurance covering structure, contents, and liability. Includes natural disaster and theft coverage.',
        shortDescription: 'Shield your home from all risks',
        features: ['Structure coverage', 'Contents coverage', 'Natural disaster', 'Theft & burglary', 'Liability protection', 'Temporary accommodation', 'Domestic help cover'],
        premium: { baseAmount: 1200, frequency: 'monthly' },
        coverage: 3000000,
        duration: 12,
        minAge: 21,
        maxAge: 70,
        provider: 'InsureFlow Property',
        icon: 'home',
        color: '#10B981',
        popularity: 65,
        rating: 4.5,
        createdBy: admin._id
      },
      {
        name: 'TravelEase Worldwide',
        category: 'Travel',
        description: 'International travel insurance covering medical emergencies, trip cancellation, baggage loss, and personal liability across 180+ countries worldwide.',
        shortDescription: 'Travel worry-free anywhere in the world',
        features: ['Medical emergency abroad', 'Trip cancellation', 'Baggage loss/delay', 'Flight delay cover', 'Personal liability', 'Adventure sports', 'COVID-19 cover'],
        premium: { baseAmount: 500, frequency: 'monthly' },
        coverage: 2000000,
        duration: 12,
        minAge: 18,
        maxAge: 70,
        provider: 'InsureFlow Travel',
        icon: 'plane',
        color: '#F59E0B',
        popularity: 60,
        rating: 4.4,
        createdBy: admin._id
      },
      {
        name: 'HealthShield Basic',
        category: 'Health',
        description: 'Affordable health insurance plan for individuals and families. Covers hospitalization, surgery, and basic medical expenses with a wide hospital network.',
        shortDescription: 'Affordable health coverage for everyone',
        features: ['Hospitalization cover', 'Surgery coverage', 'Ambulance charges', 'Day care procedures', 'Pre-existing disease after 2 years'],
        premium: { baseAmount: 800, frequency: 'monthly' },
        coverage: 300000,
        duration: 12,
        minAge: 18,
        maxAge: 60,
        provider: 'InsureFlow Health',
        icon: 'heart-pulse',
        color: '#EF4444',
        popularity: 70,
        rating: 4.3,
        createdBy: admin._id
      },
      {
        name: 'LifeGuard Basic',
        category: 'Life',
        description: 'Simple and affordable term life insurance plan. Provides financial security to your family at a low premium cost with easy claim settlement.',
        shortDescription: 'Basic life protection at best price',
        features: ['Term life cover', 'Tax benefits u/s 80C', 'Easy claim settlement', 'Flexible tenure', 'Online management'],
        premium: { baseAmount: 1000, frequency: 'monthly' },
        coverage: 2500000,
        duration: 120,
        minAge: 21,
        maxAge: 55,
        provider: 'InsureFlow Life',
        icon: 'shield',
        color: '#8B5CF6',
        popularity: 55,
        rating: 4.2,
        createdBy: admin._id
      },
      {
        name: 'CyberShield Pro',
        category: 'Property',
        description: 'Digital protection insurance covering cyber fraud, identity theft, social media liability, and online financial losses. Essential for the digital age.',
        shortDescription: 'Protect against cyber threats & fraud',
        features: ['Cyber fraud cover', 'Identity theft protection', 'Social media liability', 'Phishing attack cover', 'Data breach protection', 'Online shopping fraud'],
        premium: { baseAmount: 600, frequency: 'monthly' },
        coverage: 500000,
        duration: 12,
        minAge: 18,
        maxAge: 65,
        provider: 'InsureFlow Digital',
        icon: 'laptop',
        color: '#06B6D4',
        popularity: 45,
        rating: 4.7,
        createdBy: admin._id
      }
    ]);
    console.log(`✅ Created ${policies.length} policies`);

    // Create User Policies (purchases)
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const endDate1 = new Date();
    endDate1.setMonth(endDate1.getMonth() + 12);
    const endDate2 = new Date();
    endDate2.setMonth(endDate2.getMonth() + 24);

    const userPolicies = await UserPolicy.create([
      {
        userId: customer1._id,
        policyId: policies[0]._id, // HealthShield Plus
        agentId: agent1._id,
        status: 'active',
        premiumAmount: 1500,
        premiumFrequency: 'monthly',
        nextPremiumDate: nextMonth,
        startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        endDate: endDate1,
        coverageAmount: 1000000,
        paymentHistory: [
          { amount: 1500, date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), transactionId: 'TXN-SEED-001', status: 'completed' },
          { amount: 1500, date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), transactionId: 'TXN-SEED-002', status: 'completed' },
          { amount: 1500, date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), transactionId: 'TXN-SEED-003', status: 'completed' }
        ]
      },
      {
        userId: customer1._id,
        policyId: policies[2]._id, // AutoSecure
        agentId: agent1._id,
        status: 'active',
        premiumAmount: 800,
        premiumFrequency: 'monthly',
        nextPremiumDate: nextMonth,
        startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        endDate: endDate1,
        coverageAmount: 500000,
        paymentHistory: [
          { amount: 800, date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), transactionId: 'TXN-SEED-004', status: 'completed' },
          { amount: 800, date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), transactionId: 'TXN-SEED-005', status: 'completed' }
        ]
      },
      {
        userId: customer2._id,
        policyId: policies[1]._id, // LifeGuard
        agentId: agent1._id,
        status: 'active',
        premiumAmount: 2000,
        premiumFrequency: 'monthly',
        nextPremiumDate: nextMonth,
        startDate: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
        endDate: endDate2,
        coverageAmount: 5000000,
        paymentHistory: [
          { amount: 2000, date: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000), transactionId: 'TXN-SEED-006', status: 'completed' }
        ]
      },
      {
        userId: customer2._id,
        policyId: policies[3]._id, // HomeGuard
        agentId: agent2._id,
        status: 'active',
        premiumAmount: 1200,
        premiumFrequency: 'monthly',
        nextPremiumDate: nextMonth,
        startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
        endDate: endDate1,
        coverageAmount: 3000000
      },
      {
        userId: customer3._id,
        policyId: policies[5]._id, // HealthShield Basic
        agentId: agent2._id,
        status: 'active',
        premiumAmount: 800,
        premiumFrequency: 'monthly',
        nextPremiumDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // Due soon
        startDate: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000),
        endDate: endDate1,
        coverageAmount: 300000
      }
    ]);
    console.log(`✅ Created ${userPolicies.length} user policies`);

    // Create Claims
    const claims = await Claim.create([
      {
        userPolicyId: userPolicies[0]._id,
        userId: customer1._id,
        claimType: 'hospitalization',
        description: 'Hospitalized for 3 days due to dengue fever at Apollo Hospital, Mumbai. Total bill amount ₹85,000.',
        amount: 85000,
        status: 'approved',
        reviewedBy: admin._id,
        reviewNotes: 'Claim verified. Hospital bills and diagnosis reports are in order.',
        approvedAmount: 82000,
        submittedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        resolvedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        timeline: [
          { status: 'submitted', note: 'Claim submitted for review', date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000) },
          { status: 'under_review', note: 'Claim under review by medical team', date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) },
          { status: 'approved', note: 'Claim approved for ₹82,000', date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) }
        ]
      },
      {
        userPolicyId: userPolicies[1]._id,
        userId: customer1._id,
        claimType: 'accident',
        description: 'Minor car accident. Rear bumper damaged. Estimate from authorized service center: ₹35,000.',
        amount: 35000,
        status: 'under_review',
        submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        timeline: [
          { status: 'submitted', note: 'Claim submitted', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
          { status: 'under_review', note: 'Surveyor assigned. Inspection scheduled.', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) }
        ]
      },
      {
        userPolicyId: userPolicies[4]._id,
        userId: customer3._id,
        claimType: 'hospitalization',
        description: 'Emergency treatment for chest pain at Fortis Hospital. ECG and blood tests performed.',
        amount: 15000,
        status: 'submitted',
        submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        timeline: [
          { status: 'submitted', note: 'Claim submitted for review', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) }
        ]
      }
    ]);
    console.log(`✅ Created ${claims.length} claims`);

    // Create Leads for agents
    const leads = await Lead.create([
      {
        agentId: agent1._id,
        name: 'Deepak Verma',
        email: 'deepak@email.com',
        phone: '+91 9123456789',
        source: 'referral',
        status: 'interested',
        priority: 'high',
        policyInterest: 'Health Insurance',
        estimatedValue: 18000,
        followUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        notes: [{ content: 'Referred by Amit Kumar. Looking for family health insurance.', createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }]
      },
      {
        agentId: agent1._id,
        name: 'Anita Desai',
        email: 'anita@email.com',
        phone: '+91 9123456790',
        source: 'website',
        status: 'contacted',
        priority: 'medium',
        policyInterest: 'Life Insurance',
        estimatedValue: 24000,
        followUpDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        notes: [{ content: 'Filled inquiry form on website. Interested in term plan.', createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) }]
      },
      {
        agentId: agent1._id,
        name: 'Ravi Teja',
        email: 'ravi@email.com',
        phone: '+91 9123456791',
        source: 'cold_call',
        status: 'new',
        priority: 'low',
        policyInterest: 'Vehicle Insurance',
        estimatedValue: 9600
      },
      {
        agentId: agent1._id,
        name: 'Meera Nair',
        email: 'meera@email.com',
        phone: '+91 9123456792',
        source: 'social_media',
        status: 'converted',
        priority: 'high',
        policyInterest: 'Health Insurance',
        estimatedValue: 18000,
        convertedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        notes: [
          { content: 'Reached out via Instagram DM.', createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
          { content: 'Purchased HealthShield Plus plan.', createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) }
        ]
      },
      {
        agentId: agent1._id,
        name: 'Karthik Iyer',
        email: 'karthik@email.com',
        phone: '+91 9123456793',
        source: 'walk_in',
        status: 'negotiation',
        priority: 'high',
        policyInterest: 'Property Insurance',
        estimatedValue: 14400,
        followUpDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        notes: [{ content: 'Walked into office. Interested in HomeGuard Elite. Needs family discussion.', createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) }]
      }
    ]);
    console.log(`✅ Created ${leads.length} leads`);

    // Create Payments
    const payments = await Payment.create([
      { userId: customer1._id, userPolicyId: userPolicies[0]._id, amount: 1500, method: 'card', status: 'completed', cardLast4: '4242', receiptEmail: customer1.email, description: 'HealthShield Plus - Monthly premium' },
      { userId: customer1._id, userPolicyId: userPolicies[1]._id, amount: 800, method: 'upi', status: 'completed', description: 'AutoSecure 360° - Monthly premium' },
      { userId: customer2._id, userPolicyId: userPolicies[2]._id, amount: 2000, method: 'card', status: 'completed', cardLast4: '8888', receiptEmail: customer2.email, description: 'LifeGuard Premium - Monthly premium' },
      { userId: customer2._id, userPolicyId: userPolicies[3]._id, amount: 1200, method: 'netbanking', status: 'completed', description: 'HomeGuard Elite - Monthly premium' },
      { userId: customer3._id, userPolicyId: userPolicies[4]._id, amount: 800, method: 'wallet', status: 'completed', description: 'HealthShield Basic - Monthly premium' }
    ]);
    console.log(`✅ Created ${payments.length} payments`);

    // Create Notifications
    const notifications = await Notification.create([
      { userId: customer1._id, title: 'Welcome to InsureFlow! 🎉', message: 'Hello Amit, welcome to InsureFlow. Explore our policies tailored just for you.', type: 'welcome', icon: 'sparkles' },
      { userId: customer1._id, title: 'Claim Approved ✅', message: 'Your claim CLM-SEED-001 for ₹82,000 has been approved.', type: 'claim_update', icon: 'check-circle' },
      { userId: customer1._id, title: 'Premium Due Soon', message: 'Your HealthShield Plus premium of ₹1,500 is due in 7 days.', type: 'premium_due', icon: 'alert-circle' },
      { userId: customer2._id, title: 'Welcome to InsureFlow! 🎉', message: 'Hello Sneha, welcome to InsureFlow!', type: 'welcome', icon: 'sparkles' },
      { userId: customer3._id, title: 'Premium Due Tomorrow! ⚠️', message: 'Your HealthShield Basic premium of ₹800 is due tomorrow. Pay now to avoid lapse.', type: 'premium_due', icon: 'alert-triangle', isRead: false },
      { userId: agent1._id, title: 'New Lead Assigned', message: 'A new lead "Deepak Verma" has been added to your pipeline.', type: 'lead', icon: 'user-plus' },
      { userId: admin._id, title: 'System Report Ready', message: 'Monthly analytics report for March 2026 is now available.', type: 'system', icon: 'bar-chart' }
    ]);
    console.log(`✅ Created ${notifications.length} notifications`);

    console.log('\n✅ Seed completed successfully!\n');
    console.log('📧 Login Credentials:');
    console.log('─────────────────────────────────');
    console.log('Admin:    admin@insureflow.com / admin123');
    console.log('Agent:    agent@insureflow.com / agent123');
    console.log('Customer: customer@insureflow.com / customer123');
    console.log('─────────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seed();
