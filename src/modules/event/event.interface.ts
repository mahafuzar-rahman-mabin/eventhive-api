export interface Ievent {
  title: string;
  description: string;
  category: string;
  date: Date | string;
  location: string;
  total_seats: number;
  price: string;
}

export interface UpdateEventInput {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}
