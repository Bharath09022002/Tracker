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

Replace `<username>` with your database username, `<password>` with the password, and add database name:

Final format:
```
mongodb+srv://notionos_user:YourPassword123@cluster0.xxxxx.mongodb.net/notion_os?retryWrites=true&w=majority
```

## Step 7: Create .env File

Create a file named `.env` in `d:\Trcaker\notion_os\server\` with this content:

```env
MONGODB_URI=mongodb+srv://your_username:your_password@cluster0.xxxxx.mongodb.net/notion_os?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password
PORT=5000
```

## Step 8: Test the Connection

```bash
cd d:\Trcaker\notion_os\server
npm start
```

You should see: **"✅ MongoDB Connected"**

## For Vercel Deployment

Add these environment variables in Vercel dashboard:
- `MONGODB_URI` - Your Atlas connection string
- `JWT_SECRET` - Your JWT secret key  
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE`, `EMAIL_USER`, `EMAIL_PASSWORD`
