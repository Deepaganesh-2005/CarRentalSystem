package com.carrental.controller;

import com.carrental.dto.ApiResponse;
import com.carrental.dto.MaintenanceRequest;
import com.carrental.entity.Car;
import com.carrental.entity.Maintenance;
import com.carrental.repository.CarRepository;
import com.carrental.repository.MaintenanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/maintenance")
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class MaintenanceController {
    private final MaintenanceRepository maintenanceRepository;
    private final CarRepository carRepository;

    @GetMapping
    public ResponseEntity<ApiResponse> getAllMaintenance() {
        List<Maintenance> maintenanceList = maintenanceRepository.findAll();
        List<Map<String, Object>> dtos = maintenanceList.stream().map(this::mapToDto).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("Maintenance logs fetched", dtos));
    }

    @PostMapping
    public ResponseEntity<ApiResponse> createMaintenance(@RequestBody MaintenanceRequest request) {
        Car car = carRepository.findById(request.getCarId())
                .orElseThrow(() -> new RuntimeException("Car not found"));
        
        Maintenance maintenance = Maintenance.builder()
                .car(car)
                .serviceDate(request.getServiceDate())
                .description(request.getDescription())
                .cost(request.getCost())
                .status(Maintenance.MaintenanceStatus.valueOf(request.getStatus()))
                .build();
                
        maintenance = maintenanceRepository.save(maintenance);

        // Optionally update car status to MAINTENANCE if in progress
        if (maintenance.getStatus() == Maintenance.MaintenanceStatus.IN_PROGRESS || maintenance.getStatus() == Maintenance.MaintenanceStatus.SCHEDULED) {
            car.setStatus(Car.CarStatus.MAINTENANCE);
            carRepository.save(car);
        } else if (maintenance.getStatus() == Maintenance.MaintenanceStatus.COMPLETED) {
            car.setStatus(Car.CarStatus.AVAILABLE);
            carRepository.save(car);
        }

        return ResponseEntity.ok(ApiResponse.success("Maintenance log added", mapToDto(maintenance)));
    }

    private Map<String, Object> mapToDto(Maintenance m) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", m.getId());
        dto.put("carId", m.getCar() != null ? m.getCar().getId() : null);
        dto.put("carModel", m.getCar() != null ? m.getCar().getModel() : null);
        dto.put("carBrand", m.getCar() != null ? m.getCar().getBrand() : null);
        dto.put("registrationNumber", m.getCar() != null ? m.getCar().getRegistrationNumber() : null);
        dto.put("serviceDate", m.getServiceDate());
        dto.put("description", m.getDescription());
        dto.put("cost", m.getCost());
        dto.put("status", m.getStatus());
        return dto;
    }
}
