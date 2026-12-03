package com.skillconnect.enrollmentservice.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@Component
public class CourseClient {

    private final RestClient restClient;

    public CourseClient(@Value("${course.service.url}") String baseUrl) {
        this.restClient = RestClient.builder().baseUrl(baseUrl).build();
    }

    public String getCourseTitle(Long courseId) {
        try {
            Map<?, ?> course = restClient.get()
                    .uri("/api/courses/{id}", courseId)
                    .retrieve()
                    .body(Map.class);
            if (course == null || course.get("title") == null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found");
            }
            return String.valueOf(course.get("title"));
        } catch (HttpClientErrorException.NotFound e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found");
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Course service is unavailable");
        }
    }
}