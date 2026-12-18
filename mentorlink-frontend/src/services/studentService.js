import api from "./api";


export const getStudentDashboard = async () => {
    const response = await api.get("/students/dashboard");
    return response.data;
};


export const getMyProfile = async () => {
    const response = await api.get("/students/me");
    return response.data;
};


export const updateMyProfile = async (studentData) => {
    const response = await api.put("/students/me", studentData);
    return response.data;
};