package com.carrental.controller;

import com.carrental.dto.ApiResponse;
import com.carrental.entity.City;
import com.carrental.repository.CityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cities")
@RequiredArgsConstructor
public class CityController {
    private final CityRepository cityRepository;

    @GetMapping
    public ResponseEntity<ApiResponse> getAllCities() {
        List<City> cities = cityRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success("Cities fetched", cities));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse> getCity(@PathVariable Long id) {
        City city = cityRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("City not found"));
        return ResponseEntity.ok(ApiResponse.success("City fetched", city));
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> createCity(@RequestBody City city) {
        City saved = cityRepository.save(city);
        return ResponseEntity.ok(ApiResponse.success("City created", saved));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> updateCity(@PathVariable Long id, @RequestBody City city) {
        City existing = cityRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("City not found"));
        existing.setName(city.getName());
        existing.setState(city.getState());
        existing.setCountry(city.getCountry());
        return ResponseEntity.ok(ApiResponse.success("City updated", cityRepository.save(existing)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> deleteCity(@PathVariable Long id) {
        cityRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("City deleted"));
    }
}
