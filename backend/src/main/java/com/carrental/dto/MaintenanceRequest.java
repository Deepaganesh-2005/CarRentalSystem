package com.carrental.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class MaintenanceRequest {
    private Long carId;
    private LocalDate serviceDate;
    private String description;
    private BigDecimal cost;
    private String status;
}
