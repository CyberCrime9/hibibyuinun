# Requirements Document

## 1. Application Overview

**Application Name:** Neo Recovery

**Description:** A full-stack fund recovery service platform that helps scam victims recover their money. The platform provides case submission, investigation tracking, fund recovery services, and portfolio management where recovered funds are traded on behalf of users to generate additional profits. The platform features live cryptocurrency price tracking, automated simulated trading, and flexible deposit methods including cryptocurrency wallets and guided gift card submissions.

---

## 2. Users and Usage Scenarios

**Target Users:**
- Scam victims seeking fund recovery assistance
- Users tracking their recovery case progress
- Users monitoring trading performance of recovered funds
- Platform administrators managing cases, users, and deposit approvals

**Core Usage Scenarios:**
- Submit and track fund recovery cases
- View recovered amounts and trading profits
- Monitor live simulated trades and portfolio growth in real-time
- Track cryptocurrency prices and trading activity
- Receive notifications about case updates
- Deposit funds via cryptocurrency wallets (multi-step flow) or via gift cards (interactive conversational chat flow)
- Admin manages users, KYC verification, recovery cases, wallet settings, and deposit approvals (both cryptocurrency and gift card submissions)

---

## 3. Page Structure and Functional Description

### Page Structure

```
Neo Recovery Platform
├── Public Pages
│   ├── Homepage (Landing Page)
│   ├── Registration Page
│   ├── Login Page
│   └── Forgot Password Flow
│       ├── Email Entry Page
│       ├── OTP Verification Page
│       └── New Password Page
├── User Area (Post-Login)
│   ├── Main Dashboard
│   ├── Deposit Section
│   │   ├── Step 1: Amount Entry
│   │   ├── Step 2: Payment Method Selection (Crypto or Gift Card)
│   │   ├── Crypto Deposit Flow (Steps 3 & 4)
│   │   └── Gift Card Conversational Chat Overlay
│   ├── Trading/Portfolio Section
│   └── Notification Dashboard
└── Admin Area (Admin Login)
    ├── Admin Dashboard Overview
    ├── Users Management
    ├── Pending KYC Section
    ├── Wallet Settings
    ├── Case Management
    └── Deposit Approvals Panel
```

### 3.1 Homepage (Landing Page)

**Function:** Present platform value proposition and attract scam victims to use the service

**Content:**
- Navigation: Logo 「Neo Recovery」, menu links (Home, How It Works, Testimonials), Login/Register buttons, dark/light mode toggle
- Live Price Ticker: Display real-time BTC, ETH, BNB, SOL prices with coin logos in header (fetched from CoinGecko API)
- Hero Section:
  - Headline: 「Recover What You Lost. Reclaim Your Peace of Mind.」
  - Subtitle: Description about helping scam victims
  - CTA buttons: 「Get Started」 (navigate to registration), 「Contact Us」
  - Statistics display: 10,000+ Cases Resolved, $50M+ Recovered, 24/7 Support
- Features Section (「Why Choose Us」): 4 feature cards (Scam Investigation, Legal Support, Fund Recovery, Progress Tracking)
- How It Works Section: 3 steps (Submit Case, Investigation, Recovery)
- Testimonials Section: 4 client testimonials about successful recovery experiences
- CTA Banner: Headline 「Start Your Recovery Today」, 「Submit Your Case」 button
- Footer: Brand info, copyright notice, footer links

**Behavior:**
- Smooth scroll navigation to sections
- Fade-in animations when sections enter viewport
- Theme toggle switches between dark and light modes
- Price ticker updates every 10 seconds via CoinGecko API
- Display coin logos for BTC, ETH, BNB, SOL

### 3.2 Registration Page

**Function:** Allow new users to create accounts with profile information

**Elements:**
- Full Name input field
- Email input field with smart domain autocomplete dropdown (@gmail.com, @yahoo.com, @hotmail.com, @outlook.com, @icloud.com)
- Phone Number input field with country code selector
- Street Address input field with autocomplete suggestions
- Zip Code input field with auto-fill capability for City and State
- Password input field with strength indicator
- Confirm Password input field
- 「Register」 button
- Link to login page

