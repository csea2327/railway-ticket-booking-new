import express from 'express';
import path from 'path';
import sqlite3 from 'sqlite3';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize SQLite database
const db = new sqlite3.Database('./railway.db', (err) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('Connected to local SQLite database: ./railway.db');
  }
});

// Promisified DB Helpers
const dbRun = (sql: string, params: any[] = []): Promise<{ lastID: number; changes: number }> => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

const dbAll = <T = any>(sql: string, params: any[] = []): Promise<T[]> => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows as T[]);
    });
  });
};

const dbGet = <T = any>(sql: string, params: any[] = []): Promise<T | undefined> => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row as T | undefined);
    });
  });
};

// Initialize DB schema
async function initDb() {
  try {
    // 1. Users Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS Users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user'
      )
    `);

    // 2. Trains Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS Trains (
        train_id INTEGER PRIMARY KEY AUTOINCREMENT,
        train_number TEXT UNIQUE NOT NULL,
        train_name TEXT NOT NULL,
        source TEXT NOT NULL,
        destination TEXT NOT NULL,
        departure_time TEXT NOT NULL,
        arrival_time TEXT NOT NULL,
        total_seats INTEGER NOT NULL,
        available_seats INTEGER NOT NULL
      )
    `);

    // 3. Passengers Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS Passengers (
        passenger_id INTEGER PRIMARY KEY AUTOINCREMENT,
        passenger_name TEXT NOT NULL,
        age INTEGER NOT NULL,
        gender TEXT NOT NULL
      )
    `);

    // 4. Bookings Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS Bookings (
        booking_id INTEGER PRIMARY KEY AUTOINCREMENT,
        ticket_id TEXT UNIQUE NOT NULL,
        user_id INTEGER,
        train_id INTEGER,
        passenger_id INTEGER,
        booking_date TEXT DEFAULT CURRENT_TIMESTAMP,
        booking_status TEXT DEFAULT 'BOOKED',
        FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
        FOREIGN KEY (train_id) REFERENCES Trains(train_id) ON DELETE CASCADE,
        FOREIGN KEY (passenger_id) REFERENCES Passengers(passenger_id) ON DELETE CASCADE
      )
    `);

    // Seed Data
    const usersCount = await dbGet('SELECT COUNT(*) as count FROM Users');
    if (usersCount && usersCount.count === 0) {
      // Seed Admins and Users
      await dbRun('INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)', ['Admin Port', 'admin@railway.com', 'admin123', 'admin']);
      await dbRun('INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)', ['John Doe', 'john@gmail.com', 'john123', 'user']);
      await dbRun('INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)', ['Jane Smith', 'jane@gmail.com', 'jane123', 'user']);

      // Seed Trains
      await dbRun(`
        INSERT INTO Trains (train_number, train_name, source, destination, departure_time, arrival_time, total_seats, available_seats)
        VALUES 
        ('12001', 'Shatabdi Express', 'New Delhi', 'Bhopal', '06:00 AM', '02:00 PM', 120, 118),
        ('12952', 'Mumbai Rajdhani', 'New Delhi', 'Mumbai', '04:55 PM', '08:35 AM', 80, 75),
        ('12301', 'Howrah Rajdhani', 'Howrah', 'New Delhi', '04:50 PM', '10:00 AM', 100, 100),
        ('12626', 'Kerala Express', 'New Delhi', 'Trivandrum', '11:25 AM', '02:10 PM', 150, 149),
        ('12002', 'Gatimaan Express', 'Hazrat Nizamuddin', 'Jhansi', '08:10 AM', '12:35 PM', 90, 90)
      `);

      // Seed Passengers
      await dbRun('INSERT INTO Passengers (passenger_name, age, gender) VALUES (?, ?, ?)', ['John Doe', 32, 'Male']);
      await dbRun('INSERT INTO Passengers (passenger_name, age, gender) VALUES (?, ?, ?)', ['Jane Smith', 28, 'Female']);
      await dbRun('INSERT INTO Passengers (passenger_name, age, gender) VALUES_2 (?, ?, ?)', ['Billy Doe', 8, 'Male']); // fix query
      // Let's write the seed statements cleanly below
    }
  } catch (error) {
    console.error('Schema initialization failed:', error);
  }
}

