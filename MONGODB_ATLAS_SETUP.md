# MongoDB Atlas Setup Guide

## Step 1: Create a MongoDB Atlas Account

1. Go to [https://www.mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register)
2. Sign up for a free account (no credit card required)
3. Verify your email address

## Step 2: Create a New Cluster

1. After logging in, click **"Build a Database"**
2. Choose **"M0 FREE"** tier (perfect for development)
3. Select a cloud provider (AWS, Google Cloud, or Azure)
4. Choose a region closest to you
5. Name your cluster (e.g., "NotionOS") or keep the default
6. Click **"Create"**
7. Wait 1-3 minutes for cluster to be created

## Step 3: Create a Database User

1. Click **"Database Access"** in the left sidebar under Security
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication method
4. Enter a username (e.g., `notionos_user`)
5. Click **"Autogenerate Secure Password"** (save this password!)
6. Under **"Database User Privileges"**, select **"Read and write to any database"**
7. Click **"Add User"**

**📋 IMPORTANT: Copy and save the password immediately!**

## Step 4: Whitelist Your IP Address

1. Click **"Network Access"** in the left sidebar under Security
2. Click **"Add IP Address"**
3. For development, click **"Allow Access from Anywhere"** (0.0.0.0/0)
   - This is okay for development but consider restricting in production
4. Click **"Confirm"**

## Step 5: Get Your Connection String

1. Go back to **"Database"** in the left sidebar
2. Click **"Connect"** on your cluster
3. Choose **"Connect your application"**
4. Select **"Driver: Node.js"** and **"Version: 4.1 or later"**
5. Copy the connection string

It will look like:
```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

## Step 6: Configure Your Application

1. Replace `<username>` with your database username
2. Replace `<password>` with the password you saved earlier
3. Add the database name after the `.net/` (e.g., `notion_os`)

Final connection string example:
```
mongodb+srv://notionos_user:YourPassword123@cluster0.xxxxx.mongodb.net/notion_os?retryWrites=true&w=majority
```

## Step 7: Update Your .env File

Create a `.env` file in both directories:
- `d:\Trcaker\notion_os\server\.env`

Add this line with YOUR connection string:
```env
MONGODB_URI=mongodb+srv://notionos_user:YourPassword123@cluster0.xxxxx.mongodb.net/notion_os?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_here_change_this
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password
```

## Step 8: Test the Connection

Run your server:
```bash
cd d:\Trcaker\notion_os\server
npm start
```

You should see: **"✅ MongoDB Connected"**

## Troubleshooting

**Error: "Authentication failed"**
- Check your username and password in the connection string
- Make sure you used the database user password, not your Atlas account password

**Error: "Connection timeout"**
- Check that your IP is whitelisted in Network Access
- Try allowing access from anywhere (0.0.0.0/0)

**Error: "Cannot connect to cluster"**
- Wait a few more minutes - cluster might still be provisioning
- Check your internet connection

## For Vercel Deployment

When deploying to Vercel, add the `MONGODB_URI` as an environment variable:
1. Go to your Vercel project settings
2. Navigate to **"Settings" → "Environment Variables"**
3. Add `MONGODB_URI` with your connection string
4. Add all other required environment variables (JWT_SECRET, EMAIL_*, etc.)

## Security Best Practices

✅ **DO:**
- Use strong passwords
- Rotate credentials regularly
- Use specific IP whitelisting in production
- Keep `.env` files in `.gitignore`

❌ **DON'T:**
- Commit `.env` files to Git
- Share your connection string publicly
- Use "Allow Access from Anywhere" in production
