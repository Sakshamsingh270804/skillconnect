package com.skillconnect.courseservice.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "courses")
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Category is required")
    private String category;

    @Column(length = 1000)
    private String description;

    @NotBlank(message = "Duration is required")
    private String duration;

    @NotBlank(message = "Trainer is required")
    private String trainer;

    @NotNull(message = "Fee is required")
    @PositiveOrZero(message = "Fee cannot be negative")
    private Double fee;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }
    public String getTrainer() { return trainer; }
    public void setTrainer(String trainer) { this.trainer = trainer; }
    public Double getFee() { return fee; }
    public void setFee(Double fee) { this.fee = fee; }
}
