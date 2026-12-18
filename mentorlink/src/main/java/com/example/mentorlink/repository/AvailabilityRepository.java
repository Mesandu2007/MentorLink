
package com.example.mentorlink.repository;

import com.example.mentorlink.entity.Availability;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface AvailabilityRepository
        extends JpaRepository<Availability, Long> {

    List<Availability> findByMentorId(Long mentorId);

    List<Availability> findByMentorIdAndDateAndAvailableTrue(
            Long mentorId, LocalDate date);

    List<Availability> findByMentorIdAndAvailableTrue(Long mentorId);
}
