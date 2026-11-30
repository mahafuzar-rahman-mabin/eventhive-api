import { Pool } from "pg";
import env from "./env";

export const pool = new Pool({
  connectionString: env.database_url,
});

export const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(55) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(25) NOT NULL DEFAULT 'attendee',
        
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
      );
        `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50) NOT NULL,
  date TIMESTAMP NOT NULL,
  location VARCHAR(100) NOT NULL,
  total_seats INT NOT NULL,
  available_seats INT NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  organizer_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
      `);

    await pool.query(`
      
CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,

    event_id INTEGER NOT NULL
        REFERENCES events(id)
        ON DELETE CASCADE,

    attendee_id INTEGER NOT NULL
        REFERENCES users(id),

    tickets_booked INTEGER NOT NULL
        CHECK (tickets_booked > 0),

    total_price NUMERIC(10, 2) NOT NULL,

    status VARCHAR(25) NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('confirmed', 'cancelled')),

    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

        
        `);
    console.log("Databse connacteing!!");
  } catch (error) {
    console.error(error);
  }
};
