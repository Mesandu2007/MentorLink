
import api from "./api";


export const getMentorById = async (id) => {
    const response = await api.get(`/mentors/${id}`);
    return response.data;
};


export const getMentors=async (params= {})=>{

    const response=await api.get("/mentors", {

        params,



    });

    return response.data;

};

export const getMentorDashboard = async () => {

    const response = await api.get("/mentors/dashboard");

    return response.data;
};



export const getMyMentorProfile = async () => {
    const response = await api.get("/mentors/me");
    return response.data;
};


export const updateMyMentorProfile = async (profileData) => {
    const response = await api.put("/mentors/me", profileData);
    return response.data;
};


export const updateMentorProfileImage = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.put(
        "/mentors/me/profile-image",
        formData,
        {
            headers: {
                "Content-Type": undefined,
            },
        }
    );

    return response.data;
};
