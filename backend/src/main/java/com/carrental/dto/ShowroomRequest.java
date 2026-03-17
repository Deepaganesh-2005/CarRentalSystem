package com.carrental.dto;

import lombok.Data;

@Data
public class ShowroomRequest {
    private Long cityId;
    private String name;
    private String address;
}
