import os

import numpy as np
import pandas as pd

# Örnek veri seti oluşturucu
OUTPUT_DIR = os.path.dirname(__file__)

np.random.seed(42)
n_rows = 1500

dates = pd.date_range(start="2024-01-01", periods=n_rows, freq="h")
products = ["iPhone 15", "Samsung S24", "MacBook Air", "Nike Air Force", "Xiaomi Redmi"]
categories = ["Elektronik", "Elektronik", "Elektronik", "Giyim", "Elektronik"]
cities = ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya"]

product_cat_map = dict(zip(products, categories))
chosen_products = np.random.choice(products, size=n_rows)
chosen_categories = [product_cat_map[p] for p in chosen_products]

quantities = np.random.randint(1, 5, size=n_rows)
prices = np.random.choice([1200, 850, 2200, 150, 450], size=n_rows)
discounts = np.random.choice([0.0, 0.05, 0.1, 0.15, 0.2], size=n_rows)
revenues = np.round(quantities * prices * (1 - discounts), 2)

# Bazı anomaliler ekle
revenues[50] = 95000.0
revenues[200] = 120000.0

df = pd.DataFrame({
    "Date": dates,
    "Order_ID": [f"ORD-{1000 + i}" for i in range(n_rows)],
    "Customer_ID": [f"CUST-{np.random.randint(100, 500)}" for _ in range(n_rows)],
    "Product": chosen_products,
    "Category": chosen_categories,
    "City": np.random.choice(cities, size=n_rows),
    "Quantity": quantities,
    "Price": prices,
    "Discount": discounts,
    "Revenue": revenues
})

sample_path = os.path.join(OUTPUT_DIR, "sales_data_sample.csv")
df.to_csv(sample_path, index=False)
print(f"Sample dataset created at: {sample_path}")