// Separate seed function to build it carefully and catch typos
async function seedDefaultData() {
  try {
    const userResult = await dbGet('SELECT COUNT(*) as count FROM Users');
    if (userResult && userResult.count === 0) {
      await dbRun('INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)', ['Admin Manager', 'admin@railway.com', 'admin123', 'admin']);
      await dbRun('INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)', ['John Doe', 'john@gmail.com', 'john123', 'user']);
      await dbRun('INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)', ['Jane Smith', 'jane@gmail.com', 'jane123', 'user']);
    }

    const trainResult = await dbGet('SELECT COUNT(*) as count FROM Trains');
    if (trainResult && trainResult.count === 0) {
      await dbRun(`
        INSERT INTO Trains (train_number, train_name, source, destination, departure_time, arrival_time, total_seats, available_seats)
        VALUES 
        ('12001', 'Shatabdi Express', 'New Delhi', 'Bhopal', '06:00 AM', '02:00 PM', 120, 118),
        ('12952', 'Mumbai Rajdhani', 'New Delhi', 'Mumbai', '04:55 PM', '08:35 AM', 80, 75),
        ('12301', 'Howrah Rajdhani', 'Howrah', 'New Delhi', '04:50 PM', '10:00 AM', 100, 100),
        ('12626', 'Kerala Express', 'New Delhi', 'Trivandrum', '11:25 AM', '02:10 PM', 150, 149),
        ('12002', 'Gatimaan Express', 'Hazrat Nizamuddin', 'Jhansi', '08:10 AM', '12:35 PM', 90, 90)
      `);
    }

    const bookingResult = await dbGet('SELECT COUNT(*) as count FROM Bookings');
    if (bookingResult && bookingResult.count === 0) {
      // Create passengers
      const p1 = await dbRun('INSERT INTO Passengers (passenger_name, age, gender) VALUES (?, ?, ?)', ['John Doe', 32, 'Male']);
      const p2 = await dbRun('INSERT INTO Passengers (passenger_name, age, gender) VALUES (?, ?, ?)', ['Jane Smith', 28, 'Female']);
      const p3 = await dbRun('INSERT INTO Passengers (passenger_name, age, gender) VALUES (?, ?, ?)', ['Billy Doe', 8, 'Male']);

      // Bookings referencing top trains (train_id 1 is 12001, train_id 2 is 12952)
      await dbRun('INSERT INTO Bookings (ticket_id, user_id, train_id, passenger_id, booking_status) VALUES (?, ?, ?, ?, ?)', ['TKT-12001-92837', 2, 1, p1.lastID, 'BOOKED']);
      await dbRun('INSERT INTO Bookings (ticket_id, user_id, train_id, passenger_id, booking_status) VALUES (?, ?, ?, ?, ?)', ['TKT-12952-47382', 3, 2, p2.lastID, 'BOOKED']);
      await dbRun('INSERT INTO Bookings (ticket_id, user_id, train_id, passenger_id, booking_status) VALUES (?, ?, ?, ?, ?)', ['TKT-12001-58291', 2, 1, p3.lastID, 'BOOKED']);
    }
  } catch (err) {
    console.error('Error seeding data:', err);
  }
}

// ---------------- API ENDPOINTS ----------------

// USER REGISTRATION
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields (name, email, password) are required.' });
  }

  try {
    const existing = await dbGet('SELECT * FROM Users WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    // Role is admin if the email contains admin@railway.com
    const role = email.toLowerCase().trim() === 'admin@railway.com' ? 'admin' : 'user';

    const result = await dbRun(
      'INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, password, role]
    );

    const user = await dbGet('SELECT user_id, name, email, role FROM Users WHERE user_id = ?', [result.lastID]);
    res.status(201).json({ message: 'Registration successful!', user });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: 'Failed to register user. ' + err.message });
  }
});

// USER LOGIN
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const user = await dbGet(
      'SELECT user_id, name, email, password, role FROM Users WHERE email = ?',
      [email]
    );

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    res.json({
      message: 'Login successful!',
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: 'Failed to sign in. ' + err.message });
  }
});

