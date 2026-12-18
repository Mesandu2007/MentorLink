
package com.example.mentorlink.controller;

import com.example.mentorlink.dto.MentorDTO;
import com.example.mentorlink.dto.StudentDTO;
import com.example.mentorlink.entity.Booking;
import com.example.mentorlink.service.AdminService;

import com.example.mentorlink.dto.AdminDTO;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }



    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardStatistics() {

        return ResponseEntity.ok(
                adminService.getDashboardStatistics());
    }




    @PostMapping("/mentors")
    public ResponseEntity<MentorDTO.ProfileResponse> createMentor(
            @Valid @RequestBody AdminDTO.MentorCreateRequest request) {

        return ResponseEntity.status(201).body(
                adminService.createMentor(request));
    }


    @GetMapping("/mentors")
    public ResponseEntity<List<MentorDTO.ProfileResponse>> getAllMentors() {

        return ResponseEntity.ok(
                adminService.getAllMentors());
    }


    @GetMapping("/mentors/{id}")
    public ResponseEntity<MentorDTO.ProfileResponse> getMentorById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminService.getMentorById(id));
    }


    @PutMapping("/mentors/{id}")
    public ResponseEntity<MentorDTO.ProfileResponse> updateMentor(
            @PathVariable Long id,
            @Valid @RequestBody MentorDTO.ProfileUpdateRequest request) {

        return ResponseEntity.ok(
                adminService.updateMentor(id, request));
    }

    @PutMapping("/mentors/{id}/restrict")
    public ResponseEntity<MentorDTO.ProfileResponse> restrictMentor(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminService.restrictMentor(id));
    }


    @PutMapping("/mentors/{id}/reactivate")
    public ResponseEntity<MentorDTO.ProfileResponse> reactivateMentor(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminService.reactivateMentor(id));
    }


    @GetMapping("/mentors/{id}/bookings")
    public ResponseEntity<List<Booking>> getMentorBookings(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminService.getMentorBookings(id));
    }




    @GetMapping("/students")
    public ResponseEntity<List<StudentDTO.ProfileResponse>> getAllStudents() {

        return ResponseEntity.ok(
                adminService.getAllStudents());
    }


    @GetMapping("/students/{id}")
    public ResponseEntity<StudentDTO.ProfileResponse> getStudentById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminService.getStudentById(id));
    }


    @PutMapping("/students/{id}")
    public ResponseEntity<StudentDTO.ProfileResponse> updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentDTO.ProfileUpdateRequest request) {

        return ResponseEntity.ok(
                adminService.updateStudent(id, request));
    }
}
