from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from typing import Optional, List
import sqlite3
import hashlib
import jwt
import datetime
import os

app = FastAPI(title="Car Rental API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = "carrental_secret_2024"
ALGORITHM = "HS256"
DB_PATH = "carrental.db"

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# ─── DB Init ──────────────────────────────────────────────────────────────────

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            email TEXT PRIMARY KEY,
            fname TEXT NOT NULL,
            lname TEXT NOT NULL,
            lic_num TEXT NOT NULL,
            phone TEXT NOT NULL,
            password TEXT NOT NULL,
            gender TEXT NOT NULL,
            role TEXT DEFAULT 'user'
        );
        CREATE TABLE IF NOT EXISTS cars (
            car_id INTEGER PRIMARY KEY AUTOINCREMENT,
            car_name TEXT NOT NULL,
            fuel_type TEXT NOT NULL,
            capacity INTEGER NOT NULL,
            price INTEGER NOT NULL,
            car_img TEXT NOT NULL,
            available TEXT DEFAULT 'Y'
        );
        CREATE TABLE IF NOT EXISTS booking (
            book_id INTEGER PRIMARY KEY AUTOINCREMENT,
            car_id INTEGER NOT NULL,
            email TEXT NOT NULL,
            book_place TEXT NOT NULL,
            book_date TEXT NOT NULL,
            duration INTEGER NOT NULL,
            phone_number TEXT NOT NULL,
            destination TEXT NOT NULL,
            return_date TEXT NOT NULL,
            price INTEGER NOT NULL,
            book_status TEXT DEFAULT 'UNDER PROCESSING',
            FOREIGN KEY (car_id) REFERENCES cars(car_id),
            FOREIGN KEY (email) REFERENCES users(email)
        );
        CREATE TABLE IF NOT EXISTS payment (
            pay_id INTEGER PRIMARY KEY AUTOINCREMENT,
            book_id INTEGER UNIQUE NOT NULL,
            payment_method TEXT NOT NULL,
            card_no TEXT,
            exp_date TEXT,
            cvv TEXT,
            upi_id TEXT,
            price INTEGER NOT NULL,
            FOREIGN KEY (book_id) REFERENCES booking(book_id)
        );
        CREATE TABLE IF NOT EXISTS feedback (
            fed_id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL,
            comment TEXT NOT NULL,
            FOREIGN KEY (email) REFERENCES users(email)
        );
        CREATE TABLE IF NOT EXISTS admin (
            admin_id TEXT PRIMARY KEY,
            admin_password TEXT NOT NULL
        );
    """)
    # Seed admin
    c.execute("INSERT OR IGNORE INTO admin VALUES ('ADMIN', 'ADMIN')")
    # Seed cars
    cars = [
        ("FERRARI", "PETROL", 5, 5000, "ferrari.jpg", "Y"),
        ("LAMBORGHINI", "DIESEL", 6, 7000, "lamborghini.webp", "Y"),
        ("PORSCHE", "GAS", 4, 3000, "porsche.jpg", "Y"),
        ("SWIFT", "DIESEL", 5, 1000, "swift.jpg", "Y"),
    ]
    for car in cars:
        c.execute("INSERT OR IGNORE INTO cars (car_name,fuel_type,capacity,price,car_img,available) SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM cars WHERE car_name=?)", (*car, car[0]))
    conn.commit()
    conn.close()

init_db()

# ─── Helpers ──────────────────────────────────────────────────────────────────

def hash_password(pwd: str) -> str:
    return hashlib.md5(pwd.encode()).hexdigest()

def create_token(data: dict) -> str:
    payload = data.copy()
    payload["exp"] = datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

def get_current_user(token: str = Depends(oauth2_scheme), db: sqlite3.Connection = Depends(get_db)):
    payload = decode_token(token)
    email = payload.get("sub")
    role = payload.get("role", "user")
    if not email:
        raise HTTPException(status_code=401, detail="Invalid token")
    return {"email": email, "role": role}

# ─── Models ───────────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    email: str
    fname: str
    lname: str
    lic_num: str
    phone: str
    password: str
    gender: str

class BookingCreate(BaseModel):
    car_id: int
    book_place: str
    book_date: str
    duration: int
    phone_number: str
    destination: str
    return_date: str

class PaymentCreate(BaseModel):
    book_id: int
    payment_method: str
    card_no: Optional[str] = None
    exp_date: Optional[str] = None
    cvv: Optional[str] = None
    upi_id: Optional[str] = None

class FeedbackCreate(BaseModel):
    comment: str

class CarCreate(BaseModel):
    car_name: str
    fuel_type: str
    capacity: int
    price: int
    car_img: str
    available: str = "Y"

class AdminLogin(BaseModel):
    admin_id: str
    admin_password: str

# ─── Auth Routes ──────────────────────────────────────────────────────────────

@app.post("/register")
def register(user: UserRegister, db: sqlite3.Connection = Depends(get_db)):
    existing = db.execute("SELECT email FROM users WHERE email=?", (user.email,)).fetchone()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    db.execute(
        "INSERT INTO users VALUES (?,?,?,?,?,?,?,'user')",
        (user.email, user.fname, user.lname, user.lic_num, user.phone, hash_password(user.password), user.gender)
    )
    db.commit()
    return {"message": "Registration successful"}

@app.post("/login")
def login(form: OAuth2PasswordRequestForm = Depends(), db: sqlite3.Connection = Depends(get_db)):
    row = db.execute("SELECT * FROM users WHERE email=?", (form.username,)).fetchone()
    if not row or row["password"] != hash_password(form.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token({"sub": row["email"], "role": "user", "name": row["fname"] + " " + row["lname"]})
    return {"access_token": token, "token_type": "bearer", "name": row["fname"] + " " + row["lname"], "role": "user"}

@app.post("/admin/login")
def admin_login(body: AdminLogin, db: sqlite3.Connection = Depends(get_db)):
    row = db.execute("SELECT * FROM admin WHERE admin_id=? AND admin_password=?", (body.admin_id, body.admin_password)).fetchone()
    if not row:
        raise HTTPException(status_code=401, detail="Invalid admin credentials")
    token = create_token({"sub": body.admin_id, "role": "admin", "name": "Administrator"})
    return {"access_token": token, "token_type": "bearer", "name": "Administrator", "role": "admin"}

@app.get("/me")
def me(current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    if current_user["role"] == "admin":
        return {"email": current_user["email"], "fname": "Admin", "lname": "", "role": "admin"}
    row = db.execute("SELECT * FROM users WHERE email=?", (current_user["email"],)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    return dict(row)

# ─── Cars ─────────────────────────────────────────────────────────────────────

@app.get("/cars")
def get_cars(db: sqlite3.Connection = Depends(get_db)):
    rows = db.execute("SELECT * FROM cars").fetchall()
    return [dict(r) for r in rows]

@app.post("/cars")
def add_car(car: CarCreate, current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    db.execute(
        "INSERT INTO cars (car_name,fuel_type,capacity,price,car_img,available) VALUES (?,?,?,?,?,?)",
        (car.car_name, car.fuel_type, car.capacity, car.price, car.car_img, car.available)
    )
    db.commit()
    return {"message": "Car added"}

@app.delete("/cars/{car_id}")
def delete_car(car_id: int, current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    db.execute("DELETE FROM cars WHERE car_id=?", (car_id,))
    db.commit()
    return {"message": "Car deleted"}

@app.patch("/cars/{car_id}")
def update_car_availability(car_id: int, body: dict, current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    db.execute("UPDATE cars SET available=? WHERE car_id=?", (body.get("available"), car_id))
    db.commit()
    return {"message": "Updated"}

# ─── Bookings ─────────────────────────────────────────────────────────────────

@app.post("/bookings")
def create_booking(b: BookingCreate, current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    car = db.execute("SELECT * FROM cars WHERE car_id=?", (b.car_id,)).fetchone()
    if not car or car["available"] != "Y":
        raise HTTPException(status_code=400, detail="Car not available")
    price = car["price"] * b.duration
    db.execute(
        "INSERT INTO booking (car_id,email,book_place,book_date,duration,phone_number,destination,return_date,price) VALUES (?,?,?,?,?,?,?,?,?)",
        (b.car_id, current_user["email"], b.book_place, b.book_date, b.duration, b.phone_number, b.destination, b.return_date, price)
    )
    db.commit()
    book_id = db.execute("SELECT last_insert_rowid()").fetchone()[0]
    return {"message": "Booking created", "book_id": book_id, "price": price}

@app.get("/bookings/my")
def my_bookings(current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    rows = db.execute(
        "SELECT b.*, c.car_name, c.car_img FROM booking b JOIN cars c ON b.car_id=c.car_id WHERE b.email=? ORDER BY b.book_id DESC",
        (current_user["email"],)
    ).fetchall()
    return [dict(r) for r in rows]

@app.get("/bookings/all")
def all_bookings(current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    rows = db.execute(
        "SELECT b.*, c.car_name FROM booking b JOIN cars c ON b.car_id=c.car_id ORDER BY b.book_id DESC"
    ).fetchall()
    return [dict(r) for r in rows]

@app.patch("/bookings/{book_id}/approve")
def approve_booking(book_id: int, current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    db.execute("UPDATE booking SET book_status='APPROVED' WHERE book_id=?", (book_id,))
    db.commit()
    return {"message": "Approved"}

@app.patch("/bookings/{book_id}/return")
def return_booking(book_id: int, current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    row = db.execute("SELECT car_id FROM booking WHERE book_id=?", (book_id,)).fetchone()
    if row:
        db.execute("UPDATE cars SET available='Y' WHERE car_id=?", (row["car_id"],))
    db.execute("UPDATE booking SET book_status='RETURNED' WHERE book_id=?", (book_id,))
    db.commit()
    return {"message": "Returned"}

@app.delete("/bookings/{book_id}")
def cancel_booking(book_id: int, current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    db.execute("DELETE FROM booking WHERE book_id=?", (book_id,))
    db.commit()
    return {"message": "Cancelled"}

# ─── Payment ──────────────────────────────────────────────────────────────────

@app.post("/payment")
def make_payment(p: PaymentCreate, current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    booking = db.execute("SELECT * FROM booking WHERE book_id=?", (p.book_id,)).fetchone()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    existing = db.execute("SELECT pay_id FROM payment WHERE book_id=?", (p.book_id,)).fetchone()
    if existing:
        raise HTTPException(status_code=400, detail="Already paid")
    db.execute(
        "INSERT INTO payment (book_id,payment_method,card_no,exp_date,cvv,upi_id,price) VALUES (?,?,?,?,?,?,?)",
        (p.book_id, p.payment_method, p.card_no, p.exp_date, p.cvv, p.upi_id, booking["price"])
    )
    # Mark car unavailable
    db.execute("UPDATE cars SET available='N' WHERE car_id=?", (booking["car_id"],))
    db.commit()
    return {"message": "Payment successful"}

# ─── Feedback ─────────────────────────────────────────────────────────────────

@app.post("/feedback")
def submit_feedback(f: FeedbackCreate, current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    db.execute("INSERT INTO feedback (email,comment) VALUES (?,?)", (current_user["email"], f.comment))
    db.commit()
    return {"message": "Feedback submitted"}

@app.get("/feedback")
def get_feedback(current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    rows = db.execute("SELECT * FROM feedback ORDER BY fed_id DESC").fetchall()
    return [dict(r) for r in rows]

# ─── Users (admin) ────────────────────────────────────────────────────────────

@app.get("/users")
def get_users(current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    rows = db.execute("SELECT email,fname,lname,lic_num,phone,gender FROM users").fetchall()
    return [dict(r) for r in rows]

@app.delete("/users/{email}")
def delete_user(email: str, current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    db.execute("DELETE FROM users WHERE email=?", (email,))
    db.commit()
    return {"message": "User deleted"}

# ─── Stats (admin dashboard) ──────────────────────────────────────────────────

@app.get("/stats")
def get_stats(current_user=Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    total_bookings = db.execute("SELECT COUNT(*) as c FROM booking").fetchone()["c"]
    total_users = db.execute("SELECT COUNT(*) as c FROM users").fetchone()["c"]
    total_cars = db.execute("SELECT COUNT(*) as c FROM cars").fetchone()["c"]
    total_revenue = db.execute("SELECT SUM(price) as s FROM payment").fetchone()["s"] or 0
    pending = db.execute("SELECT COUNT(*) as c FROM booking WHERE book_status='UNDER PROCESSING'").fetchone()["c"]
    return {
        "total_bookings": total_bookings,
        "total_users": total_users,
        "total_cars": total_cars,
        "total_revenue": total_revenue,
        "pending_bookings": pending
    }
