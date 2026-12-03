export type Collection = "Contemporary" | "Heritage";
export type Fulfilment = "Ready to ship" | "Made to order" | "Limited edition";
export type Status = "live" | "draft" | "sold out";
export type Tier = "Objects" | "Sculptures" | "Statements";

export interface Product {
  name: string;
  slug: string;
  collection: Collection;
  tier: Tier;
  space: string[]; // Living Room, Entryway, Study, Shelf & Desk
  status: Status;
  tagline: string;
  description: string;
  inspiration: string;
  price: number; // INR, GST included
  fulfilment: Fulfilment;
  leadTimeDays: number;
  editionSize: number; // 0 when not an edition
  editionClaimed: number;
  stock: number; // used for "Ready to ship"
  material: string;
  finish: string;
  dimensions: string;
  weight: string;
  care: string;
  heroImage: string;
  galleryImages: string[];
  modelUrl: string;
  featured: boolean;
}
