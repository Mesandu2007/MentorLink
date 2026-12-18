
package com.example.mentorlink.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.AssertTrue;

import java.time.LocalDate;
import java.time.LocalTime;

public class AvailabilityDTO {


    public static class CreateRequest {

        @NotNull(message = "Date is required")
        @FutureOrPresent(message = "Date cannot be in the past")
        private LocalDate date;

        @NotNull(message = "Start time is required")
        private LocalTime startTime;

        @NotNull(message = "End time is required")
        private LocalTime endTime;

        public CreateRequest() {
        }

        public LocalDate getDate() {
            return date;
        }

        public void setDate(LocalDate date) {
            this.date = date;
        }

        public LocalTime getStartTime() {
            return startTime;
        }

        public void setStartTime(LocalTime startTime) {
            this.startTime = startTime;
        }

        public LocalTime getEndTime() {
            return endTime;
        }

        public void setEndTime(LocalTime endTime) {
            this.endTime = endTime;
        }

        @AssertTrue(message = "End time must be after start time")
        public boolean isEndTimeAfterStartTime() {
            if (startTime == null || endTime == null) {
                return true;
            }

            return endTime.isAfter(startTime);
        }
    }

    // Request for updating an existing availability slot.
    public static class UpdateRequest {

        @NotNull(message = "Date is required")
        @FutureOrPresent(message = "Date cannot be in the past")
        private LocalDate date;

        @NotNull(message = "Start time is required")
        private LocalTime startTime;

        @NotNull(message = "End time is required")
        private LocalTime endTime;

        @NotNull(message = "Availability status is required")
        private Boolean available;

        public UpdateRequest() {
        }

        public LocalDate getDate() {
            return date;
        }

        public void setDate(LocalDate date) {
            this.date = date;
        }

        public LocalTime getStartTime() {
            return startTime;
        }

        public void setStartTime(LocalTime startTime) {
            this.startTime = startTime;
        }

        public LocalTime getEndTime() {
            return endTime;
        }

        public void setEndTime(LocalTime endTime) {
            this.endTime = endTime;
        }

        public Boolean getAvailable() {
            return available;
        }

        public void setAvailable(Boolean available) {
            this.available = available;
        }

        @AssertTrue(message = "End time must be after start time")
        public boolean isEndTimeAfterStartTime() {
            if (startTime == null || endTime == null) {
                return true;
            }

            return endTime.isAfter(startTime);
        }
    }


    public static class Response {

        private Long id;
        private Long mentorId;
        private LocalDate date;
        private LocalTime startTime;
        private LocalTime endTime;
        private Boolean available;

        public Response() {
        }

        public Response(
                Long id,
                Long mentorId,
                LocalDate date,
                LocalTime startTime,
                LocalTime endTime,
                Boolean available) {

            this.id = id;
            this.mentorId = mentorId;
            this.date = date;
            this.startTime = startTime;
            this.endTime = endTime;
            this.available = available;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public Long getMentorId() {
            return mentorId;
        }

        public void setMentorId(Long mentorId) {
            this.mentorId = mentorId;
        }

        public LocalDate getDate() {
            return date;
        }

        public void setDate(LocalDate date) {
            this.date = date;
        }

        public LocalTime getStartTime() {
            return startTime;
        }

        public void setStartTime(LocalTime startTime) {
            this.startTime = startTime;
        }

        public LocalTime getEndTime() {
            return endTime;
        }

        public void setEndTime(LocalTime endTime) {
            this.endTime = endTime;
        }

        public Boolean getAvailable() {
            return available;
        }

        public void setAvailable(Boolean available) {
            this.available = available;
        }
    }
}