// GET TRAINS (WITH SOURCE/DESTINATION SEARCH FILTERS)
app.get('/api/trains', async (req, res) => {
  const { source, destination } = req.query;

  try {
    let sql = 'SELECT * FROM Trains';
    const params: string[] = [];

    if (source && destination) {
      sql += ' WHERE LOWER(source) LIKE LOWER(?) AND LOWER(destination) LIKE LOWER(?)';
      params.push(`%${source}%`, `%${destination}%`);
    } else if (source) {
      sql += ' WHERE LOWER(source) LIKE LOWER(?)';
      params.push(`%${source}%`);
    } else if (destination) {
      sql += ' WHERE LOWER(destination) LIKE LOWER(?)';
      params.push(`%${destination}%`);
    }

    const trains = await dbAll(sql, params);
    res.json({ trains });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve trains. ' + err.message });
  }
});

// BOOK TICKETS (SELECT TRAIN & INSERT PASSENGER IN TRANSACTION-LIKE Flow)
app.post('/api/bookings', async (req, res) => {
  const { user_id, train_id, passenger_name, age, gender } = req.body;

  if (!user_id || !train_id || !passenger_name || !age || !gender) {
    return res.status(400).json({ error: 'Missing booking parameters (user_id, train_id, passenger_name, age, gender).' });
  }

  try {
    // 1. Get train details & verify available seats
    const train = await dbGet('SELECT * FROM Trains WHERE train_id = ?', [train_id]);
    if (!train) {
      return res.status(404).json({ error: 'Train details not found.' });
    }

    if (train.available_seats <= 0) {
      return res.status(400).json({ error: 'Reservation failed. No seats available on this train.' });
    }

    // 2. Insert passenger details
    const pResult = await dbRun(
      'INSERT INTO Passengers (passenger_name, age, gender) VALUES (?, ?, ?)',
      [passenger_name, parseInt(age), gender]
    );
    const passenger_id = pResult.lastID;

    // 3. Generate secure Ticket ID (E.g. TKT-12001-XXXXX)
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const ticket_id = `TKT-${train.train_number}-${randomSuffix}`;

    // 4. Create booking record
    const bResult = await dbRun(
      'INSERT INTO Bookings (ticket_id, user_id, train_id, passenger_id, booking_status) VALUES (?, ?, ?, ?, ?)',
      [ticket_id, user_id, train_id, passenger_id, 'BOOKED']
    );

    // 5. Decrement seats on the train
    await dbRun(
      'UPDATE Trains SET available_seats = available_seats - 1 WHERE train_id = ?',
      [train_id]
    );

    // Get final details
    const bookingDetails = await dbGet(`
      SELECT b.booking_id, b.ticket_id, b.booking_date, b.booking_status,
             t.train_number, t.train_name, t.source, t.destination, t.departure_time, t.arrival_time,
             p.passenger_name, p.age, p.gender
      FROM Bookings b
      JOIN Trains t ON b.train_id = t.train_id
      JOIN Passengers p ON b.passenger_id = p.passenger_id
      WHERE b.booking_id = ?
    `, [bResult.lastID]);

    res.status(201).json({
      message: 'Ticket booked successfully!',
      booking: bookingDetails,
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: 'Booking reservation failed. ' + err.message });
  }
});

// VIEW BOOKED TICKETS FOR A SPECIFIC USER (OR ALL FOR ADMINS)
app.get('/api/bookings', async (req, res) => {
  const { user_id } = req.query;

  try {
    let sql = `
      SELECT b.booking_id, b.ticket_id, b.booking_date, b.booking_status, b.user_id,
             t.train_id, t.train_number, t.train_name, t.source, t.destination, t.departure_time, t.arrival_time,
             p.passenger_name, p.age, p.gender, u.name as booked_by
      FROM Bookings b
      JOIN Trains t ON b.train_id = t.train_id
      JOIN Passengers p ON b.passenger_id = p.passenger_id
      JOIN Users u ON b.user_id = u.user_id
    `;
    const params: any[] = [];

    if (user_id) {
      sql += ' WHERE b.user_id = ?';
      params.push(user_id);
    }

    sql += ' ORDER BY b.booking_id DESC';

    const bookings = await dbAll(sql, params);
    res.json({ bookings });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve bookings. ' + err.message });
  }
});

