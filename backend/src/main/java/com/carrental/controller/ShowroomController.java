package com.carrental.controller;

import com.carrental.dto.ApiResponse;
import com.carrental.dto.ShowroomRequest;
import com.carrental.entity.Showroom;
import com.carrental.service.ShowroomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/showrooms")
@RequiredArgsConstructor
public class ShowroomController {
    private final ShowroomService showroomService;

    @GetMapping
    public ResponseEntity<ApiResponse> getAllShowrooms() {
        List<Showroom> showrooms = showroomService.getAllShowrooms();
        return ResponseEntity.ok(ApiResponse.success("Showrooms fetched", showrooms));
    }

    @GetMapping("/city/{cityId}")
    public ResponseEntity<ApiResponse> getShowroomsByCity(@PathVariable Long cityId) {
        List<Showroom> showrooms = showroomService.getShowroomsByCity(cityId);
        return ResponseEntity.ok(ApiResponse.success("Showrooms fetched", showrooms));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse> getShowroomById(@PathVariable Long id) {
        Showroom showroom = showroomService.getShowroomById(id);
        return ResponseEntity.ok(ApiResponse.success("Showroom fetched", showroom));
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> createShowroom(@RequestBody ShowroomRequest request) {
        Showroom showroom = showroomService.createShowroom(request);
        return ResponseEntity.ok(ApiResponse.success("Showroom created successfully", showroom));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> updateShowroom(@PathVariable Long id, @RequestBody ShowroomRequest request) {
        Showroom showroom = showroomService.updateShowroom(id, request);
        return ResponseEntity.ok(ApiResponse.success("Showroom updated successfully", showroom));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> deleteShowroom(@PathVariable Long id) {
        showroomService.deleteShowroom(id);
        return ResponseEntity.ok(ApiResponse.success("Showroom deleted successfully"));
    }
}
