export interface Iuser {
  name: string;
  email: string;
  password: string;
  role: string;
}

export interface IlogUser {
  email: string;
  password: string;
}

export interface IPayload {
  id: number;
  role: "attendee" | "organizer";
}
