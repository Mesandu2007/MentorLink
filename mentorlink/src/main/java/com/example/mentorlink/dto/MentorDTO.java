
package com.example.mentorlink.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class MentorDTO {

    public static class ProfileResponse {

        private Long id;
        private String name;
        private String email;
        private String phone;
        private String profileImageUrl;
        private String bio;
        private String expertise;
        private String educationQualifications;
        private String workExperience;
        private Long categoryId;
        private String categoryName;
        private Integer experience;
        private BigDecimal sessionFee;
        private Integer sessionDuration;
        private boolean active;

        public ProfileResponse() {
        }

        public ProfileResponse(
                Long id,
                String name,
                String email,
                String phone,
                String profileImageUrl,
                String bio,
                String expertise,
                String educationQualifications,
                String workExperience,
                Long categoryId,
                String categoryName,
                Integer experience,
                BigDecimal sessionFee,
                Integer sessionDuration,
                boolean active) {

            this.id = id;
            this.name = name;
            this.email = email;
            this.phone = phone;
            this.profileImageUrl = profileImageUrl;
            this.bio = bio;
            this.expertise = expertise;
            this.educationQualifications = educationQualifications;
            this.workExperience = workExperience;
            this.categoryId = categoryId;
            this.categoryName = categoryName;
            this.experience = experience;
            this.sessionFee = sessionFee;
            this.sessionDuration = sessionDuration;
            this.active=active;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getProfileImageUrl() {
            return profileImageUrl;
        }

        public void setProfileImageUrl(String profileImageUrl) {
            this.profileImageUrl = profileImageUrl;
        }

        public String getBio() {
            return bio;
        }

        public void setBio(String bio) {
            this.bio = bio;
        }

        public String getExpertise() {
            return expertise;
        }

        public void setExpertise(String expertise) {
            this.expertise = expertise;
        }

        public String getEducationQualifications() {
            return educationQualifications;
        }

        public void setEducationQualifications(String educationQualifications) {
            this.educationQualifications = educationQualifications;
        }

        public String getWorkExperience() {
            return workExperience;
        }

        public void setWorkExperience(String workExperience) {
            this.workExperience = workExperience;
        }

        public Long getCategoryId() {
            return categoryId;
        }

        public void setCategoryId(Long categoryId) {
            this.categoryId = categoryId;
        }

        public String getCategoryName() {
            return categoryName;
        }

        public void setCategoryName(String categoryName) {
            this.categoryName = categoryName;
        }

        public Integer getExperience() {
            return experience;
        }

        public void setExperience(Integer experience) {
            this.experience = experience;
        }

        public BigDecimal getSessionFee() {
            return sessionFee;
        }

        public void setSessionFee(BigDecimal sessionFee) {
            this.sessionFee = sessionFee;
        }

        public Integer getSessionDuration() {
            return sessionDuration;
        }

        public void setSessionDuration(Integer sessionDuration) {
            this.sessionDuration = sessionDuration;
        }


        public boolean isActive() {
            return active;
        }

        public void setActive(boolean active) {
            this.active = active;
        }
    }


    public static class ProfileUpdateRequest {

        @NotBlank(message = "Name is required")
        @Size(max = 100, message = "Name cannot exceed 100 characters")
        private String name;

        @Email(message = "Enter a valid email address")
        @Size(max = 150, message = "Email cannot exceed 150 characters")
        private String email;

        @Size(max = 20, message = "Phone cannot exceed 20 characters")
        private String phone;

        private String bio;

        private String expertise;

        private String educationQualifications;

        private String workExperience;


        private String bankName;

        @Size(max=100,message="Account name cannot exceed 100 characters")

        private String accountName;

        @Size(max = 50, message = "Account number cannot exceed 50 characters")
        private String accountNumber;


        @Positive(message = "Category ID must be positive")
        private Long categoryId;

        @Min(value = 0, message = "Experience cannot be negative")
        private Integer experience;

        @DecimalMin(
                value = "0.01",
                message = "Session fee must be greater than zero")
        private BigDecimal sessionFee;

        @Positive(message = "Session duration must be positive")
        private Integer sessionDuration;

        public ProfileUpdateRequest() {
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getBio() {
            return bio;
        }

        public void setBio(String bio) {
            this.bio = bio;
        }

        public String getExpertise() {
            return expertise;
        }

        public void setExpertise(String expertise) {
            this.expertise = expertise;
        }

        public String getEducationQualifications() {
            return educationQualifications;
        }

        public void setEducationQualifications(String educationQualifications) {
            this.educationQualifications = educationQualifications;
        }

        public String getWorkExperience() {
            return workExperience;
        }

        public void setWorkExperience(String workExperience) {
            this.workExperience = workExperience;
        }

        public Long getCategoryId() {
            return categoryId;
        }

        public void setCategoryId(Long categoryId) {
            this.categoryId = categoryId;
        }

        public Integer getExperience() {
            return experience;
        }

        public void setExperience(Integer experience) {
            this.experience = experience;
        }

        public BigDecimal getSessionFee() {
            return sessionFee;
        }

        public void setSessionFee(BigDecimal sessionFee) {
            this.sessionFee = sessionFee;
        }

        public Integer getSessionDuration() {
            return sessionDuration;
        }

        public void setSessionDuration(Integer sessionDuration) {
            this.sessionDuration = sessionDuration;
        }

        public String getBankName() {
            return bankName;
        }

        public void setBankName(String bankName) {
            this.bankName = bankName;
        }

        public String getAccountName() {
            return accountName;
        }

        public void setAccountName(String accountName) {
            this.accountName = accountName;
        }

        public String getAccountNumber() {
            return accountNumber;
        }

        public void setAccountNumber(String accountNumber) {
            this.accountNumber = accountNumber;
        }



    }


    public static class CreateRequest {

        @NotBlank(message = "Name is required")
        @Size(max = 100, message = "Name cannot exceed 100 characters")
        private String name;

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 150, message = "Email cannot exceed 150 characters")
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 8, message = "Password must contain at least 8 characters")
        private String password;

        @NotBlank(message = "Phone is required")
        @Size(max = 20, message = "Phone cannot exceed 20 characters")
        private String phone;

        private String bio;

        @NotBlank(message = "Expertise is required")
        private String expertise;

        private String educationQualifications;

        private String workExperience;

        @NotNull(message = "Category ID is required")
        @Positive(message = "Category ID must be positive")
        private Long categoryId;

        @NotNull(message = "Experience is required")
        @Min(value = 0, message = "Experience cannot be negative")
        private Integer experience;

        @NotNull(message = "Session fee is required")
        @DecimalMin(
                value = "0.01",
                message = "Session fee must be greater than zero")
        private BigDecimal sessionFee;

        @NotNull(message = "Session duration is required")
        @Positive(message = "Session duration must be positive")
        private Integer sessionDuration;

        public CreateRequest() {
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getBio() {
            return bio;
        }

        public void setBio(String bio) {
            this.bio = bio;
        }

        public String getExpertise() {
            return expertise;
        }

        public void setExpertise(String expertise) {
            this.expertise = expertise;
        }

        public String getEducationQualifications() {
            return educationQualifications;
        }

        public void setEducationQualifications(String educationQualifications) {
            this.educationQualifications = educationQualifications;
        }

        public String getWorkExperience() {
            return workExperience;
        }

        public void setWorkExperience(String workExperience) {
            this.workExperience = workExperience;
        }

        public Long getCategoryId() {
            return categoryId;
        }

        public void setCategoryId(Long categoryId) {
            this.categoryId = categoryId;
        }

        public Integer getExperience() {
            return experience;
        }

        public void setExperience(Integer experience) {
            this.experience = experience;
        }

        public BigDecimal getSessionFee() {
            return sessionFee;
        }

        public void setSessionFee(BigDecimal sessionFee) {
            this.sessionFee = sessionFee;
        }

        public Integer getSessionDuration() {
            return sessionDuration;
        }

        public void setSessionDuration(Integer sessionDuration) {
            this.sessionDuration = sessionDuration;
        }
    }

    public static class DashboardResponse {

        private String mentorName;
        private long totalBookings;
        private long pendingBookings;
        private long upcomingSessions;
        private BigDecimal totalEarnings;

        public DashboardResponse() {
        }

        public String getMentorName() {
            return mentorName;
        }

        public void setMentorName(String mentorName) {
            this.mentorName = mentorName;
        }

        public long getTotalBookings() {
            return totalBookings;
        }

        public void setTotalBookings(long totalBookings) {
            this.totalBookings = totalBookings;
        }

        public long getPendingBookings() {
            return pendingBookings;
        }

        public void setPendingBookings(long pendingBookings) {
            this.pendingBookings = pendingBookings;
        }

        public long getUpcomingSessions() {
            return upcomingSessions;
        }

        public void setUpcomingSessions(long upcomingSessions) {
            this.upcomingSessions = upcomingSessions;
        }

        public BigDecimal getTotalEarnings() {
            return totalEarnings;
        }

        public void setTotalEarnings(BigDecimal totalEarnings) {
            this.totalEarnings = totalEarnings;
        }
    }
}
