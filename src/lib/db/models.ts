import mongoose, { Schema, Document, Model } from "mongoose";

// ==========================================
// 1. User Interface & Schema
// ==========================================
export interface IUser extends Document<string> {
  displayName: string;
  email?: string;
  passwordHash?: string;
  emailVerified?: boolean;
  phoneNumber?: string;
  gender: "male" | "female" | "other";
  birthDate: string;
  birthTime: string;
  birthTimeUnknown: boolean;
  birthPlace: string;
  isProfileComplete?: boolean;
  freeCredits: number;
  paidCredits: number;
  claimStreak: number;
  lastClaimDate: string | null;
  activeTrial?: {
    isActive: boolean;
    expiresAt: Date;
  };
  aiCredits: number;
  aiCreditProfile?: {
    dailyCreditsLimit: number;
    creditsUsedToday: number;
    totalTokensSaved: number;
    deterministicQueriesCount: number;
    llmQueriesCount: number;
    expiresAt: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    _id: { type: String, required: true },
    displayName: { type: String, required: true, default: "" },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    passwordHash: { type: String },
    emailVerified: { type: Boolean, default: false },
    phoneNumber: { type: String },
    gender: { type: String, enum: ["male", "female", "other"], default: "male" },
    birthDate: { type: String, default: "" },
    birthTime: { type: String, default: "12:00" },
    birthTimeUnknown: { type: Boolean, default: false },
    birthPlace: { type: String, default: "" },
    isProfileComplete: { type: Boolean, default: false },
    freeCredits: { type: Number, default: 150 }, // Welcome bonus
    paidCredits: { type: Number, default: 0 },
    claimStreak: { type: Number, default: 0 },
    lastClaimDate: { type: String, default: null },
    activeTrial: {
      isActive: { type: Boolean, default: false },
      expiresAt: { type: Date },
    },
    aiCredits: { type: Number, default: 100 },
    aiCreditProfile: {
      dailyCreditsLimit: { type: Number, default: 100 },
      creditsUsedToday: { type: Number, default: 0 },
      totalTokensSaved: { type: Number, default: 0 },
      deterministicQueriesCount: { type: Number, default: 0 },
      llmQueriesCount: { type: Number, default: 0 },
      expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 3600 * 1000) },
    },
  },
  { timestamps: true }
);

// ==========================================
// 2. Kundli Record Interface & Schema
// ==========================================
export interface IKundliRecord extends Document {
  userId: string;
  name: string;
  dob: string;
  tob: string;
  pob: string;
  chartV1: any; // Full CalculatedChartV1 structure
  provenance: any;
  createdAt: Date;
}

const KundliRecordSchema = new Schema<IKundliRecord>(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    dob: { type: String, required: true },
    tob: { type: String, required: true },
    pob: { type: String, required: true },
    chartV1: { type: Schema.Types.Mixed, required: true },
    provenance: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

// ==========================================
// 3. Razorpay Transaction Interface & Schema
// ==========================================
export interface ITransaction extends Document {
  userId: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amount: number;
  bonusAmount: number;
  isTrial?: boolean;
  status: "created" | "paid" | "failed";
  paymentMethod?: string;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    userId: { type: String, required: true, index: true },
    razorpayOrderId: { type: String, required: true, unique: true, index: true },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    amount: { type: Number, required: true },
    bonusAmount: { type: Number, default: 0 },
    isTrial: { type: Boolean, default: false },
    status: { type: String, enum: ["created", "paid", "failed"], default: "created" },
    paymentMethod: { type: String, default: "UPI/Card/Netbanking" },
    currency: { type: String, default: "INR" },
  },
  { timestamps: true }
);

// ==========================================
// 4. Chat Message Interface & Schema
// ==========================================
export interface IChatMessage extends Document {
  userId: string;
  counsellorSlug: string;
  role: "user" | "assistant" | "system";
  content: string;
  audioUrl?: string;
  intentLabel?: string;
  provider: string;
  tokensUsed: number;
  creditsCharged: number;
  timestamp: Date;
}

