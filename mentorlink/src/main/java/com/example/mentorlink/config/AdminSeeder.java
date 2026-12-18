
package com.example.mentorlink.config;

import com.example.mentorlink.entity.Admin;
import com.example.mentorlink.repository.AdminRepository;
import com.example.mentorlink.repository.MentorRepository;
import com.example.mentorlink.repository.StudentRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;


import java.util.Locale;

@Configuration
public class AdminSeeder {

    @Bean
    public CommandLineRunner seedAdmin(
            AdminRepository adminRepository,
            StudentRepository studentRepository,
            MentorRepository mentorRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.name}") String name,
            @Value("${app.admin.email}") String email,
            @Value("${app.admin.password}") String password) {

        return args -> {

            String normalizedEmail =
                    email.trim().toLowerCase(Locale.ROOT);

            if (adminRepository.existsByEmail(normalizedEmail)) {
                System.out.println("Initial admin already exists.");
                return;
            }

            if (studentRepository.existsByEmail(normalizedEmail)
                    || mentorRepository.existsByEmail(normalizedEmail)) {
                throw new IllegalStateException(
                        "The configured admin email already belongs "
                                + "to a student or mentor.");
            }

            Admin admin = new Admin();
            admin.setName(name.trim());
            admin.setEmail(normalizedEmail);
            admin.setPassword(passwordEncoder.encode(password));
            admin.setActive(true);

            adminRepository.save(admin);

            System.out.println("Initial admin created successfully.");
        };
    }
}
