package com.pet.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Reminder {
    private Integer id;
    private Integer userId;
    private Integer petId;
    private String type;
    private String remindDate;
    private String status;
    private String note;
    private LocalDateTime createTime;
}
