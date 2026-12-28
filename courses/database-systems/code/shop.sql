-- The shop database of the course Database Systems. All people, products and orders are invented.
-- Prices are in shekels. Dates are written year-month-day.
PRAGMA foreign_keys = ON;

CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  city        TEXT,
  email       TEXT UNIQUE,
  joined      TEXT NOT NULL
);

CREATE TABLE employees (
  employee_id INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  job         TEXT NOT NULL,
  manager_id  INTEGER REFERENCES employees (employee_id)
);

CREATE TABLE products (
  product_id INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  category   TEXT NOT NULL,
  price      REAL NOT NULL CHECK (price > 0),
  stock      INTEGER NOT NULL CHECK (stock >= 0)
);

CREATE TABLE orders (
  order_id    INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers (customer_id),
  employee_id INTEGER REFERENCES employees (employee_id),
  order_date  TEXT NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('paid', 'open', 'cancelled'))
);

CREATE TABLE order_items (
  order_id   INTEGER NOT NULL REFERENCES orders (order_id),
  product_id INTEGER NOT NULL REFERENCES products (product_id),
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  unit_price REAL NOT NULL,
  PRIMARY KEY (order_id, product_id)
);

INSERT INTO customers (customer_id, name, city, email, joined) VALUES
  (1, 'Amal',  'Hebron',    'amal@example.com',  '2025-09-14'),
  (2, 'Basel', 'Nablus',    'basel@example.com', '2025-10-02'),
  (3, 'Dana',  'Ramallah',  'dana@example.com',  '2025-10-20'),
  (4, 'Hadi',  'Hebron',    NULL,                '2025-11-05'),
  (5, 'Lina',  'Jericho',   'lina@example.com',  '2025-12-11'),
  (6, 'Omar',  'Ramallah',  'omar@example.com',  '2026-01-08'),
  (7, 'Rania', 'Nablus',    NULL,                '2026-01-23'),
  (8, 'Sami',  NULL,        'sami@example.com',  '2026-02-03'),
  (9, 'Huda',  'Hebron',    'huda@example.com',  '2026-02-17');

INSERT INTO employees (employee_id, name, job, manager_id) VALUES
  (1, 'Nadia',  'manager', NULL),
  (2, 'Karim',  'sales',   1),
  (3, 'Salma',  'sales',   1),
  (4, 'Yousef', 'storage', 1),
  (5, 'Tala',   'trainee', 2);

INSERT INTO products (product_id, name, category, price, stock) VALUES
  (1,  'Notebook',    'paper',       8.5,  120),
  (2,  'Pen',         'writing',     3.0,  300),
  (3,  'Pencil',      'writing',     1.5,  250),
  (4,  'Backpack',    'bags',      120.0,   14),
  (5,  'Desk lamp',   'electronics', 75.0,   9),
  (6,  'Calculator',  'electronics', 60.0,  22),
  (7,  'Ruler',       'writing',     4.0,   80),
  (8,  'Drawing pad', 'paper',      22.0,   35),
  (9,  'Laptop bag',  'bags',      150.0,    0),
  (10, 'Headphones',  'electronics', 95.0,  17);

INSERT INTO orders (order_id, customer_id, employee_id, order_date, status) VALUES
  (101, 1, 2,    '2026-01-05', 'paid'),
  (102, 2, 3,    '2026-01-12', 'paid'),
  (103, 1, NULL, '2026-01-19', 'paid'),
  (104, 3, 2,    '2026-02-02', 'paid'),
  (105, 4, 3,    '2026-02-02', 'cancelled'),
  (106, 6, NULL, '2026-02-14', 'paid'),
  (107, 1, 2,    '2026-02-21', 'open'),
  (108, 2, NULL, '2026-03-01', 'paid'),
  (109, 7, 5,    '2026-03-09', 'paid'),
  (110, 3, 3,    '2026-03-15', 'open'),
  (111, 6, 2,    '2026-03-15', 'paid'),
  (112, 9, NULL, '2026-03-28', 'open');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
  (101, 1, 4,   8.0),
  (101, 2, 10,  3.0),
  (102, 4, 1, 120.0),
  (103, 5, 1,  75.0),
  (103, 2, 2,   3.0),
  (104, 6, 1,  60.0),
  (104, 1, 2,   8.0),
  (104, 7, 1,   4.0),
  (105, 10, 1, 95.0),
  (106, 8, 3,  22.0),
  (106, 3, 6,   1.5),
  (107, 10, 1, 90.0),
  (108, 1, 10,  8.5),
  (108, 2, 5,   3.0),
  (109, 6, 2,  60.0),
  (110, 4, 1, 120.0),
  (110, 5, 2,  75.0),
  (111, 2, 20,  2.5),
  (112, 8, 1,  22.0),
  (112, 7, 2,   4.0);
