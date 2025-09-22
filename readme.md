# QR Payment System

A simple, functional QR-based table payment system built with Next.js, Supabase, and TypeScript. This demo provides a complete foundation that can be handed over to professional developers for production deployment.

## 🌟 Features

- **Admin Panel**: Manage tables, generate QR codes, view reports
- **Staff Panel**: Add/remove order items, manage table orders
- **Customer Payment**: Scan QR codes to view bills and pay
- **Real-time Data**: Powered by Supabase with PostgreSQL
- **Mock Payments**: Simulated payment processing for testing
- **Responsive Design**: Works on mobile and desktop

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- A Supabase account (free tier works fine)

### 1. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the database to be ready (2-3 minutes)
3. Go to Settings → API to find your project URL and keys
4. Go to SQL Editor and run the contents of `db/schema.sql`
5. Run the contents of `db/seed.sql` to add demo data

### 2. Clone and Install

```bash
git clone <your-repo>
cd qr-payment-system
npm install
```

### 3. Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
APP_BASE_URL=http://localhost:3000
ADMIN_BASE_URL=http://localhost:3000
```

### 4. Create Admin User

1. Start the development server: `npm run dev`
2. Go to http://localhost:3000/admin
3. Try to sign up with an email/password
4. Go to your Supabase dashboard → Authentication → Users
5. Copy the user ID
6. Go to SQL Editor and run:

```sql
INSERT INTO user_profiles (id, business_id, role, email, full_name) 
VALUES ('your-copied-user-id', '550e8400-e29b-41d4-a716-446655440000', 'admin', 'your-email@example.com', 'Admin User');
```

### 5. Test the System

- **Admin Panel**: http://localhost:3000/admin
- **Staff Panel**: http://localhost:3000/staff  
- **Customer Demo**: http://localhost:3000/pay/11111111-2222-3333-4444-555555555551

## 📁 Project Structure

```
├── app/
│   ├── admin/                 # Admin panel pages
│   ├── staff/                 # Staff panel pages
│   ├── pay/[tableToken]/      # Customer payment page
│   ├── api/                   # API routes
│   └── globals.css            # Global styles
├── lib/
│   └── supabase.ts           # Supabase client & types
├── db/
│   ├── schema.sql            # Database schema
│   └── seed.sql              # Demo data
├── docs/
│   └── api.md                # API documentation
└── README.md
```

## 🗃️ Database Schema

- **business**: Restaurant/business info
- **tables**: Physical tables with QR tokens  
- **products**: Menu items
- **orders**: Customer orders
- **order_items**: Items within an order
- **payments**: Payment records
- **user_profiles**: Admin/staff user data

## 🔐 Authentication & Authorization

- Uses Supabase Auth for login/signup
- Row Level Security (RLS) policies protect data
- Admin users can manage everything
- Staff users have limited access to their business
- Customer pages are public (no auth required)

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Connect your repo to Vercel
3. Add environment variables in Vercel dashboard
4. Update `APP_BASE_URL` to your Vercel domain
5. Deploy!

### Configure Supabase for Production

1. Update RLS policies if needed
2. Set up email templates in Supabase Auth
3. Configure custom domain (optional)
4. Set up database backups

## 🔧 Development Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## 🐛 Common Issues

### QR Code Links Return 404

- Check that `APP_BASE_URL` in `.env.local` matches your development URL
- Ensure the table token exists in the database
- Verify the route file is at `app/pay/[tableToken]/page.tsx`

### Missing Environment Variables

```
Error: supabaseUrl is required
```

- Make sure `.env.local` exists and has the correct Supabase credentials
- Restart the development server after adding environment variables

### RLS (Row Level Security) Errors

```
new row violates row-level security policy
```

- Ensure you've created a user profile for your admin user
- Check that RLS policies match your user roles
- Use the Supabase SQL Editor to debug permissions

### Authentication Issues

- Make sure you've run the database schema first
- Create a user profile after signing up
- Check Supabase Auth settings (email confirmation, etc.)

### Supabase Connection Issues

- Verify your project URL and API keys
- Check that your Supabase project is not paused
- Ensure you're using the correct environment (.env.local for local development)

## 🎯 Production Considerations

This is a demo/MVP. For production, consider:

- **Real payment processing** (Stripe, PayPal, etc.)
- **Input validation and sanitization**
- **Rate limiting and security headers**  
- **Error logging and monitoring**
- **Database connection pooling**
- **Image optimization for QR codes**
- **Email notifications for orders**
- **Inventory management**
- **Multi-restaurant support**
- **Staff role permissions**

## 📚 Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Next.js API routes, Supabase
- **Database**: PostgreSQL (via Supabase)
- **Auth**: Supabase Auth
- **QR Codes**: qrcode library
- **Deployment**: Vercel + Supabase

## 🤝 Contributing

This is a demo project, but feel free to:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is for educational and demo purposes. Use at your own risk in production environments.

## 🆘 Support

For questions or issues:

1. Check the troubleshooting section above
2. Review the API documentation in `docs/api.md`
3. Check Supabase logs in your dashboard
4. Open an issue in the repository

---

**Happy coding!** 🎉