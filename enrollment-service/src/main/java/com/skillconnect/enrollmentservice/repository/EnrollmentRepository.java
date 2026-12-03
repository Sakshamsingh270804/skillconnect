package com.skillconnect.enrollmentservice.repository;

import com.skillconnect.enrollmentservice.model.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByStudentIdOrderByEnrollmentDateDesc(Long studentId);
    boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);
}
