import api from "./api";


export const getMentorBookings = async () => {
    const response = await api.get("/bookings/mentor/my");
    return response.data;
};


export const acceptBooking = async (bookingId) => {
    const response = await api.put(`/bookings/${bookingId}/accept`);
    return response.data;
};


export const rejectBooking = async (bookingId) => {
    const response = await api.put(`/bookings/${bookingId}/reject`);
    return response.data;
};


export const cancelBookingByMentor = async (bookingId) => {
    const response = await api.put(`/bookings/${bookingId}/mentor-cancel`);
    return response.data;
};


export const updateMeetingLink = async (bookingId, meetingLink) => {
    const response = await api.put(
        `/bookings/${bookingId}/meeting-link`,
        { meetingLink }
    );
    return response.data;
};

export const getMyBookings = async () => {
    const response = await api.get("/bookings/student/my");
    return response.data;
};

export const createBooking = async (availabilityId) => {
    const response = await api.post("/bookings", {
        availabilityId,
    });

    return response.data;
};

export const cancelBooking = async (bookingId) => {
    const response = await api.put(`/bookings/${bookingId}/cancel`);
    return response.data;
};


