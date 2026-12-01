export interface HUser {
    id: number;
    name: string;
    email: string;
    role: "admin" | "organizer" | "attendee";
}