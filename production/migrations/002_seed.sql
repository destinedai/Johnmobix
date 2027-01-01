INSERT INTO categories (slug,name,sort) VALUES
 ('iphone','iPhone',1),('samsung','Samsung',2),('pixel','Google Pixel',3),('tecno','Tecno',4),
 ('infinix','Infinix',5),('xiaomi','Xiaomi',6),('tablets','Tablets',7),('laptops','Laptops',8),
 ('smartwatches','Smartwatches',9),('earbuds','Earbuds',10),('accessories','Accessories',11)
ON CONFLICT (slug) DO NOTHING;
-- SAMPLE products (is_sample=true, market-guide prices). Replace with real stock via admin.
INSERT INTO products (slug,name,category,condition,storage,price_ngn,description,is_sample) VALUES
 ('sample-iphone-13','SAMPLE — iPhone 13','iphone','UK Grade A','128GB',520000,'Sample listing. Confirm price & availability on WhatsApp.',true),
 ('sample-samsung-a55','SAMPLE — Samsung Galaxy A55','samsung','Brand New','256GB',485000,'Sample listing. Confirm price & availability on WhatsApp.',true),
 ('sample-tecno-spark','SAMPLE — Tecno Spark 20 Pro','tecno','Brand New','256GB',185000,'Sample listing. Confirm price & availability on WhatsApp.',true)
ON CONFLICT (slug) DO NOTHING;