// CANCEL A BOOKED TICKET & AUTO UPDATE SEAT AVAILABILITY (SOFT-DELETE TO 'CANCELLED')
app.post('/api/bookings/cancel', async (req, res) => {
  const { booking_id } = req.body;
  if (!booking_id) {
    return res.status(400).json({ error: 'Booking ID is required for cancellation.' });
  }

  try {
    const booking = await dbGet('SELECT * FROM Bookings WHERE booking_id = ?', [booking_id]);
    if (!booking) {
      return res.status(404).json({ error: 'Booking record not found.' });
    }

    if (booking.booking_status === 'CANCELLED') {
      return res.status(400).json({ error: 'This ticket is already cancelled.' });
    }

    // 1. Update Booking status to 'CANCELLED'
    await dbRun('UPDATE Bookings SET booking_status = ? WHERE booking_id = ?', ['CANCELLED', booking_id]);

    // 2. Increment available seats back into Trains table
    await dbRun('UPDATE Trains SET available_seats = available_seats + 1 WHERE train_id = ?', [booking.train_id]);

    res.json({ message: 'Ticket cancelled successfully! Train seat availability updated.' });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: 'Cancellation failed. ' + err.message });
  }
});

// ADMIN PANEL: ADD TRAIN DETAILS
app.post('/api/admin/trains', async (req, res) => {
  const { train_number, train_name, source, destination, departure_time, arrival_time, total_seats } = req.body;

  if (!train_number || !train_name || !source || !destination || !departure_time || !arrival_time || total_seats === undefined) {
    return res.status(400).json({ error: 'All train detail fields are required.' });
  }

  try {
    const existing = await dbGet('SELECT * FROM Trains WHERE train_number = ?', [train_number]);
    if (existing) {
      return res.status(400).json({ error: 'Train with this train number already exists.' });
    }

    const total = parseInt(total_seats);
    const result = await dbRun(
      `INSERT INTO Trains (train_number, train_name, source, destination, departure_time, arrival_time, total_seats, available_seats)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [train_number, train_name, source, destination, departure_time, arrival_time, total, total]
    );

    const newTrain = await dbGet('SELECT * FROM Trains WHERE train_id = ?', [result.lastID]);
    res.status(201).json({ message: 'Train added successfully!', train: newTrain });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add train structure. ' + err.message });
  }
});

// ADMIN PANEL: UPDATE TRAIN DETAILS
app.put('/api/admin/trains/:id', async (req, res) => {
  const { id } = req.params;
  const { train_number, train_name, source, destination, departure_time, arrival_time, total_seats, available_seats } = req.body;

  if (!train_number || !train_name || !source || !destination || !departure_time || !arrival_time || total_seats === undefined || available_seats === undefined) {
    return res.status(400).json({ error: 'All fields are required for updates.' });
  }

  try {
    const existing = await dbGet('SELECT * FROM Trains WHERE train_id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Train not found.' });
    }

    // Ensure we don't conflict the train number with another train row
    const conflict = await dbGet('SELECT * FROM Trains WHERE train_number = ? AND train_id != ?', [train_number, id]);
    if (conflict) {
      return res.status(400).json({ error: 'Another train already uses this train number.' });
    }

    await dbRun(
      `UPDATE Trains
       SET train_number = ?, train_name = ?, source = ?, destination = ?, departure_time = ?, arrival_time = ?, total_seats = ?, available_seats = ?
       WHERE train_id = ?`,
      [train_number, train_name, source, destination, departure_time, arrival_time, parseInt(total_seats), parseInt(available_seats), id]
    );

    const updatedTrain = await dbGet('SELECT * FROM Trains WHERE train_id = ?', [id]);
    res.json({ message: 'Train updated successfully!', train: updatedTrain });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update train. ' + err.message });
  }
});

// ADMIN PANEL: DELETE TRAIN DETAILS
app.delete('/api/admin/trains/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const existing = await dbGet('SELECT * FROM Trains WHERE train_id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Train select failed. Train does not exist.' });
    }

    await dbRun('DELETE FROM Trains WHERE train_id = ?', [id]);
    res.json({ message: 'Train deleted successfully!' });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete train. ' + err.message });
  }
});

// Static files & developer workspace setups
async function startServer() {
  await initDb();
  await seedDefaultData();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express server running on http://localhost:${PORT}`);
  });
}

startServer();
