
package com.example.mentorlink.repository;

import com.example.mentorlink.entity.Payment;
import com.example.mentorlink.enums.PaymentStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByBookingId(Long bookingId);


    @Query("""
            SELECT COALESCE(SUM(p.amount), 0)
            FROM Payment p
            WHERE p.booking.student.id = :studentId
            AND p.status = :status
            """)
    BigDecimal calculateStudentPayments(
            @Param("studentId") Long studentId,
            @Param("status") PaymentStatus status
    );


    @Query("""
            SELECT COALESCE(SUM(p.amount), 0)
            FROM Payment p
            WHERE p.booking.mentor.id = :mentorId
            AND p.status = :status
            """)
    BigDecimal calculateMentorEarnings(
            @Param("mentorId") Long mentorId,
            @Param("status") PaymentStatus status
    );
}
