-- The small library database of the course Database Systems. All books, people and loans are invented.
PRAGMA foreign_keys = ON;

CREATE TABLE books (
  book_id INTEGER PRIMARY KEY,
  title   TEXT NOT NULL,
  author  TEXT NOT NULL,
  year    INTEGER,
  copies  INTEGER NOT NULL
);

CREATE TABLE members (
  member_id INTEGER PRIMARY KEY,
  name      TEXT NOT NULL,
  phone     TEXT
);

CREATE TABLE loans (
  loan_id     INTEGER PRIMARY KEY,
  book_id     INTEGER NOT NULL REFERENCES books (book_id),
  member_id   INTEGER NOT NULL REFERENCES members (member_id),
  loan_date   TEXT NOT NULL,
  return_date TEXT
);

INSERT INTO books (book_id, title, author, year, copies) VALUES
  (1, 'The Olive Road',        'Mariam Haddad', 2011, 3),
  (2, 'Stars over the Valley', 'Issa Mansour',  2018, 2),
  (3, 'A Short Winter',        'Mariam Haddad', 2020, 1),
  (4, 'Bread and Letters',     'Laila Odeh',    1998, 4),
  (5, 'The Clockmaker',        'Issa Mansour',  2005, 1),
  (6, 'Maps of Water',         'Laila Odeh',    NULL, 2);

INSERT INTO members (member_id, name, phone) VALUES
  (1, 'Amal',  '555-0101'),
  (2, 'Basel', '555-0102'),
  (3, 'Dana',  NULL),
  (4, 'Hadi',  '555-0104');

INSERT INTO loans (loan_id, book_id, member_id, loan_date, return_date) VALUES
  (1, 1, 1, '2026-03-02', '2026-03-12'),
  (2, 3, 2, '2026-03-04', NULL),
  (3, 4, 1, '2026-03-12', NULL),
  (4, 2, 3, '2026-03-15', '2026-03-20'),
  (5, 1, 2, '2026-03-21', NULL);