const ChatMessageSchema = new Schema<IChatMessage>(
  {
    userId: { type: String, required: true, index: true },
    counsellorSlug: { type: String, required: true },
    role: { type: String, enum: ["user", "assistant", "system"], required: true },
    content: { type: String, required: true },
    audioUrl: { type: String },
    intentLabel: { type: String },
    provider: { type: String, default: "Sarvam Synthesizer" },
    tokensUsed: { type: Number, default: 0 },
    creditsCharged: { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// ==========================================
// 5. Call Session Interface & Schema
// ==========================================
export interface ICallSession extends Document {
  userId: string;
  counsellorSlug: string;
  startTime: Date;
  endTime?: Date;
  durationSeconds: number;
  ratePerMinute: number;
  totalDeducted: number;
  status: "active" | "completed" | "insufficient_balance" | "dropped";
  transcript: Array<{
    speaker: "user" | "astrologer";
    text: string;
    timestamp: Date;
  }>;
}

const CallSessionSchema = new Schema<ICallSession>(
  {
    userId: { type: String, required: true, index: true },
    counsellorSlug: { type: String, required: true },
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date },
    durationSeconds: { type: Number, default: 0 },
    ratePerMinute: { type: Number, default: 25 },
    totalDeducted: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["active", "completed", "insufficient_balance", "dropped"],
      default: "active",
    },
    transcript: [
      {
        speaker: { type: String, enum: ["user", "astrologer"], required: true },
        text: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// ==========================================
// 6. Saved Family Kundli Profile Interface & Schema
// ==========================================
export interface ISavedKundli extends Document {
  userId: string;
  relation: string;
  name: string;
  gender: string;
  dob: string;
  tob: string;
  pob: string;
  moonSign?: string;
  lagna?: string;
  createdAt: Date;
}

const SavedKundliSchema = new Schema<ISavedKundli>(
  {
    userId: { type: String, required: true, index: true },
    relation: { type: String, enum: ["Self", "Spouse", "Child", "Parent", "Friend", "Business"], default: "Self" },
    name: { type: String, required: true },
    gender: { type: String, enum: ["male", "female", "other"], default: "male" },
    dob: { type: String, required: true },
    tob: { type: String, default: "12:00" },
    pob: { type: String, default: "India" },
    moonSign: { type: String },
    lagna: { type: String },
  },
  { timestamps: true }
);

// ==========================================
// 7. Astrologer Profile & Credentials Schema
// ==========================================
export interface IAstrologer extends Document {
  slug: string;
  name: string;
  email: string;
  passwordHash: string;
  phone: string;
  portrait: string;
  hometown?: string;
  bio: string;
  specialties: string[];
  languages: string[];
  experienceYears: number;
  rating: number;
  ordersCount: number;
  pricePerMin: number;
  minPriceAllowed: number;
  maxPriceAllowed: number;
  commissionRate: number;
  isOnline: boolean;
  isBusy: boolean;
  isActive: boolean;
  isAI: boolean;
  lifetimeGrossEarnings: number;
  withdrawableBalance: number;
  totalPaidOut: number;
  lastHeartbeat?: Date;
  pushSubscriptions?: Array<{
    endpoint: string;
    keys: {
      p256dh: string;
      auth: string;
    };
    userAgent?: string;
    createdAt?: Date;
  }>;
  bankDetails: {
    accountHolderName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    upiId: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const AstrologerSchema = new Schema<IAstrologer>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, default: "" },
    portrait: { type: String, default: "/portraits/rohan.png" },
    hometown: { type: String, default: "" },
    bio: { type: String, default: "" },
    specialties: [{ type: String }],
    languages: [{ type: String }],
    experienceYears: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    ordersCount: { type: Number, default: 0 },
    pricePerMin: { type: Number, default: 25 },
    minPriceAllowed: { type: Number, default: 0 },
    maxPriceAllowed: { type: Number, default: 150 },
    commissionRate: { type: Number, default: 0.70 },
    isOnline: { type: Boolean, default: false },
    isBusy: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    isAI: { type: Boolean, default: false },
    lifetimeGrossEarnings: { type: Number, default: 0 },
    withdrawableBalance: { type: Number, default: 0 },
    totalPaidOut: { type: Number, default: 0 },
    lastHeartbeat: { type: Date, default: Date.now },
    pushSubscriptions: [
      {
        endpoint: { type: String, required: true },
        keys: {
          p256dh: { type: String, required: true },
          auth: { type: String, required: true },
        },
        userAgent: { type: String, default: "" },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    bankDetails: {
      accountHolderName: { type: String, default: "" },
      accountNumber: { type: String, default: "" },
      ifscCode: { type: String, default: "" },
      bankName: { type: String, default: "" },
      upiId: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

// ==========================================
// 8. Payout Request Schema
// ==========================================
export interface IPayoutRequest extends Document {
  astrologerId: string;
  astrologerSlug: string;
  astrologerName: string;
  amount: number;
  status: "pending" | "processing" | "paid" | "rejected";
  payoutMethod: "upi" | "bank_transfer";
  payoutDetails: {
    accountHolderName?: string;
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
    upiId?: string;
  };
  utrNumber?: string;
  adminNotes?: string;
  requestedAt: Date;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PayoutRequestSchema = new Schema<IPayoutRequest>(
  {
    astrologerId: { type: String, required: true, index: true },
    astrologerSlug: { type: String, required: true },
    astrologerName: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ["pending", "processing", "paid", "rejected"], default: "pending" },
    payoutMethod: { type: String, enum: ["upi", "bank_transfer"], default: "upi" },
    payoutDetails: {
      accountHolderName: { type: String },
      accountNumber: { type: String },
      ifscCode: { type: String },
      bankName: { type: String },
      upiId: { type: String },
    },
    utrNumber: { type: String },
    adminNotes: { type: String },
    requestedAt: { type: Date, default: Date.now },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

// Reuse or register models to avoid OverwriteModelError in hot reload environments
export const UserModel: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export const KundliRecordModel: Model<IKundliRecord> =
  mongoose.models.KundliRecord || mongoose.model<IKundliRecord>("KundliRecord", KundliRecordSchema);

export const TransactionModel: Model<ITransaction> =
  mongoose.models.Transaction || mongoose.model<ITransaction>("Transaction", TransactionSchema);

export const ChatMessageModel: Model<IChatMessage> =
  mongoose.models.ChatMessage || mongoose.model<IChatMessage>("ChatMessage", ChatMessageSchema);

export const CallSessionModel: Model<ICallSession> =
  mongoose.models.CallSession || mongoose.model<ICallSession>("CallSession", CallSessionSchema);

export const SavedKundliModel: Model<ISavedKundli> =
  mongoose.models.SavedKundli || mongoose.model<ISavedKundli>("SavedKundli", SavedKundliSchema);

export const AstrologerModel: Model<IAstrologer> =
  mongoose.models.Astrologer || mongoose.model<IAstrologer>("Astrologer", AstrologerSchema);

export const PayoutRequestModel: Model<IPayoutRequest> =
  mongoose.models.PayoutRequest || mongoose.model<IPayoutRequest>("PayoutRequest", PayoutRequestSchema);

// ==========================================
// 9. System Settings Schema (Admin Credentials & Platform Config)
// ==========================================
export interface ISystemSetting extends Document {
  key: string;
  value: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const SystemSettingSchema = new Schema<ISystemSetting>(
  {
    key: { type: String, required: true, unique: true, index: true },
    value: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const SystemSettingModel: Model<ISystemSetting> =
  mongoose.models.SystemSetting || mongoose.model<ISystemSetting>("SystemSetting", SystemSettingSchema);

// ==========================================
// 10. Site Visitor Analytics Schema
// ==========================================
export interface ISiteVisitor extends Document {
  visitorId: string;
  visitCount: number;
  lastPath: string;
  firstVisitedAt: Date;
  lastVisitedAt: Date;
}

const SiteVisitorSchema = new Schema<ISiteVisitor>(
  {
    visitorId: { type: String, required: true, unique: true, index: true },
    visitCount: { type: Number, default: 1 },
    lastPath: { type: String, default: "/" },
    firstVisitedAt: { type: Date, default: Date.now },
    lastVisitedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const SiteVisitorModel: Model<ISiteVisitor> =
  mongoose.models.SiteVisitor || mongoose.model<ISiteVisitor>("SiteVisitor", SiteVisitorSchema);

// In-Memory Fallback Store for Local Dev when MongoDB cluster is offline
class MemoryStore {
  users: Map<string, any> = new Map();
  kundlis: Map<string, any[]> = new Map();
  transactions: Map<string, any> = new Map();
  kundliProfiles: Map<string, any[]> = new Map();
  chats: any[] = [];
  calls: any[] = [];
  astrologers: Map<string, any> = new Map();
  payouts: any[] = [];
  settings: Map<string, any> = new Map();
  visitors: Map<string, { visitorId: string; visitCount: number; lastPath: string; firstVisitedAt: string; lastVisitedAt: string }> = new Map();

  constructor() {
    // NOTE: no pre-seeded ghost user — users are created on demand via getUser()
    // so unauthenticated/fallback requests can never silently share another user's data.
  }

  getUser(userId: string) {
    if (!this.users.has(userId)) {
      this.users.set(userId, {
        _id: userId,
        displayName: "",
        gender: "male",
        birthDate: "",
        birthTime: "12:00",
        birthTimeUnknown: false,
        birthPlace: "",
        isProfileComplete: false,
        freeCredits: 150,
        paidCredits: 0,
        aiCredits: 10,
      });
    }
    return this.users.get(userId);
  }

  updateWallet(userId: string, delta: number) {
    const user = this.getUser(userId);
    user.paidCredits = Math.max(0, (user.paidCredits || 0) + delta);
    return user.paidCredits;
  }
}

export const memoryFallbackStore = new MemoryStore();
