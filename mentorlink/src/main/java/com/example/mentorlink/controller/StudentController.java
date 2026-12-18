
package com.example.mentorlink.controller;

import com.example.mentorlink.dto.StudentDTO;
import com.example.mentorlink.service.StudentService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }


    @GetMapping("/me")
    public ResponseEntity<StudentDTO.ProfileResponse> getMyProfile(
            Authentication authentication) {

        StudentDTO.ProfileResponse response =
                studentService.getMyProfile(authentication.getName());

        return ResponseEntity.ok(response);
    }


    @PutMapping("/me")
    public ResponseEntity<StudentDTO.ProfileResponse> updateMyProfile(
            Authentication authentication,
            @Valid @RequestBody StudentDTO.ProfileUpdateRequest request) {

        StudentDTO.ProfileResponse response =
                studentService.updateMyProfile(
                        authentication.getName(), request);

        return ResponseEntity.ok(response);
    }


    @GetMapping("/dashboard")
    public ResponseEntity<StudentDTO.DashboardResponse> getDashboard(
            Authentication authentication) {

        StudentDTO.DashboardResponse response =
                studentService.getStudentDashboard(
                        authentication.getName());

        return ResponseEntity.ok(response);
    }
}
