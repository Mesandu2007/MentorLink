
package com.example.mentorlink.service;

import com.example.mentorlink.dto.AuthDTO;
import com.example.mentorlink.entity.Student;
import com.example.mentorlink.entity.Mentor;
import com.example.mentorlink.entity.Admin;
import com.example.mentorlink.repository.StudentRepository;
import com.example.mentorlink.repository.AdminRepository;
import com.example.mentorlink.repository.MentorRepository;
import com.example.mentorlink.security.JwtService;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final StudentRepository studentRepository;
    private final MentorRepository mentorRepository;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
            StudentRepository studentRepository,
            MentorRepository mentorRepository,
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {

        this.studentRepository = studentRepository;
        this.mentorRepository = mentorRepository;
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthDTO.AuthResponse register(
            AuthDTO.RegisterRequest request) {

        String email = request.getEmail().trim();

        if (studentRepository.existsByEmail(email)
                || mentorRepository.existsByEmail(email)
                || adminRepository.existsByEmail(email)) {

            throw new IllegalArgumentException(
                    "An account with this email already exists");
        }

        Student student = new Student();

        student.setName(request.getName().trim());
        student.setEmail(email);
        student.setPassword(
                passwordEncoder.encode(request.getPassword()));
        student.setPhone(request.getPhone());
        student.setActive(true);

        Student savedStudent = studentRepository.save(student);

        UserDetails userDetails =
                org.springframework.security.core.userdetails.User
                        .withUsername(savedStudent.getEmail())
                        .password(savedStudent.getPassword())
                        .authorities("ROLE_STUDENT")
                        .build();

        String token = jwtService.generateToken(userDetails);

        return new AuthDTO.AuthResponse(
                token,
                "STUDENT",
                savedStudent.getId(),
                savedStudent.getName(),
                savedStudent.getEmail()
        );
    }

    public AuthDTO.AuthResponse login(
            AuthDTO.LoginRequest request) {

        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                request.getEmail().trim(),
                                request.getPassword()
                        )
                );

        UserDetails userDetails =
                (UserDetails) authentication.getPrincipal();

        String accountType = userDetails.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .filter(authority -> authority.startsWith("ROLE_"))
                .map(authority -> authority.substring(5))
                .findFirst()
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated account has no role"));

        String token = jwtService.generateToken(userDetails);

        switch (accountType) {

            case "STUDENT": {
                Student student = studentRepository
                        .findByEmail(userDetails.getUsername())
                        .orElseThrow();

                return new AuthDTO.AuthResponse(
                        token,
                        accountType,
                        student.getId(),
                        student.getName(),
                        student.getEmail()
                );
            }

            case "MENTOR": {
                Mentor mentor = mentorRepository
                        .findByEmail(userDetails.getUsername())
                        .orElseThrow();

                return new AuthDTO.AuthResponse(
                        token,
                        accountType,
                        mentor.getId(),
                        mentor.getName(),
                        mentor.getEmail()
                );
            }

            case "ADMIN": {
                Admin admin = adminRepository
                        .findByEmail(userDetails.getUsername())
                        .orElseThrow();

                return new AuthDTO.AuthResponse(
                        token,
                        accountType,
                        admin.getId(),
                        admin.getName(),
                        admin.getEmail()
                );
            }

            default:
                throw new IllegalStateException(
                        "Unsupported account type: " + accountType);
        }
    }
}
