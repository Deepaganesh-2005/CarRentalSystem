package com.carrental.controller;

import com.carrental.dto.ApiResponse;
import com.carrental.dto.CarRequest;
import com.carrental.entity.Car;
import com.carrental.entity.CarImage;
import com.carrental.service.CarService;
import com.carrental.repository.CarCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
public class CarController {
    private final CarService carService;
    private final CarCategoryRepository categoryRepository;

    // Public endpoints
    @GetMapping("/api/cars")
    public ResponseEntity<ApiResponse> getAllCars(
            @RequestParam(required = false) Long cityId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long showroomId) {
        List<Car> cars;
        if (showroomId != null) {
            cars = carService.getCarsByShowroom(showroomId);
        } else if (cityId != null) {
            cars = carService.getAvailableCarsByCity(cityId);
        } else if (categoryId != null) {
            cars = carService.getCarsByCategory(categoryId);
        } else {
            cars = carService.getAllCars();
        }

        List<Map<String, Object>> carDtos = cars.stream().map(this::mapCarToDto).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("Cars fetched", carDtos));
    }

    @GetMapping("/api/cars/{id}")
    public ResponseEntity<ApiResponse> getCarById(@PathVariable Long id) {
        Car car = carService.getCarById(id);
        Map<String, Object> carDto = mapCarToDto(car);
        carDto.put("images", carService.getCarImages(id).stream().map(img -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", img.getId());
            m.put("imageUrl", img.getImageUrl());
            m.put("type", img.getType());
            return m;
        }).collect(Collectors.toList()));
        return ResponseEntity.ok(ApiResponse.success("Car fetched", carDto));
    }

    @GetMapping("/api/cars/{id}/images")
    public ResponseEntity<ApiResponse> getCarImages(@PathVariable Long id) {
        List<CarImage> images = carService.getCarImages(id);
        return ResponseEntity.ok(ApiResponse.success("Images fetched", images));
    }

    @GetMapping("/api/categories")
    public ResponseEntity<ApiResponse> getAllCategories() {
        return ResponseEntity.ok(ApiResponse.success("Categories fetched", categoryRepository.findAll()));
    }

    // Admin endpoints
    @PostMapping("/api/admin/cars")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> createCar(@RequestBody CarRequest request) {
        Car car = carService.createCar(request);
        return ResponseEntity.ok(ApiResponse.success("Car created", mapCarToDto(car)));
    }

    @PutMapping("/api/admin/cars/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> updateCar(@PathVariable Long id, @RequestBody CarRequest request) {
        Car car = carService.updateCar(id, request);
        return ResponseEntity.ok(ApiResponse.success("Car updated", mapCarToDto(car)));
    }

    @DeleteMapping("/api/admin/cars/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> deleteCar(@PathVariable Long id) {
        carService.deleteCar(id);
        return ResponseEntity.ok(ApiResponse.success("Car deleted"));
    }

    @PostMapping("/api/admin/cars/{id}/images")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> uploadImage(@PathVariable Long id,
                                                    @RequestParam("file") MultipartFile file,
                                                    @RequestParam(value = "type", defaultValue = "EXTERIOR") String type) {
        try {
            CarImage image = carService.uploadCarImage(id, file, type);
            return ResponseEntity.ok(ApiResponse.success("Image uploaded", image));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to upload image: " + e.getMessage()));
        }
    }

    private Map<String, Object> mapCarToDto(Car car) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", car.getId());
        dto.put("model", car.getModel());
        dto.put("brand", car.getBrand());
        dto.put("year", car.getYear());
        dto.put("dailyPrice", car.getDailyPrice());
        dto.put("weeklyPrice", car.getWeeklyPrice());
        dto.put("status", car.getStatus());
        dto.put("description", car.getDescription());
        dto.put("registrationNumber", car.getRegistrationNumber());
        if (car.getCategory() != null) {
            dto.put("categoryId", car.getCategory().getId());
            dto.put("categoryName", car.getCategory().getName());
        }
        if (car.getCity() != null) {
            dto.put("cityId", car.getCity().getId());
            dto.put("cityName", car.getCity().getName());
        }
        if (car.getShowroom() != null) {
            dto.put("showroomId", car.getShowroom().getId());
            dto.put("showroomName", car.getShowroom().getName());
        }
        // Always include images so the listing page can show car photos
        List<Map<String, Object>> imageDtos = carService.getCarImages(car.getId()).stream().map(img -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", img.getId());
            m.put("imageUrl", img.getImageUrl());
            m.put("type", img.getType());
            return m;
        }).collect(Collectors.toList());
        dto.put("images", imageDtos);
        return dto;
    }
}
