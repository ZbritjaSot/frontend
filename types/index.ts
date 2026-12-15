export type OfferStatus =
  | "draft"
  | "pending"
  | "approved"
  | "taken_down"
  | "expired";

export type CategorySummary = {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
};

/** Admin category payload (matches CategoryResource). */
export type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
};

/** Admin city payload (matches CityResource). */
export type City = {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  sort_order: number;
  /** Businesses currently located in this city. */
  businesses_count?: number;
  created_at?: string;
  updated_at?: string;
};

export type BusinessSummary = {
  id: string;
  name: string;
  street?: string | null;
  neighborhood?: string | null;
  village?: string | null;
  municipality?: string | null;
  city?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  parent_id?: string | null;
  is_active?: boolean;
  extra_placement?: boolean;
  logo_url?: string | null;
};

/** Admin business payload (matches BusinessResource). */
export type Business = {
  id: string;
  parent_id?: string | null;
  parent?: { id: string; name: string } | null;
  manager?: { name: string; email: string } | null;
  name: string;
  street?: string | null;
  neighborhood?: string | null;
  village?: string | null;
  municipality?: string | null;
  city?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  pending_street?: string | null;
  pending_neighborhood?: string | null;
  pending_village?: string | null;
  pending_municipality?: string | null;
  pending_city?: string | null;
  pending_address?: string | null;
  pending_latitude?: number | null;
  pending_longitude?: number | null;
  location_status?: "pending" | "rejected" | null;
  location_rejection_note?: string | null;
  is_active: boolean;
  is_approved?: boolean;
  on_trial?: boolean;
  ending_soon?: boolean;
  extra_placement?: boolean;
  is_priority?: boolean;
  logo_url?: string | null;
  website_url?: string | null;
  instagram_url?: string | null;
  facebook_url?: string | null;
  whatsapp?: string | null;
  owner?: User | null;
  branches?: Business[];
  created_at?: string;
  updated_at?: string;
};

/** Admin subscription (matches SubscriptionResource). */
export type PaymentMethod = "cash" | "card";

export type Subscription = {
  id: string;
  business_id: string;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
  is_current: boolean;
  payment_method: PaymentMethod;
  /** Integer cents (e.g. 5000 = 50.00 EUR). */
  price: number;
  payment_note: string | null;
  business?: BusinessSummary;
  created_at?: string;
  updated_at?: string;
};

/** Biz read-only status — no payment_note. */
export type BizSubscription = {
  id: string;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
  is_current: boolean;
};

/** Shared window meta from the parent offer folder. */
export type OfferBundleSummary = {
  id: string;
  title: string;
  /** True for an individual (non-flyer) offer. Optional until the API field is live everywhere. */
  is_standalone?: boolean;
  starts_at: string;
  expires_at: string;
};

/** Public photo variants. The original file is never returned. */
export type OfferImage = {
  id: string;
  thumb_url: string;
  detail_url: string;
  title?: string | null;
  source?: "business" | "platform";
};

/** Product line inside a folder (biz/admin). */
export type OfferItem = {
  id: string;
  name: string;
  image?: OfferImage | null;
  /** Integer cents. Empty when the line is percent only. */
  original_price: number | null;
  /** Integer cents. Empty when the line is percent only. */
  discounted_price: number | null;
  discount_percent: number | null;
  /** Optional external retailer purchase link. */
  purchase_url?: string | null;
  /** Public opens of this product. Shop panel only. */
  view_count: number;
  /** Set when admin takes the flyer down. */
  rejection_note?: string | null;
  categories?: CategorySummary[];
};

/** Public offer payload (flat product; dates from bundle). */
/** Public shop page. No owner, email, or subscription fields. */
export type PublicBusiness = {
  id: string;
  name: string;
  street?: string | null;
  neighborhood?: string | null;
  village?: string | null;
  municipality?: string | null;
  city?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  logo_url?: string | null;
  parent_id?: string | null;
  website_url?: string | null;
  instagram_url?: string | null;
  facebook_url?: string | null;
  whatsapp?: string | null;
  flyers_count?: number;
  offers_count?: number;
  /** Public locations in this company. Set on the directory for the main shop. */
  locations_count?: number;
  /** Capped public products. Set only when the directory is requested with a rail. */
  offers?: PublicOffer[];
  /** Capped public flyers. Set only when the directory is requested with a rail. */
  flyers?: PublicFolder[];
  /** Main shop first, then public branches. Shop page only. */
  locations?: CompanyShop[];
  /** Hours are set to 24/7 for this location. */
  is_open_24_7?: boolean;
  /** Null when the shop has not entered its hours. Shop page and 24/7 list only. */
  open_now?: boolean | null;
  /** Weekly hours. Empty when not set or when the shop is 24/7. Shop page and 24/7 list only. */
  opening_hours?: OpeningHoursDay[];
};

