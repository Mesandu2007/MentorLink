
import api from "./api";


export const registerStudent = async (studentData) => {
    const response = await api.post("/auth/register", studentData);
    return response.data;
};


export const login = async (loginData) => {
    const response = await api.post("/auth/login", loginData);
    return response.data;
};


export const saveAuthData = (authData) => {
    localStorage.setItem("token", authData.token);
    localStorage.setItem("accountType", authData.accountType);
    localStorage.setItem("accountId", authData.accountId);
    localStorage.setItem("name", authData.name);
    localStorage.setItem("email", authData.email);
};


export const getAuthData = () => {
    return {
        token: localStorage.getItem("token"),
        accountType: localStorage.getItem("accountType"),
        accountId: localStorage.getItem("accountId"),
        name: localStorage.getItem("name"),
        email: localStorage.getItem("email"),
    };
};


export const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("accountType");
    localStorage.removeItem("accountId");
    localStorage.removeItem("name");
    localStorage.removeItem("email");
};
