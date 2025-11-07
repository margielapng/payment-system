import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const seedUsers = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connection established');

    console.log('🗑️  Removing existing users...');
    await User.deleteMany({});

    console.log('👥 Creating sample users...');
    const users = [
      {
        fullName: 'Alex Carter',
        username: 'alexcarter',
        idNumber: '9203154800082',
        accountNumber: '1002003004',
        password: 'AlexPass@2025',
        role: 'customer',
        isActive: true,
      },
      {
        fullName: 'Morgan Lee',
        username: 'morganlee',
        idNumber: '8907125900073',
        accountNumber: '4003002001',
        password: 'MorganEmp#321',
        role: 'employee',
        isActive: true,
      },
      {
        fullName: 'Taylor Brooks',
        username: 'taylorbrooks',
        idNumber: '9506247800091',
        accountNumber: '7788990011',
        password: 'TaylorCust$789',
        role: 'customer',
        isActive: true,
      },
      {
        fullName: 'Jordan Miles',
        username: 'jordanmiles',
        idNumber: '8811016600045',
        accountNumber: '5544332211',
        password: 'JordanSup!456',
        role: 'employee',
        isActive: true,
      },
    ];

    await User.create(users);

    console.log('\n✅ Sample users created successfully!\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('📋 TEST LOGIN DETAILS');
    console.log('═══════════════════════════════════════════════════════\n');

    console.log('👤 CUSTOMER ACCOUNTS:');
    console.log('─────────────────────────────────────────────────────');
    console.log('Account 1:');
    console.log('  Username: alexcarter');
    console.log('  Account Number: 1002003004');
    console.log('  Password: AlexPass@2025\n');
    console.log('Account 2:');
    console.log('  Username: taylorbrooks');
    console.log('  Account Number: 7788990011');
    console.log('  Password: TaylorCust$789\n');

    console.log('👨‍💼 EMPLOYEE ACCOUNTS:');
    console.log('─────────────────────────────────────────────────────');
    console.log('Account 1:');
    console.log('  Username: morganlee');
    console.log('  Account Number: 4003002001');
    console.log('  Password: MorganEmp#321\n');
    console.log('Account 2:');
    console.log('  Username: jordanmiles');
    console.log('  Account Number: 5544332211');
    console.log('  Password: JordanSup!456\n');

    console.log('═══════════════════════════════════════════════════════\n');

    console.log('🔒 PASSWORD RULES:');
    console.log('  • Minimum length: 8 characters');
    console.log('  • Include uppercase & lowercase letters');
    console.log('  • Include at least one number');
    console.log('  • Include at least one special character (@$!%*?&)\n');

    console.log('🛡️ SECURITY FEATURES:');
    console.log('  • Passwords hashed with bcrypt (12 salt rounds)');
    console.log('  • Account locks after 5 failed login attempts');
    console.log('  • JWT tokens expire after 24 hours');
    console.log('  • Input validated strictly via RegEx\n');

    console.log('🚀 GETTING STARTED:');
    console.log('  1. Run backend server: npm run dev');
    console.log('  2. Run frontend client: cd ../frontend && npm start');
    console.log('  3. Open http://localhost:3000');
    console.log('  4. Login using the credentials above\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to seed database:', error);
    process.exit(1);
  }
};

seedUsers();
