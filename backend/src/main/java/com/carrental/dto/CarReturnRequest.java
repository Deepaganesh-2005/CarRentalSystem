package com.carrental.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class CarReturnRequest {
    private Integer extraDays;
    private Double extraKm;
    private BigDecimal damageFee;
    private BigDecimal lateFee;
}
