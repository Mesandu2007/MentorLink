package com.example.mentorlink.dto;

import com.example.mentorlink.enums.PaymentStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PaymentDTO {

    public static class SubmitRequest{


        @NotBlank(message="Payment reference is required")
        @Size(max=100, message="Payment reference cannot exceed 100 characters")
        private String paymentReference;

        public SubmitRequest(){

        }

        public String getPaymentReference(){
            return paymentReference;
        }
        public void setPaymentReference(String paymentReference){
            this.paymentReference=paymentReference;
        }
    }

    public static class Response{

        private Long id;
        private Long bookingId;

        private String studentName;
        private String mentorName;

        private BigDecimal amount;
        private String paymentReference;
        private String paymentProofUrl;

        private PaymentStatus status;
        private LocalDateTime submittedAt;



        public Response(){


        }

        public Long getId(){

            return id;
        }

        public void setId(Long id){
            this.id=id;
        }

        public Long getBookingId(){
            return bookingId;
        }

        public void setBookingId(Long bookingId){
            this.bookingId=bookingId;
        }


        public String getStudentName() {
            return studentName;
        }

        public void setStudentName(String studentName) {
            this.studentName = studentName;
        }

        public String getMentorName() {
            return mentorName;
        }

        public void setMentorName(String mentorName) {
            this.mentorName = mentorName;
        }

        public BigDecimal getAmount() {
            return amount;
        }

        public void setAmount(BigDecimal amount) {
            this.amount = amount;
        }

        public String getPaymentReference() {
            return paymentReference;
        }

        public void setPaymentReference(String paymentReference) {
            this.paymentReference = paymentReference;
        }

        public String getPaymentProofUrl() {
            return paymentProofUrl;
        }

        public void setPaymentProofUrl(String paymentProofUrl) {
            this.paymentProofUrl = paymentProofUrl;
        }

        public PaymentStatus getStatus() {
            return status;
        }

        public void setStatus(PaymentStatus status) {
            this.status = status;
        }

        public LocalDateTime getSubmittedAt() {
            return submittedAt;
        }

        public void setSubmittedAt(LocalDateTime submittedAt) {
            this.submittedAt = submittedAt;
        }
    }


    public static class StatusUpdateRequest {

        @NotNull(message = "Payment status is required")
        private PaymentStatus status;

        public StatusUpdateRequest() {
        }

        public PaymentStatus getStatus() {
            return status;
        }

        public void setStatus(PaymentStatus status) {
            this.status = status;
        }
    }


    public static class BankDetailsResponse{

        private String bankName;
        private String accountName;
        private String accountNumber;


        public BankDetailsResponse(){

        }

        public String getBankName(){
            return bankName;
        }
        public void setBankName(String bankName){
            this.bankName=bankName;
        }
        public String getAccountName() {
            return accountName;
        }

        public void setAccountName(String accountName) {
            this.accountName = accountName;
        }

        public String getAccountNumber() {
            return accountNumber;
        }

        public void setAccountNumber(String accountNumber) {
            this.accountNumber = accountNumber;
        }

    }

}
