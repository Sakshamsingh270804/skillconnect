package com.skillconnect.courseservice.service;

import com.skillconnect.courseservice.exception.ResourceNotFoundException;
import com.skillconnect.courseservice.model.Course;
import com.skillconnect.courseservice.repository.CourseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository repository;

    public CourseService(CourseRepository repository) {
        this.repository = repository;
    }

    public List<Course> getAll() {
        return repository.findAll();
    }

    public Course getById(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Course not found with id " + id));
    }

    public List<Course> search(String keyword) {
        return repository.findByTitleContainingIgnoreCaseOrCategoryContainingIgnoreCase(keyword, keyword);
    }

    public Course create(Course course) {
        course.setId(null);
        return repository.save(course);
    }

    public Course update(Long id, Course updated) {
        Course existing = getById(id);
        existing.setTitle(updated.getTitle());
        existing.setCategory(updated.getCategory());
        existing.setDescription(updated.getDescription());
        existing.setDuration(updated.getDuration());
        existing.setTrainer(updated.getTrainer());
        existing.setFee(updated.getFee());
        return repository.save(existing);
    }

    public void delete(Long id) {
        Course existing = getById(id);
        repository.delete(existing);
    }
}
