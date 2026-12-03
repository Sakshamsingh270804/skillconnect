package com.skillconnect.enrollmentservice.service;

import com.skillconnect.enrollmentservice.client.CourseClient;
import com.skillconnect.enrollmentservice.model.Enrollment;
import com.skillconnect.enrollmentservice.repository.EnrollmentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class EnrollmentService {

    private final EnrollmentRepository repository;
    private final CourseClient courseClient;

    public EnrollmentService(EnrollmentRepository repository, CourseClient courseClient) {
        this.repository = repository;
        this.courseClient = courseClient;
    }

    public Enrollment enroll(Long studentId, Long courseId) {
        if (repository.existsByStudentIdAndCourseId(studentId, courseId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Already enrolled in this course");
        }
        String title = courseClient.getCourseTitle(courseId);
        Enrollment enrollment = new Enrollment();
        enrollment.setStudentId(studentId);
        enrollment.setCourseId(courseId);
        enrollment.setCourseTitle(title);
        enrollment.setEnrollmentDate(LocalDate.now());
        enrollment.setStatus("ENROLLED");
        return repository.save(enrollment);
    }

    public List<Enrollment> getMyEnrollments(Long studentId) {
        return repository.findByStudentIdOrderByEnrollmentDateDesc(studentId);
    }

    public boolean isEnrolled(Long studentId, Long courseId) {
        return repository.existsByStudentIdAndCourseId(studentId, courseId);
    }
}