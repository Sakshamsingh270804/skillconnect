package com.skillconnect.courseservice.service;

import com.skillconnect.courseservice.exception.ResourceNotFoundException;
import com.skillconnect.courseservice.model.Course;
import com.skillconnect.courseservice.repository.CourseRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CourseServiceTest {

    @Mock
    private CourseRepository repository;

    @InjectMocks
    private CourseService service;

    private Course sampleCourse() {
        Course c = new Course();
        c.setTitle("Java Basics");
        c.setCategory("Programming");
        c.setDescription("Intro to Java");
        c.setDuration("4 weeks");
        c.setTrainer("Ravi");
        c.setFee(4999.0);
        return c;
    }

    @Test
    void createCourse_savesAndReturnsCourseWithId() {
        when(repository.save(any(Course.class))).thenAnswer(inv -> {
            Course c = inv.getArgument(0);
            c.setId(1L);
            return c;
        });

        Course saved = service.create(sampleCourse());

        assertEquals(1L, saved.getId());
        assertEquals("Java Basics", saved.getTitle());
    }

    @Test
    void getById_existingCourse_returnsIt() {
        Course course = sampleCourse();
        course.setId(1L);
        when(repository.findById(1L)).thenReturn(Optional.of(course));

        Course found = service.getById(1L);

        assertEquals("Java Basics", found.getTitle());
    }

    @Test
    void getById_missingCourse_throwsNotFound() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.getById(99L));
    }

    @Test
    void search_returnsMatchingCourses() {
        when(repository.findByTitleContainingIgnoreCaseOrCategoryContainingIgnoreCase("java", "java"))
                .thenReturn(List.of(sampleCourse()));

        List<Course> results = service.search("java");

        assertEquals(1, results.size());
    }
}
