export interface IEvent {
	title: string;
	description?: string;
	category?: string;
	date: Date;
	location: string;
	total_seats: number;
	available_seats: number;
	price: number;
}

export type UpdateEventPayload = Partial<IEvent>;
