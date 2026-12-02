export type UserRole = "admin" | "teacher";

export interface AppUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  schoolId: string;
}

export interface UserRecord extends AppUser {
  createdAt: string;
}
