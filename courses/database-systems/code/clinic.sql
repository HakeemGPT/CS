-- The clinic database of Lesson 12.3, Database Systems. All people, doctors and visits are invented.
-- Prices are in shekels. Times are written year-month-day hour:minute.
PRAGMA foreign_keys = ON;

CREATE TABLE doctors (
  doctor_id  INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  speciality TEXT NOT NULL
);

CREATE TABLE patients (
  patient_id       INTEGER PRIMARY KEY,
  name             TEXT NOT NULL,
  birth_date       TEXT NOT NULL,
  phone            TEXT,
  family_doctor_id INTEGER REFERENCES doctors (doctor_id)
);

CREATE TABLE treatments (
  treatment_id INTEGER PRIMARY KEY,
  name         TEXT NOT NULL UNIQUE,
  price        REAL NOT NULL CHECK (price > 0)
);

CREATE TABLE appointments (
  appointment_id INTEGER PRIMARY KEY,
  patient_id     INTEGER NOT NULL REFERENCES patients (patient_id),
  doctor_id      INTEGER NOT NULL REFERENCES doctors (doctor_id),
  starts_at      TEXT NOT NULL
                 CHECK (starts_at LIKE '____-__-__ __:__' AND substr(starts_at, 15) IN ('00', '30')),
  status         TEXT NOT NULL DEFAULT 'booked'
                 CHECK (status IN ('booked', 'done', 'missed', 'cancelled'))
);

CREATE TABLE appointment_treatments (
  appointment_id INTEGER NOT NULL REFERENCES appointments (appointment_id),
  treatment_id   INTEGER NOT NULL REFERENCES treatments (treatment_id),
  price_charged  REAL NOT NULL CHECK (price_charged >= 0),
  PRIMARY KEY (appointment_id, treatment_id)
);

-- One doctor, one time, one patient. Cancelled appointments do not count.
CREATE UNIQUE INDEX one_patient_per_slot
ON appointments (doctor_id, starts_at)
WHERE status <> 'cancelled';

-- For the history of one patient, in order of time.
CREATE INDEX appointments_by_patient
ON appointments (patient_id, starts_at);

INSERT INTO doctors (doctor_id, name, speciality) VALUES
  (1, 'Samira', 'general medicine'),
  (2, 'Tariq',  'children'),
  (3, 'Noor',   'skin');

INSERT INTO patients (patient_id, name, birth_date, phone, family_doctor_id) VALUES
  (1, 'Lina',  '1988-05-12', '555-0201', 1),
  (2, 'Omar',  '1979-11-03', '555-0202', 1),
  (3, 'Dana',  '1995-02-20', '555-0203', NULL),
  (4, 'Adam',  '2019-08-14', '555-0203', 2),
  (5, 'Huda',  '1951-01-30', NULL,       1),
  (6, 'Basel', '2001-06-09', '555-0206', NULL),
  (7, 'Maya',  '2022-03-27', '555-0201', 2),
  (8, 'Hadi',  '1990-12-01', '555-0208', NULL);

INSERT INTO treatments (treatment_id, name, price) VALUES
  (1, 'Consultation', 80.0),
  (2, 'Blood test',   45.0),
  (3, 'Vaccination',  60.0),
  (4, 'Dressing',     30.0),
  (5, 'Allergy test', 110.0),
  (6, 'ECG',          90.0);

INSERT INTO appointments (appointment_id, patient_id, doctor_id, starts_at, status) VALUES
  (1,  1, 1, '2026-04-06 09:00', 'done'),
  (2,  2, 1, '2026-04-06 09:30', 'done'),
  (3,  4, 2, '2026-04-06 09:00', 'done'),
  (4,  5, 1, '2026-04-06 10:00', 'missed'),
  (5,  7, 2, '2026-04-06 10:30', 'done'),
  (6,  3, 1, '2026-04-07 09:00', 'cancelled'),
  (7,  6, 1, '2026-04-07 09:30', 'done'),
  (8,  2, 1, '2026-04-13 09:00', 'missed'),
  (9,  1, 1, '2026-04-13 09:30', 'done'),
  (10, 4, 2, '2026-04-13 09:00', 'done'),
  (11, 3, 1, '2026-04-20 09:00', 'booked'),
  (12, 2, 1, '2026-04-20 09:30', 'booked'),
  (13, 7, 2, '2026-04-20 09:00', 'booked'),
  (14, 5, 1, '2026-04-20 10:00', 'booked');

-- A consultation cost 70 shekels until 10 April 2026, and 80 since then.
INSERT INTO appointment_treatments (appointment_id, treatment_id, price_charged) VALUES
  (1,  1, 70.0),
  (1,  2, 45.0),
  (2,  1, 70.0),
  (3,  1, 70.0),
  (3,  3, 60.0),
  (5,  1, 70.0),
  (5,  3, 60.0),
  (9,  1, 80.0),
  (9,  4, 30.0),
  (10, 1, 80.0),
  (10, 5, 110.0);