**Behavior:**
- Zip Code field auto-populates City and State on entering 5-digit US zip code
- Submit registration data to backend
- Create user profile with role=「user」, kyc_status=「pending」, balance=0
- Navigate to login page after successful registration

### 3.3 Login Page

**Function:** Allow users and admins to log in

**Elements:**
- Email input field with smart domain autocomplete dropdown
- Password input field
- 「Login」 button
- Link to registration page
- 「Forgot Password?」 link

**Behavior:**
- If role=「admin」: redirect to Admin Dashboard
- If role=「user」: redirect to User Main Dashboard
- 「Forgot Password?」 link navigates to password reset flow

### 3.4 Forgot Password Flow

#### 3.4.1 Email Entry Page
- Collect user email, send 6-digit OTP code to registered email, navigate to OTP verification page.

#### 3.4.2 OTP Verification Page
- Collect 6-digit OTP, validate OTP, navigate to new password page.

#### 3.4.3 New Password Page
- User enters and confirms new password, updates credentials, redirects to login page.

### 3.5 User Main Dashboard

**Function:** Display user recovery and trading performance overview with live trading simulation

**Content:**
- Live Price Ticker: Real-time BTC, ETH, BNB, SOL prices with coin logos in header
- Bot Status Indicator: 「Bot is trading」 badge (displays if user balance > 0)
- Total Recovered Amount card: Sum of all recovered amounts from recovery cases
- Live Portfolio Balance card: Current balance that auto-increments as simulated trades close in profit
- Total Profit card: Sum of profit transactions
- Trading Statistics: Win Rate (%), Total Trades count, Active Positions count
- Live Market Prices Panel: Trading pairs (BTC/USD, ETH/USD, BNB/USD, SOL/USD, ADA/USD, XRP/USD) with current prices; clicking opens full-screen chart modal
- Active Trades Panel: Display open simulated positions with Live P&L (updates every 3-5 seconds)
- Portfolio Value Chart: Live line chart showing balance growth over time
- Live Trade Activity Feed: Recent completed trades with timestamps
- Recent Transactions table: Date, Type (deposit, profit, withdrawal), Amount, Status

**Behavior:**
- Auto-generate simulated trades every 30-60 seconds if balance > 0
- Auto-close trades after 2-5 minutes and record profit in transactions table
- Clicking any trading pair in Live Market Prices Panel opens live chart modal

### 3.6 Live Chart Modal

**Function:** Display full-screen live price chart for selected trading pair

**Content & Behavior:**
- Modal overlay with trading pair name, coin logo, live candlestick chart widget, and close button.

### 3.7 Deposit Section

**Function:** Guide users through fund deposits via cryptocurrency or gift card submission

#### Step 1: Enter Amount
- Input field for deposit amount in USD
- 「Next」 button (validates amount > 0)

#### Step 2: Choose Payment Method
- Five selectable payment options:
  - Bitcoin (BTC)
  - Ethereum (ETH)
  - USDT (TRC-20)
  - USDT (ERC-20)
  - Gift Card (dedicated selection card with gift card icon)
- 「Back」 and 「Next」 buttons
- Behavior: Selecting a cryptocurrency advances to Step 3 (Crypto Flow). Selecting 「Gift Card」 launches the Gift Card Conversational Chat Overlay.

#### Step 3: Crypto Wallet Address and Conversion (Crypto Flow)
- Display selected crypto name and coin logo
- Show wallet address and QR code
- Copy button for wallet address
- Live conversion display (USD amount / current crypto price)
- 「Back」 and 「Next」 buttons

#### Step 4: Upload Payment Proof (Crypto Flow)
- File upload field for payment proof image with preview
- 「Back」 and 「Payment Completed」 buttons
- Clicking 「Payment Completed」 creates a deposit transaction record with status=「pending」 and redirects to dashboard with confirmation message

#### Gift Card Conversational Chat Overlay (Gift Card Flow)

**Function:** Provide a guided, messenger-style conversational interface for users depositing via gift cards

**Interface Structure & Layout:**
- Overlay/embedded chat dashboard with header (showing title 「Gift Card Deposit Assistant」, deposit amount in USD, and close button)
- Message viewport supporting progressive disclosure of message bubbles:
  - System/Bot messages: Aligned to the left
  - User actions and selected inputs: Aligned to the right
