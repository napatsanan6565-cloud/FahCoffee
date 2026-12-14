export type MenuCategory = 'coffee' | 'pastry';

export type TemperatureOption = 'ร้อน (Hot)' | 'เย็น (Iced)';
export type SweetnessLevel = '0% ไม่หวาน' | '25% หวานน้อยมาก' | '50% หวานน้อย' | '100% ปกติ';
export type MilkOptionId = 'dairy' | 'oat' | 'almond' | 'none';
export type BeanOptionId = 'house' | 'ethiopia';
export type PastryWarmingOption = 'อุ่นร้อนพร้อมทาน' | 'แยกแพ็กสำหรับอุ่นเอง';

export interface MilkOption {
  id: MilkOptionId;
  label: string;
  priceDelta: number;
}

export interface BeanOption {
  id: BeanOptionId;
  label: string;
  originNote: string;
  priceDelta: number;
}

export interface MenuItem {
  id: string;
  nameTh: string;
  nameEn: string;
  category: MenuCategory;
  subCategory: string;
  originTag: string;
  featuredTag?: string;
  isFeatured: boolean;
  price: number;
  description: string;
  tastingNotes: string;
  imageUrl?: string;
  illustrationKey?: 'pour-over' | 'matcha' | 'cold-brew' | 'canele';
  supportsTemperature?: TemperatureOption[];
  supportsSweetness?: boolean;
  supportsMilk?: boolean;
  supportsBeanSelection?: boolean;
  supportsExtraShot?: boolean;
  supportsWarming?: boolean;
  volumeOrWeight: string;
}

export interface CartCustomization {
  temperature?: TemperatureOption;
  sweetness?: SweetnessLevel;
  milkId?: MilkOptionId;
  beanId?: BeanOptionId;
  extraShot?: boolean;
  warming?: PastryWarmingOption;
  note?: string;
}

export interface CartItem {
  cartItemId: string;
  menuItem: MenuItem;
  quantity: number;
  unitPrice: number;
  customization: CartCustomization;
}

export type DeliveryMethod = 'delivery' | 'pickup';
export type PaymentMethod = 'promptpay' | 'card' | 'cod';
export type OrderStatus = 'confirmed' | 'preparing' | 'ready' | 'completed';

export interface CustomerDetails {
  name: string;
  phone: string;
  address: string;
  branchNote?: string;
}

export interface Order {
  orderNumber: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  customer: CustomerDetails;
  status: OrderStatus;
  estimatedMinutes: number;
}
