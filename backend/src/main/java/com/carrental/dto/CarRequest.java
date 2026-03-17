package com.carrental.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class CarRequest {
    private String model;
    private String brand;
    private Integer year;
    private Long categoryId;
    private Long cityId;
    private Long showroomId;
    private BigDecimal dailyPrice;
    private BigDecimal weeklyPrice;
    private String status;
    private String description;
    private String registrationNumber;
}