- Input/action area at the bottom that adapts dynamically based on current step

**Step-by-Step Chat Interaction:**
- **Step 1 (Card Type Selection):**
  - Bot Prompt (Left): Greeting message and instruction: 「Please select the brand of the gift card you wish to deposit for your $[Amount] USD deposit:」
  - Selection Options: Selectable card badges/buttons for accepted brands (Apple, Amazon, Steam, Google Play, Razer Gold, Sephora, Vanilla/Visa)
  - User Action (Right): User selects card brand; chosen card appears as a right-aligned bubble (e.g., 「Selected: Apple Gift Card」)
- **Step 2 (Card Details & Upload):**
  - Bot Prompt (Left): Instructional message: 「Please upload a clear photo of your gift card (front and back or clear redemption code). Reminder: The total card face value must equal your requested deposit amount of $[Amount] USD.」
  - User Action (Right): Interactive file upload component. Upon selecting an image, a thumbnail preview bubble appears aligned to the right with an optional 「Remove/Replace」 control
- **Step 3 (Submission & Confirmation):**
  - Bot Prompt (Left): Confirmation prompt with 「Submit Deposit Request」 button
  - User Action (Right): User clicks submit. The submission is transmitted with user_id, amount_usd, deposit_method=「gift_card」, card_type, and image_proof_url
  - Post-Submission Status (In-Chat): Bot renders an in-chat status notification card confirming receipt: 「Your $[Amount] USD [Card Type] deposit request has been submitted and is currently Pending Verification by our compliance team.」
  - Status updates made in admin panel sync in real-time, displaying approved or rejected status within the transaction record and dashboard

### 3.8 Trading/Portfolio Section

**Function:** Show trading balance, portfolio value chart over time, profit history, and complete transaction list (including crypto and gift card deposits with statuses).

### 3.9 Notification Dashboard

**Function:** Display original recovered amount and case/deposit update notifications.

### 3.10 Admin Dashboard Overview

**Function:** Provide platform statistics (Total Users, Pending KYC, Total Recovered amount, Active Cases, Pending Deposits count) and navigation links.

### 3.11 Users Management (Admin)

**Function:** View user list, view registration details, manually edit user balances, and delete users.

### 3.12 Pending KYC Section (Admin)

**Function:** Review pending KYC submissions and approve or reject.

### 3.13 Wallet Settings (Admin)

**Function:** View and update receiving cryptocurrency wallet addresses (BTC, ETH, USDT TRC-20, USDT ERC-20).

### 3.14 Case Management (Admin)

**Function:** View recovery cases and update recovered amounts and case statuses.

### 3.15 Deposit Approvals Panel (Admin)

**Function:** Review, inspect, and approve/reject all pending deposit requests (Cryptocurrency and Gift Card)

**Content:**
- Pending Deposits Table with columns:
  - User Name & Email
  - Deposit Amount (USD)
  - Method / Type (Crypto symbol with logo OR Gift Card brand with badge)
  - Proof / Card Image Thumbnail (clickable)
  - Submission Date
  - Status (Pending, Approved, Rejected)
  - Actions (Approve button, Reject button, View Details)
- Gift Card Inspection Modal:
  - Displays user ID, requested deposit amount, gift card brand
  - Full-size image previewer with zoom/inspection controls for verifying redemption codes
  - Optional rejection reason text input
  - 「Approve」 and 「Reject」 action buttons

**Behavior:**
- Fetch all deposit transactions where status=「pending」
- Clicking image thumbnail opens full-size preview/zoom modal
- **Approve Action:**
  - Updates deposit transaction status to 「approved」
  - Credits deposit amount directly to the user balance in profile
  - Creates/updates transaction record with type=「deposit」, status=「approved」
  - Syncs status in real-time to user dashboard and chat view
- **Reject Action:**
  - Prompts admin for optional rejection reason
  - Updates deposit transaction status to 「rejected」 with rejection reason
  - Syncs status in real-time to user dashboard

---

## 4. Business Rules and Logic

