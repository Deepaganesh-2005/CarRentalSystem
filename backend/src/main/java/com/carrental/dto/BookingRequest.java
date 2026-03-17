package com.carrental.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class BookingRequest {
    private Long carId;
    private String pickupType;
    private LocalDate startDate;
   private LocalDate endDate;
    private LocalTime pickupTime;
    private LocalTime returnTime;
    private String deliveryAddress;
    private Double distanceKm;
    private BigDecimal deliveryFee;
    private String couponCode;
}
