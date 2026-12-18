
package com.example.mentorlink.controller;

import com.example.mentorlink.dto.PaymentDTO;
import com.example.mentorlink.service.PaymentService;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }


    @PostMapping(
            value = "/{bookingId}/submit",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<PaymentDTO.Response> submitPayment(
            Authentication authentication,
            @PathVariable Long bookingId,
            @RequestPart("request") PaymentDTO.SubmitRequest request,
            @RequestPart("paymentProof") MultipartFile paymentProofFile) {

        Long studentId = paymentService.getStudentIdByEmail(
                authentication.getName());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(paymentService.submitPayment(
                        studentId,
                        bookingId,
                        request,
                        paymentProofFile
                ));
    }



    @GetMapping("/{bookingId}/student")
    public ResponseEntity<PaymentDTO.Response> getStudentPayment(
            Authentication authentication,
            @PathVariable Long bookingId) {

        Long studentId = paymentService.getStudentIdByEmail(
                authentication.getName());

        return ResponseEntity.ok(
                paymentService.getStudentPayment(
                        studentId,
                        bookingId
                ));
    }



    @GetMapping("/{bookingId}/mentor")
    public ResponseEntity<PaymentDTO.Response> getMentorPayment(
            Authentication authentication,
            @PathVariable Long bookingId) {

        Long mentorId = paymentService.getMentorIdByEmail(
                authentication.getName());

        return ResponseEntity.ok(
                paymentService.getMentorPayment(
                        mentorId,
                        bookingId
                ));
    }



    @PutMapping("/{bookingId}/verify")
    public ResponseEntity<PaymentDTO.Response> verifyPayment(
            Authentication authentication,
            @PathVariable Long bookingId) {

        Long mentorId = paymentService.getMentorIdByEmail(
                authentication.getName());

        return ResponseEntity.ok(
                paymentService.verifyPayment(
                        mentorId,
                        bookingId
                ));
    }



    @PutMapping("/{bookingId}/reject")
    public ResponseEntity<PaymentDTO.Response> rejectPayment(
            Authentication authentication,
            @PathVariable Long bookingId) {

        Long mentorId = paymentService.getMentorIdByEmail(
                authentication.getName());

        return ResponseEntity.ok(
                paymentService.rejectPayment(
                        mentorId,
                        bookingId
                ));
    }



    @GetMapping("/{bookingId}/bank-details")
    public ResponseEntity<PaymentDTO.BankDetailsResponse> getMentorBankDetails(
            Authentication authentication,
            @PathVariable Long bookingId) {

        Long studentId = paymentService.getStudentIdByEmail(
                authentication.getName());

        return ResponseEntity.ok(
                paymentService.getMentorBankDetails(
                        studentId,
                        bookingId
                ));
    }
}
