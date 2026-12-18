
package com.example.mentorlink.controller;

import com.example.mentorlink.dto.AvailabilityDTO;
import com.example.mentorlink.service.AvailabilityService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/availability")
public class AvailabilityController {

    private final AvailabilityService availabilityService;

    public AvailabilityController(AvailabilityService availabilityService) {
        this.availabilityService = availabilityService;
    }

    @PostMapping
    public ResponseEntity<AvailabilityDTO.Response> createAvailability(
            Authentication authentication,
            @RequestBody AvailabilityDTO.CreateRequest request) {

        Long mentorId = availabilityService.getMentorIdByEmail(
                authentication.getName()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(availabilityService.createAvailability(mentorId, request));
    }

    @GetMapping("/my")
    public ResponseEntity<List<AvailabilityDTO.Response>> getMyAvailability(
            Authentication authentication) {

        Long mentorId = availabilityService.getMentorIdByEmail(
                authentication.getName()
        );

        return ResponseEntity.ok(
                availabilityService.getMyAvailability(mentorId)
        );
    }

    @GetMapping("/mentor/{mentorId}")
    public ResponseEntity<List<AvailabilityDTO.Response>>
    getAvailableSlotsByMentor(
            @PathVariable Long mentorId
    ) {
        System.out.println("AVAILABILITY CONTROLLER REACHED");

        return ResponseEntity.ok(
                availabilityService.getAvailableSlotsByMentor(mentorId)
        );
    }


    @PutMapping("/{availabilityId}")
    public ResponseEntity<AvailabilityDTO.Response> updateAvailability(
            Authentication authentication,
            @PathVariable Long availabilityId,
            @RequestBody AvailabilityDTO.UpdateRequest request) {

        Long mentorId = availabilityService.getMentorIdByEmail(
                authentication.getName()
        );

        return ResponseEntity.ok(
                availabilityService.updateAvailability(
                        mentorId,
                        availabilityId,
                        request
                )
        );
    }

    @DeleteMapping("/{availabilityId}")
    public ResponseEntity<Void> deleteAvailability(
            Authentication authentication,
            @PathVariable Long availabilityId) {

        Long mentorId = availabilityService.getMentorIdByEmail(
                authentication.getName()
        );

        availabilityService.deleteAvailability(mentorId, availabilityId);

        return ResponseEntity.noContent().build();
    }
}
