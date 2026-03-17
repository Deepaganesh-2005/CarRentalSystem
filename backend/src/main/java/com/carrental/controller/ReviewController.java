package com.carrental.controller;

import com.carrental.dto.ApiResponse;
import com.carrental.entity.Review;
import com.carrental.entity.User;
import com.carrental.entity.Car;
import com.carrental.repository.ReviewRepository;
import com.carrental.repository.UserRepository;
import com.carrental.repository.CarRepository;
import com.carrental.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final CarRepository carRepository;

    @GetMapping("/car/{carId}")
    public ResponseEntity<ApiResponse> getCarReviews(@PathVariable Long carId) {
        List<Review> reviews = reviewRepository.findByCarId(carId);
        List<Map<String, Object>> dtos = reviews.stream().map(r -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", r.getId());
            m.put("rating", r.getRating());
            m.put("comment", r.getComment());
            m.put("createdAt", r.getCreatedAt());
            m.put("userName", r.getUser() != null ? r.getUser().getName() : "Anonymous");
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("Reviews fetched", dtos));
    }

    @PostMapping
    public ResponseEntity<ApiResponse> createReview(@AuthenticationPrincipal CustomUserDetails userDetails,
                                                     @RequestBody Map<String, Object> body) {
        try {
            User user = userRepository.findById(userDetails.getId())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            Car car = carRepository.findById(Long.valueOf(body.get("carId").toString()))
                    .orElseThrow(() -> new RuntimeException("Car not found"));

            Review review = Review.builder()
                    .user(user)
                    .car(car)
                    .rating(Integer.valueOf(body.get("rating").toString()))
                    .comment(body.get("comment") != null ? body.get("comment").toString() : "")
                    .build();
            reviewRepository.save(review);
            return ResponseEntity.ok(ApiResponse.success("Review submitted"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
