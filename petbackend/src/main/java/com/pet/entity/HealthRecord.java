package com.pet.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class HealthRecord {
    private Integer id;
    private Integer userId;
    private Integer petId;
    private String type;
    private String recordDate;
    private String hospital;
    private String detail;
    private LocalDateTime createTime;
}