### 4.1 Deposit Flow and Validation
- Amount Entry Pre-condition: User must enter a positive numeric USD amount in Step 1 before selecting a payment method.
- Crypto Flow: Step 2 selection of BTC, ETH, or USDT triggers the wallet address display, live CoinGecko price conversion, and proof upload.
- Gift Card Flow: Step 2 selection of 「Gift Card」 opens the interactive chat interface, binding the pre-entered deposit amount to the conversation.

### 4.2 Gift Card Chat Interaction Logic
- Progressive Disclosure: The user cannot advance to the next step until the current left-aligned prompt is fulfilled.
- Step 1 requires selecting one of the supported gift card brands (Apple, Amazon, Steam, Google Play, Razer Gold, Sephora, Vanilla/Visa).
- Step 2 requires uploading a valid image file representing the gift card front/back or redemption code.
- Step 3 initiates deposit record creation with status=「pending」 and deposit_method=「gift_card」.

### 4.3 Admin Deposit Approval and Balance Crediting
- All deposits (crypto or gift card) initialize with status=「pending」.
- Approving any deposit immediately adds the USD amount to the user profile balance.
- Rejecting a deposit retains the record with status=「rejected」 and does not alter user balance.
- Real-time synchronization updates user transaction records and dashboard balances without requiring page reloads.

### 4.4 Automated Simulated Trading Engine
- Trading bot activates only when user balance > 0.
- Bot generates simulated positions every 30-60 seconds, updates active P&L every 3-5 seconds, and auto-closes trades after 2-5 minutes, adding profit to user balance.

### 4.5 Live Price and Market Data
- Real-time crypto prices fetched from CoinGecko API every 10 seconds for BTC, ETH, BNB, SOL, ADA, XRP.

---

## 5. Exceptions and Edge Cases

| Scenario | Handling |
|---|---|
| User enters 0 or negative deposit amount | Display validation error 「Please enter a valid amount greater than 0」 and disable 「Next」 button |
| User closes Gift Card Chat overlay before completion | Prompt confirmation dialog; if confirmed, preserve entered deposit amount and return to payment method selection |
| User attempts to advance chat without selecting card type | Disable progression until a valid gift card brand option is selected |
| User uploads non-image or corrupted file in gift card chat | Display validation error 「Please upload a valid image file (PNG, JPG, JPEG)」 |
| Admin rejects gift card deposit with rejection reason | Save rejection reason, update transaction status to 「rejected」, display rejection status and reason in user transaction details |
| Gift card image fails to render in admin inspection modal | Display fallback link to open raw image and show error message |
| User submits duplicate deposit request | Prevent multi-click submissions by disabling submit button during upload |
| CoinGecko API temporarily unavailable | Use cached price data and display notice |

---

## 6. Acceptance Criteria

1. User navigates to Deposit Section, enters 200 USD in Step 1, and clicks 「Next」.
2. User views Step 2 payment options, sees dedicated 「Gift Card」 card alongside BTC, ETH, and USDT options, and clicks 「Gift Card」.
3. The Gift Card Conversational Chat overlay opens, displaying a left-aligned greeting prompt and a selectable list of gift card brands (Apple, Amazon, Steam, Google Play, etc.).
4. User clicks 「Apple」; a right-aligned message bubble 「Selected: Apple Gift Card」 appears, and the bot advances to Step 2 requesting image upload with face value reminder.
5. User uploads a gift card image; a right-aligned preview bubble renders with the uploaded photo.
6. User clicks submit; chat displays a confirmation notification that the deposit is 「Pending Verification」, and a pending deposit record is created.
7. Admin logs into Admin Panel, navigates to Deposit Approvals Panel, and sees the new pending gift card deposit with user details, amount ($200 USD), method (Apple Gift Card), and image thumbnail.
8. Admin clicks thumbnail, inspects the full-size image in zoom modal, and clicks 「Approve」.
9. Deposit status updates to 「approved」, user balance is credited with $200 USD, and the updated balance and status reflect in the user dashboard in real-time.
10. Admin can alternatively click 「Reject」 with an optional rejection reason, updating the deposit status to 「rejected」 without modifying user balance.

---

## 7. Out of Scope for This Release

- Automated OCR extraction of gift card redemption codes
- Direct automated redemption against third-party gift card vendor APIs
- Fiat payment gateway integration (credit cards, bank transfers)
- Live chat with human customer service agents
- Multi-currency fiat conversions beyond USD