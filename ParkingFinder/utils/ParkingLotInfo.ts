export default interface ParkingLotInfo {
    name: string;
    id: string;
    city: string;
    state: string;
    country: string;
    address: string;
    zipcode: string;
    latitude: number;
    longitude: number;
    capacity: number;
    vehicles: number;
    vacancies: number;
    levels?: number;
    level_capacity?: number[];
    level_vehicles?: number[];
    level_vacancies?: number[];
}