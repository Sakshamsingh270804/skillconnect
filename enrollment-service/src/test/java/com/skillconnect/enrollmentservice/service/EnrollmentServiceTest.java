package com.skillconnect.enrollmentservice.service;

import com.skillconnect.enrollmentservice.client.CourseClient;
import com.skillconnect.enrollmentservice.model.Enrollment;
import com.skillconnect.enrollmentservice.repository.EnrollmentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EnrollmentServiceTest {

    @Mock
    private EnrollmentRepository repository;

    @Mock
    private CourseClient courseClient;

    @InjectMocks
    private EnrollmentService service;

    @Test
    void enroll_success_savesEnrollmentWithCourseTitle() {
        when(repository.existsByStudentIdAndCourseId(1L, 2L)).thenReturn(false);
        when(courseClient.getCourseTitle(2L)).thenReturn("Spring Boot");
        when(repository.save(any(Enrollment.class))).thenAnswer(inv -> inv.getArgument(0));

        Enrollment result = service.enroll(1L, 2L);

        assertEquals("ENROLLED", result.getStatus());
        assertEquals("Spring Boot", result.getCourseTitle());
        assertEquals(1L, result.getStudentId());
        assertEquals(2L, result.getCourseId());
    }

    @Test
    void enroll_duplicate_throwsConflict() {
        when(repository.existsByStudentIdAndCourseId(1L, 2L)).thenReturn(true);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.enroll(1L, 2L));

        assertEquals(409, ex.getStatusCode().value());
        verifyNoInteractions(courseClient);
        verify(repository, never()).save(any());
    }

    @Test
    void enroll_unknownCourse_throwsNotFoundAndSavesNothing() {
        when(repository.existsByStudentIdAndCourseId(1L, 99L)).thenReturn(false);
        when(courseClient.getCourseTitle(99L))
                .thenThrow(new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found"));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.enroll(1L, 99L));

        assertEquals(404, ex.getStatusCode().value());
        verify(repository, never()).save(any());
    }
}