/** One weekday of a shop's hours (Kosovo time). `closes_at` at or before `opens_at` runs past midnight. */
export type OpeningHoursDay = {
  /** ISO weekday: 1 = Monday … 7 = Sunday. */
  weekday: number;
  is_closed: boolean;
  /** `HH:MM`. */
  opens_at: string | null;
  /** `HH:MM`, or `24:00` for the end of the day. */
  closes_at: string | null;
};

/** Hours as the dashboards edit them. */
export type OpeningHours = {
  business_id: string;
  is_open_24_7: boolean;
  open_now: boolean | null;
  opening_hours: OpeningHoursDay[];
};

/** Public offer folder: one shop, one title, its products. */
export type PublicFolder = {
  id: string;
  title: string;
  starts_at: string;
  expires_at: string;
  business?: BusinessSummary | null;
  /** Set on the public list. The detail response includes `items` instead. */
  items_count?: number;
  /** Strongest discount in the folder. Set on the list so the page does not need every product. */
  lead_discount_percent?: number | null;
  /** One entry per discounted product. Drives the flyer's colored rail. */
  discount_percents?: number[];
  /** Photo the shop chose for the flyer card. */
  cover?: {
    id: string;
    name: string;
    thumb_url: string;
    detail_url: string;
  } | null;
  /** Dedicated portrait flyer page. Falls back to `cover` when empty. */
  image?: {
    thumb_url: string;
    detail_url: string;
  } | null;
  items: PublicOffer[];
  /** Other public branches that carry this flyer. Detail only. */
  also_at?: BusinessSummary[];
};

export type PublicOffer = {
  id: string;
  name: string;
  image?: OfferImage | null;
  /** Integer cents. Empty when the line is percent only. */
  original_price: number | null;
  /** Integer cents. Empty when the line is percent only. */
  discounted_price: number | null;
  discount_percent: number | null;
  /** Optional external retailer purchase link. */
  purchase_url?: string | null;
  starts_at: string;
  expires_at: string;
  bundle?: OfferBundleSummary | null;
  categories?: CategorySummary[];
  business?: BusinessSummary;
  /** Other public branches that carry this product. Detail only. */
  also_at?: BusinessSummary[];
};

/** Biz / admin offer folder (matches OfferBundleResource). */
export type OfferBundle = {
  id: string;
  title: string;
  starts_at: string;
  expires_at: string;
  status: OfferStatus;
  /** True = product offers (not a public flyer folder). */
  is_standalone?: boolean;
  rejection_reason: string | null;
  /** Set when the business hid it. Hidden items are off the public site; only an admin can restore or delete them. */
  hidden_at?: string | null;
  /** Admin only: who hid it. */
  hidden_by?: { id: string; name: string; email: string } | null;
  cover_gallery_image_id?: string | null;
  /** Dedicated portrait flyer page. Falls back to a product photo when empty. */
  image?: {
    thumb_url: string;
    detail_url: string;
  } | null;
  items_count?: number;
  items?: OfferItem[];
  business?: BusinessSummary;
  branches?: Array<{ id: string; name: string; city?: string | null }>;
  /** Admin pending list: company has an assigned manager. */
  awaits_manager?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type OfferViewDay = {
  date: string;
  views: number;
};

export type OfferViewRange = 7 | 14 | 30;

export type OfferViewSummary = {
  total: number;
  top: Array<{
    id: string;
    name: string;
    view_count: number;
  }>;
  days: OfferViewDay[];
};

export type CompanyShop = {
  id: string;
  name: string;
  street?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  village?: string | null;
  municipality?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  parent_id?: string | null;
  is_active?: boolean;
  logo_url?: string | null;
  subscribed?: boolean;
  pending_offers_count?: number;
  is_open_24_7?: boolean;
};

export type ManagerPendingOffer = {
  id: string;
  title: string;
  is_standalone?: boolean;
  business_name?: string | null;
};

export type ManagerAccount = {
  id: string;
  name: string;
  email: string;
  shops: Array<{ id: string; name: string; city?: string | null }>;
  pending_offers?: ManagerPendingOffer[];
};

export type AdminAccount = {
  id: string;
  name: string;
  email: string;
  is_super_admin: boolean;
  must_change_password: boolean;
  created_at: string | null;
};

export type User = {
  id: string;
  name: string;
  email: string;
  must_change_password?: boolean;
  roles?: string[];
  permissions?: string[];
};

export type Paginated<T> = {
  data: T[];
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  links?: unknown;
};
