package com.pet.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CostRecord {
    private Integer id;
    private Integer userId;
    private Integer petId;
    private String type;
    private String category;
    private Double amount;
    private String recordDate;
    private String note;
    private LocalDateTime createTime;
}
