
package com.example.mentorlink.repository;

import com.example.mentorlink.entity.Booking;
import com.example.mentorlink.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByStudentIdOrderByCreatedAtDesc(
            Long studentId);

    List<Booking> findByMentorIdOrderByCreatedAtDesc(
            Long mentorId);


    boolean existsByAvailabilityIdAndStatusIn(
            Long availabilityId,
            List<BookingStatus> statuses
    );


    long countByStatus(BookingStatus status);


    long countByMentorId(Long mentorId);
}

