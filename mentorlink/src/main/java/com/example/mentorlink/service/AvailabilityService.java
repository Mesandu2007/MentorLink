
package com.example.mentorlink.service;

import com.example.mentorlink.dto.AvailabilityDTO;
import com.example.mentorlink.entity.Availability;
import com.example.mentorlink.entity.Mentor;
import com.example.mentorlink.enums.BookingStatus;
import com.example.mentorlink.repository.AvailabilityRepository;
import com.example.mentorlink.repository.BookingRepository;
import com.example.mentorlink.repository.MentorRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
@Transactional
public class AvailabilityService {

    private final AvailabilityRepository availabilityRepository;
    private final BookingRepository bookingRepository;
    private final MentorRepository mentorRepository;

    public AvailabilityService(
            AvailabilityRepository availabilityRepository,
            BookingRepository bookingRepository,
            MentorRepository mentorRepository
    ) {
        this.availabilityRepository = availabilityRepository;
        this.bookingRepository = bookingRepository;
        this.mentorRepository = mentorRepository;
    }


    public AvailabilityDTO.Response createAvailability(
            Long mentorId,
            AvailabilityDTO.CreateRequest request
    ) {

        Mentor mentor = findActiveMentor(mentorId);

        validateDateAndTime(
                request.getDate(),
                request.getStartTime(),
                request.getEndTime()
        );

        validateNoOverlap(
                mentorId,
                request.getDate(),
                request.getStartTime(),
                request.getEndTime(),
                null
        );

        Availability availability = new Availability();

        availability.setMentor(mentor);
        availability.setDate(request.getDate());
        availability.setStartTime(request.getStartTime());
        availability.setEndTime(request.getEndTime());
        availability.setAvailable(true);

        return convertToResponse(
                availabilityRepository.save(availability)
        );
    }


    @Transactional(readOnly = true)
    public List<AvailabilityDTO.Response> getMyAvailability(
            Long mentorId
    ) {

        findActiveMentor(mentorId);

        return availabilityRepository.findByMentorId(mentorId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AvailabilityDTO.Response> getAvailableSlotsByMentor(
            Long mentorId
    ) {

        findActiveMentor(mentorId);

        return availabilityRepository
                .findByMentorIdAndAvailableTrue(mentorId)
                .stream()
                .filter(slot ->
                        slot.getDate().isAfter(LocalDate.now())
                                || (slot.getDate().equals(LocalDate.now())
                                && slot.getStartTime().isAfter(LocalTime.now()))
                )
                .map(this::convertToResponse)
                .toList();
    }



    public AvailabilityDTO.Response updateAvailability(
            Long mentorId,
            Long availabilityId,
            AvailabilityDTO.UpdateRequest request
    ) {

        Availability availability =
                findAvailabilityForMentor(mentorId, availabilityId);

        validateDateAndTime(
                request.getDate(),
                request.getStartTime(),
                request.getEndTime()
        );

        boolean hasActiveBooking = hasActiveBooking(availabilityId);

        boolean timeChanged =
                !availability.getDate().equals(request.getDate())
                        || !availability.getStartTime().equals(request.getStartTime())
                        || !availability.getEndTime().equals(request.getEndTime());

        boolean availabilityChanged =
                availability.isAvailable() != request.getAvailable();


        if (hasActiveBooking && (timeChanged || availabilityChanged)) {
            throw new IllegalStateException(
                    "Cannot modify an availability slot linked to an active booking."
            );
        }

        validateNoOverlap(
                mentorId,
                request.getDate(),
                request.getStartTime(),
                request.getEndTime(),
                availabilityId
        );

        availability.setDate(request.getDate());
        availability.setStartTime(request.getStartTime());
        availability.setEndTime(request.getEndTime());
        availability.setAvailable(request.getAvailable());

        return convertToResponse(
                availabilityRepository.save(availability)
        );
    }


    public void deleteAvailability(
            Long mentorId,
            Long availabilityId
    ) {

        Availability availability =
                findAvailabilityForMentor(mentorId, availabilityId);

        if (hasActiveBooking(availabilityId)) {
            throw new IllegalStateException(
                    "Cannot delete an availability slot linked to an active booking."
            );
        }

        availabilityRepository.delete(availability);
    }


    private boolean hasActiveBooking(Long availabilityId) {

        return bookingRepository.existsByAvailabilityIdAndStatusIn(
                availabilityId,
                List.of(
                        BookingStatus.PENDING,
                        BookingStatus.PAYMENT_PENDING,
                        BookingStatus.PAYMENT_SUBMITTED,
                        BookingStatus.ACCEPTED
                )
        );
    }


    private Mentor findActiveMentor(Long mentorId) {

        Mentor mentor = mentorRepository.findById(mentorId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Mentor not found."
                ));

        if (!mentor.isActive()) {
            throw new IllegalStateException(
                    "This mentor account is inactive."
            );
        }

        return mentor;
    }


    private Availability findAvailabilityForMentor(
            Long mentorId,
            Long availabilityId
    ) {

        findActiveMentor(mentorId);

        Availability availability =
                availabilityRepository.findById(availabilityId)
                        .orElseThrow(() -> new IllegalArgumentException(
                                "Availability slot not found."
                        ));

        if (!availability.getMentor().getId().equals(mentorId)) {
            throw new IllegalArgumentException(
                    "You can only manage your own availability slots."
            );
        }

        return availability;
    }


    private void validateDateAndTime(
            LocalDate date,
            LocalTime startTime,
            LocalTime endTime
    ) {

        if (date == null || date.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "The availability date cannot be in the past."
            );
        }

        if (startTime == null || endTime == null
                || !endTime.isAfter(startTime)) {
            throw new IllegalArgumentException(
                    "The end time must be after the start time."
            );
        }

        if (date.equals(LocalDate.now())
                && !startTime.isAfter(LocalTime.now())) {
            throw new IllegalArgumentException(
                    "The start time must be in the future."
            );
        }
    }

    // 9. Get mentor ID using email
    public Long getMentorIdByEmail(String email) {

        Mentor mentor = mentorRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Mentor not found."
                ));

        return mentor.getId();
    }


    private void validateNoOverlap(
            Long mentorId,
            LocalDate date,
            LocalTime startTime,
            LocalTime endTime,
            Long excludedAvailabilityId
    ) {

        List<Availability> existingSlots =
                availabilityRepository.findByMentorId(mentorId);

        for (Availability existing : existingSlots) {

            if (!existing.getDate().equals(date)) {
                continue;
            }

            if (excludedAvailabilityId != null
                    && existing.getId().equals(excludedAvailabilityId)) {
                continue;
            }

            boolean overlaps =
                    startTime.isBefore(existing.getEndTime())
                            && endTime.isAfter(existing.getStartTime());

            if (overlaps) {
                throw new IllegalArgumentException(
                        "This time overlaps with another availability slot."
                );
            }
        }
    }


    private AvailabilityDTO.Response convertToResponse(
            Availability availability
    ) {

        return new AvailabilityDTO.Response(
                availability.getId(),
                availability.getMentor().getId(),
                availability.getDate(),
                availability.getStartTime(),
                availability.getEndTime(),
                availability.isAvailable()
        );
    }
}
