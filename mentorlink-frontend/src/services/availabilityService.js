
import api from "./api";


export const getAvailableSlotsByMentor = async (mentorId) => {
    const response = await api.get(`/availability/mentor/${mentorId}`);
    return response.data;
};


export const getMyAvailability = async () => {
    const response = await api.get("/availability/my");
    return response.data;
};


export const createAvailability = async (availabilityData) => {
    const response = await api.post("/availability", availabilityData);
    return response.data;
};


export const updateAvailability = async (availabilityId, availabilityData) => {
    const response = await api.put(
        `/availability/${availabilityId}`,
        availabilityData
    );
    return response.data;
};


export const deleteAvailability = async (availabilityId) => {
    const response = await api.delete(`/availability/${availabilityId}`);
    return response.data;
};
