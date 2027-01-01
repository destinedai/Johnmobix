export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2347067500343";
export const waLink = (text: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
export const CATEGORIES = [
  ["iphone","iPhone"],["samsung","Samsung"],["pixel","Google Pixel"],["tecno","Tecno"],
  ["infinix","Infinix"],["xiaomi","Xiaomi"],["tablets","Tablets"],["laptops","Laptops"],
  ["smartwatches","Smartwatches"],["earbuds","Earbuds"],["accessories","Accessories"],
] as const;
export type CategorySlug = typeof CATEGORIES[number][0];
export type Condition = "Brand New" | "UK Grade A" | "UK Grade B" | "UK Grade C";
export interface Product { id:string; slug:string; name:string; category:string; condition:Condition;
  storage?:string; priceNgn:number; imageUrl?:string; description:string; isSample:true;
  availability:"Confirm availability"; }
// SAMPLE listings only. Market-guide prices — confirm final price & availability on
// WhatsApp before payment. No invented stock, ratings, reviews or discounts.
const p=(id:string,name:string,category:string,condition:Condition,storage:string,priceNgn:number,description:string):Product=>({
  id,slug:id,name:`SAMPLE — ${name}`,category,condition,storage,priceNgn,description,isSample:true,availability:"Confirm availability"});
export const SAMPLE_PRODUCTS: Product[] = [
  p("sample-iphone-13","iPhone 13","iphone","UK Grade A","128GB",520000,"UK Grade A example. Battery health and exact unit confirmed before payment."),
  p("sample-iphone-12","iPhone 12","iphone","UK Grade B","128GB",380000,"UK Grade B example — light cosmetic marks may be present; photos sent on WhatsApp."),
  p("sample-iphone-11","iPhone 11","iphone","UK Grade C","64GB",260000,"UK Grade C example — visible wear possible; fully tested, condition disclosed first."),
  p("sample-samsung-s23","Samsung Galaxy S23","samsung","UK Grade A","256GB",610000,"UK Grade A example."),
  p("sample-samsung-a55","Samsung Galaxy A55","samsung","Brand New","256GB",485000,"Brand new, sealed example."),
  p("sample-pixel-8","Google Pixel 8","pixel","UK Grade A","128GB",540000,"UK Grade A example."),
  p("sample-tecno-spark","Tecno Spark 20 Pro","tecno","Brand New","256GB",185000,"Brand new example."),
  p("sample-infinix-note","Infinix Note 40","infinix","Brand New","256GB",320000,"Brand new example."),
  p("sample-xiaomi-redmi","Xiaomi Redmi Note 13","xiaomi","Brand New","256GB",265000,"Brand new example."),
  p("sample-ipad-10","iPad 10th Gen","tablets","UK Grade A","64GB Wi-Fi",430000,"UK Grade A tablet example."),
  p("sample-laptop-hp","HP EliteBook 840 G8","laptops","UK Grade B","16GB / 512GB SSD",520000,"UK Grade B laptop example; battery report shared before payment."),
  p("sample-watch","Smartwatch (assorted)","smartwatches","Brand New","Bluetooth",45000,"Brand new example; exact model confirmed on WhatsApp."),
  p("sample-earbuds","Wireless Earbuds (assorted)","earbuds","Brand New","Bluetooth",25000,"Brand new example; exact model confirmed on WhatsApp."),
  p("sample-accessory","Charger / Cable / Case","accessories","Brand New","Assorted",8000,"Accessories example; tell us your phone model."),
];
export const DELIVERY = [
  { id:"pickup", label:"Pickup — Eke Awka, Amawbia", feeNgn:0 },
  { id:"awka", label:"Delivery — Awka / Amawbia", feeNgn:2000 },
  { id:"anambra", label:"Delivery — Anambra State", feeNgn:3500 },
  { id:"nationwide", label:"Delivery — Nationwide", feeNgn:5000 },
] as const;
export const formatNgn=(n:number)=>"₦"+n.toLocaleString("en-NG");
