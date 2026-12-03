package com.skillconnect.enrollmentservice.controller;

import com.skillconnect.enrollmentservice.dto.EnrollRequest;
import com.skillconnect.enrollmentservice.model.Enrollment;
import com.skillconnect.enrollmentservice.service.EnrollmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private final EnrollmentService service;

    public EnrollmentController(EnrollmentService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Enrollment enroll(@Valid @RequestBody EnrollRequest request, Authentication authentication) {
        return service.enroll((Long) authentication.getPrincipal(), request.courseId());
    }

    @GetMapping("/my")
    public List<Enrollment> myEnrollments(Authentication authentication) {
        return service.getMyEnrollments((Long) authentication.getPrincipal());
    }

    @GetMapping("/check/{courseId}")
    public Map<String, Boolean> check(@PathVariable Long courseId, Authentication authentication) {
        return Map.of("enrolled", service.isEnrolled((Long) authentication.getPrincipal(), courseId));
    }
}