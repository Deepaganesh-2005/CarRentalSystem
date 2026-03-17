package com.carrental.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class CouponRequest {
    private String code;
    private Double discountPercent;
    private LocalDate validFrom;
    private LocalDate validTo;
}
