package com.carrental.controller;

import com.carrental.dto.*;
import com.carrental.entity.*;
import com.carrental.security.CustomUserDetails;
import com.carrental.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
public class BookingController {
    private final BookingService bookingService;

    @PostMapping("/api/bookings")
    public ResponseEntity<ApiResponse> createBooking(@AuthenticationPrincipal CustomUserDetails user,
                                                      @RequestBody BookingRequest request) {
        try {
            Booking booking = bookingService.createBooking(user.getId(), request);
            return ResponseEntity.ok(ApiResponse.success("Booking created", mapBookingToDto(booking)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/api/bookings/my")
    public ResponseEntity<ApiResponse> getMyBookings(@AuthenticationPrincipal CustomUserDetails user) {
        List<Booking> bookings = bookingService.getUserBookings(user.getId());
        List<Map<String, Object>> dtos = bookings.stream().map(this::mapBookingToDto).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("Bookings fetched", dtos));
    }

    @GetMapping("/api/admin/bookings")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> getAllBookings() {
        List<Booking> bookings = bookingService.getAllBookings();
        List<Map<String, Object>> dtos = bookings.stream().map(this::mapBookingToDto).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("All bookings fetched", dtos));
    }

    @PutMapping("/api/bookings/{id}/cancel")
    public ResponseEntity<ApiResponse> cancelBooking(@PathVariable Long id,
                                                      @AuthenticationPrincipal CustomUserDetails user) {
        try {
            Booking booking = bookingService.cancelBooking(id, user.getId());
            return ResponseEntity.ok(ApiResponse.success("Booking cancelled", mapBookingToDto(booking)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // Payment endpoints
    @PostMapping("/api/payments/advance/{bookingId}")
    public ResponseEntity<ApiResponse> payAdvance(@PathVariable Long bookingId,
                                                   @RequestBody(required = false) PaymentRequest request) {
        try {
            if (request == null) request = new PaymentRequest();
            request.setBookingId(bookingId);
            BookingPayment payment = bookingService.processAdvancePayment(request);
            return ResponseEntity.ok(ApiResponse.success("Advance payment successful", payment));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/api/payments/rental/{bookingId}")
    public ResponseEntity<ApiResponse> payRental(@PathVariable Long bookingId,
                                                  @RequestBody(required = false) PaymentRequest request) {
        try {
            if (request == null) request = new PaymentRequest();
            request.setBookingId(bookingId);
            BookingPayment payment = bookingService.processRentalPayment(request);
            return ResponseEntity.ok(ApiResponse.success("Rental payment successful", payment));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // Car Return (Admin)
    @PostMapping("/api/admin/bookings/{id}/return")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> processReturn(@PathVariable Long id,
                                                      @RequestBody CarReturnRequest request) {
        try {
            CarReturn carReturn = bookingService.processCarReturn(id, request);
            Map<String, Object> dto = new HashMap<>();
            dto.put("id", carReturn.getId());
            dto.put("bookingId", carReturn.getBooking() != null ? carReturn.getBooking().getId() : null);
            dto.put("extraDays", carReturn.getExtraDays());
            dto.put("extraKm", carReturn.getExtraKm());
            dto.put("damageFee", carReturn.getDamageFee());
            dto.put("lateFee", carReturn.getLateFee());
            dto.put("totalExtraFee", carReturn.getTotalExtraFee());
            return ResponseEntity.ok(ApiResponse.success("Car return processed", dto));
        } catch (Exception e) {
            e.printStackTrace();
            String msg = e.getMessage();
            if (e instanceof NullPointerException) {
                msg = "Null reference encountered during processing";
            }
            return ResponseEntity.badRequest().body(ApiResponse.error(msg != null ? msg : "Unknown error occurred"));
        }
    }

    // Invoice
    @GetMapping("/api/invoices/{bookingId}")
    public ResponseEntity<ApiResponse> getInvoice(@PathVariable Long bookingId) {
        try {
            Invoice invoice = bookingService.getInvoice(bookingId);
            Map<String, Object> inv = new HashMap<>();
            inv.put("id", invoice.getId());
            inv.put("bookingId", invoice.getBooking().getId());
            inv.put("totalAmount", invoice.getTotalAmount());
            inv.put("advancePaid", invoice.getAdvancePaid());
            inv.put("remainingAmount", invoice.getRemainingAmount());
            inv.put("generatedAt", invoice.getGeneratedAt());
            
            // Add missing details for InvoicePage
            if (invoice.getBooking().getUser() != null) {
                inv.put("userName", invoice.getBooking().getUser().getName());
            }
            if (invoice.getBooking().getCar() != null) {
                inv.put("carBrand", invoice.getBooking().getCar().getBrand());
                inv.put("carModel", invoice.getBooking().getCar().getModel());
            }
            inv.put("startDate", invoice.getBooking().getStartDate());
            inv.put("endDate", invoice.getBooking().getEndDate());
            inv.put("deliveryFee", invoice.getBooking().getDeliveryFee());
            
            if (invoice.getBooking().getPayment() != null) {
                inv.put("rentalAmount", invoice.getBooking().getPayment().getRentalAmount());
            }
            if (invoice.getBooking().getCarReturn() != null) {
                inv.put("extraCharges", invoice.getBooking().getCarReturn().getTotalExtraFee());
            }

            return ResponseEntity.ok(ApiResponse.success("Invoice fetched", inv));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // Reports
    @GetMapping("/api/admin/reports/revenue")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> revenueReport() {
        return ResponseEntity.ok(ApiResponse.success("Revenue report", bookingService.getRevenueReport()));
    }

    @GetMapping("/api/admin/reports/bookings")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> bookingReport() {
        return ResponseEntity.ok(ApiResponse.success("Booking report", bookingService.getBookingReport()));
    }

    @GetMapping("/api/admin/reports/cars")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> carReport() {
        return ResponseEntity.ok(ApiResponse.success("Car report", bookingService.getCarReport()));
    }

    private Map<String, Object> mapBookingToDto(Booking booking) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", booking.getId());
        dto.put("pickupType", booking.getPickupType());
        dto.put("startDate", booking.getStartDate());
        dto.put("endDate", booking.getEndDate());
        dto.put("pickupTime", booking.getPickupTime());
        dto.put("returnTime", booking.getReturnTime());
        dto.put("deliveryAddress", booking.getDeliveryAddress());
        dto.put("distanceKm", booking.getDistanceKm());
        dto.put("deliveryFee", booking.getDeliveryFee());
        dto.put("status", booking.getStatus());
        dto.put("createdAt", booking.getCreatedAt());
        if (booking.getUser() != null) {
            dto.put("userId", booking.getUser().getId());
            dto.put("userName", booking.getUser().getName());
            dto.put("userEmail", booking.getUser().getEmail());
        }
        if (booking.getCar() != null) {
            dto.put("carId", booking.getCar().getId());
            dto.put("carModel", booking.getCar().getModel());
            dto.put("carBrand", booking.getCar().getBrand());
            dto.put("dailyPrice", booking.getCar().getDailyPrice());
        }
        if (booking.getPayment() != null) {
            dto.put("rentalAmount", booking.getPayment().getRentalAmount());
            dto.put("advanceAmount", booking.getPayment().getAdvanceAmount());
            dto.put("paidAmount", booking.getPayment().getPaidAmount());
            dto.put("paymentStatus", booking.getPayment().getPaymentStatus());
        }
        return dto;
    }
}
