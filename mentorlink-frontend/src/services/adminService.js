
import api from "./api";



export const getAdminDashboard = async () => {
    const response = await api.get("/admin/dashboard");
    return response.data;
};




export const getAllMentors = async () => {
    const response = await api.get("/admin/mentors");
    return response.data;
};

// Get mentor by ID
export const getAdminMentorById = async (id) => {
    const response = await api.get(`/admin/mentors/${id}`);
    return response.data;
};

// Create a new mentor
export const createMentor = async (mentorData) => {
    const response = await api.post("/admin/mentors", mentorData);
    return response.data;
};

// Update mentor details
export const updateMentor = async (id, mentorData) => {
    const response = await api.put(`/admin/mentors/${id}`, mentorData);
    return response.data;
};


export const restrictMentor = async (id) => {
    const response = await api.put(`/admin/mentors/${id}/restrict`);
    return response.data;
};


export const reactivateMentor = async (id) => {
    const response = await api.put(`/admin/mentors/${id}/reactivate`);
    return response.data;
};


export const getMentorBookings = async (id) => {
    const response = await api.get(`/admin/mentors/${id}/bookings`);
    return response.data;
};

// ==================== STUDENT MANAGEMENT ====================


export const getAllStudents = async () => {
    const response = await api.get("/admin/students");
    return response.data;
};


export const getAdminStudentById = async (id) => {
    const response = await api.get(`/admin/students/${id}`);
    return response.data;
};


