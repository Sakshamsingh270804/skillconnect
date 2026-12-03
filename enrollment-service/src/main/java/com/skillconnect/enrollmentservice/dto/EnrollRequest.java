package com.skillconnect.enrollmentservice.dto;

import jakarta.validation.constraints.NotNull;

public record EnrollRequest(
        @NotNull(message = "Course id is required") Long courseId
) {}
