
package com.example.mentorlink.security;

import com.example.mentorlink.entity.Admin;
import com.example.mentorlink.entity.Mentor;
import com.example.mentorlink.entity.Student;
import com.example.mentorlink.repository.AdminRepository;
import com.example.mentorlink.repository.MentorRepository;
import com.example.mentorlink.repository.StudentRepository;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final StudentRepository studentRepository;
    private final MentorRepository mentorRepository;
    private final AdminRepository adminRepository;

    public CustomUserDetailsService(
            StudentRepository studentRepository,
            MentorRepository mentorRepository,
            AdminRepository adminRepository) {

        this.studentRepository = studentRepository;
        this.mentorRepository = mentorRepository;
        this.adminRepository = adminRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        // Check Student accounts first
        Student student = studentRepository.findByEmail(email).orElse(null);

        if (student != null) {
            return buildUserDetails(
                    student.getEmail(),
                    student.getPassword(),
                    student.isActive(),
                    "STUDENT"
            );
        }


        Mentor mentor = mentorRepository.findByEmail(email).orElse(null);

        if (mentor != null) {
            return buildUserDetails(
                    mentor.getEmail(),
                    mentor.getPassword(),
                    mentor.isActive(),
                    "MENTOR"
            );
        }


        Admin admin = adminRepository.findByEmail(email).orElse(null);

        if (admin != null) {
            return buildUserDetails(
                    admin.getEmail(),
                    admin.getPassword(),
                    admin.isActive(),
                    "ADMIN"
            );
        }

        throw new UsernameNotFoundException(
                "No account found with email: " + email
        );
    }

    private UserDetails buildUserDetails(
            String email,
            String password,
            boolean active,
            String accountType) {

        return User.builder()
                .username(email)
                .password(password)
                .authorities(List.of(
                        new SimpleGrantedAuthority("ROLE_" + accountType)
                ))
                .disabled(!active)
                .build();
    }
}
