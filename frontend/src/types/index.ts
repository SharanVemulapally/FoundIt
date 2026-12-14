export type UserRole = 'student' | 'admin';

export type ItemCategory =
  | 'Electronics'
  | 'Bags & Wallets'
  | 'Books & Stationery'
  | 'Clothing'
  | 'Sports Gear';

export type FoundItemStatus = 'Available' | 'Pending Claim' | 'Returned' | 'Disposed';

export type ClaimStatus = 'Submitted' | 'Approved' | 'Rejected' | 'Withdrawn';

export type LostReportStatus = 'Active' | 'Matched' | 'Recovered';

export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  studentId?: string;
  department?: string;
  joinedAt: string;
  notificationPrefs: {
    matchAlerts: boolean;
    claimUpdates: boolean;
    weeklyDigest: boolean;
  };
}

export interface CampusBlock {
  id: string;
  code: string;
  name: string;
  description: string;
  coordinates: [number, number]; // Sample campus coordinates [lat, lng]
  deskLocation: string;
  openHours: string;
}

export interface FoundItem {
  id: string;
  name: string;
  category: ItemCategory;
  colour: string;
  brand: string;
  campusBlock: string;
  locationDetail: string;
  foundDate: string; // YYYY-MM-DD
  description: string;
  imageUrl?: string;
  status: FoundItemStatus;
  verificationQuestion: string;
  /** Strictly admin-only — stripped before rendering public views */
  secretAnswer?: string;
  loggedBy: string;
  coordinates: [number, number];
  returnedDate?: string;
  createdAt: string;
}

export type PublicFoundItem = Omit<FoundItem, 'secretAnswer'>;

export interface LostReport {
  id: string;
  userId: string;
  reporterName: string;
  itemName: string;
  category: ItemCategory;
  colour: string;
  brand: string;
  campusBlock: string;
  lostLocation: string;
  lostDateStart: string;
  lostDateEnd: string;
  description: string;
  imageUrl?: string;
  status: LostReportStatus;
  coordinates: [number, number];
  createdAt: string;
}

export interface Claim {
  id: string;
  itemId: string;
  itemName: string;
  itemImage?: string;
  itemCategory: ItemCategory;
  campusBlock: string;
  studentId: string;
  studentName: string;
  studentUsername: string;
  verificationQuestion: string;
  submittedAnswer: string;
  status: ClaimStatus;
  decisionNote?: string;
  submittedAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string; // 'all' | specific userId | 'admin'
  roleTarget: UserRole | 'all';
  title: string;
  message: string;
  type: 'match' | 'claim_submitted' | 'claim_approved' | 'claim_rejected' | 'returned' | 'system';
  read: boolean;
  linkTo?: string;
  createdAt: string;
}

export interface MatchReason {
  attribute: 'Category' | 'Campus Block' | 'Date Window' | 'Colour' | 'Brand' | 'Keyword';
  label: string;
  matched: boolean;
}

export interface MatchResult {
  item: PublicFoundItem;
  score: number; // 1 to 5
  percentage: number; // 0 to 100
  tierLabel: '5/5 Excellent Match' | '4/5 Strong Match' | '3/5 Possible Match' | '2/5 Weak Match';
  reasons: MatchReason[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}
