
package com.example.mentorlink.repository;

import com.example.mentorlink.entity.Mentor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface MentorRepository extends JpaRepository<Mentor, Long> {


    Optional<Mentor> findByEmail(String email);


    boolean existsByEmail(String email);


    Page<Mentor> findByActiveTrue(Pageable pageable);


    long countByActiveTrue();

    long countByActiveFalse();


    Page<Mentor>
    findByActiveTrueAndNameContainingIgnoreCaseOrActiveTrueAndExpertiseContainingIgnoreCaseOrActiveTrueAndBioContainingIgnoreCase(
            String nameKeyword,
            String expertiseKeyword,
            String bioKeyword,
            Pageable pageable
    );


    Page<Mentor> findByActiveTrueAndExperienceGreaterThanEqualOrderByExperienceDesc(
            Integer minYears,
            Pageable pageable
    );


    Page<Mentor> findByActiveTrueAndSessionFeeBetweenOrderBySessionFeeAsc(
            BigDecimal minFee,
            BigDecimal maxFee,
            Pageable pageable
    );
}
