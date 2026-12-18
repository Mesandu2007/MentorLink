
import api from "./api";

// Submit payment reference and receipt
export const submitPayment = async (bookingId, paymentReference, paymentProof) => {
    const formData = new FormData();

    // Backend expects a JSON request part named "request"
    const request = {
        paymentReference: paymentReference,
    };

    formData.append(
        "request",
        new Blob([JSON.stringify(request)], {
            type: "application/json",
        })
    );

    // Backend expects a file part named "paymentProof"
    formData.append("paymentProof", paymentProof);

    const response = await api.post(
        `/payments/${bookingId}/submit`,
        formData,
        {
            headers: {
                "Content-Type": undefined,
            },
        }
    );

    return response.data;
};

// Get payment details for a particular booking
export const getStudentPayment = async (bookingId) => {
    const response = await api.get(
        `/payments/${bookingId}/student`
    );

    return response.data;
};

// Get mentor bank details for a particular booking
export const getMentorBankDetails = async (bookingId) => {
    const response = await api.get(
        `/payments/${bookingId}/bank-details`
    );

    return response.data;
};

// Get payment details for a particular booking as a mentor
export const getMentorPayment = async (bookingId) => {
    const response = await api.get(`/payments/${bookingId}/mentor`);
    return response.data;
};

// Verify a submitted payment
export const verifyPayment = async (bookingId) => {
    const response = await api.put(`/payments/${bookingId}/verify`);
    return response.data;
};

// Reject a submitted payment
export const rejectPayment = async (bookingId) => {
    const response = await api.put(`/payments/${bookingId}/reject`);
    return response.data;
};
