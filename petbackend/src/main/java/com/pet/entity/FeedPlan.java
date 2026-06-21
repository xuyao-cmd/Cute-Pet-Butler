package com.pet.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class FeedPlan {
    private Integer id;
    private Integer userId;
    private Integer petId;
    private String foodType;
    private String amount;
    private String frequency;
    private String feedTime;
    private String status;
    private LocalDateTime createTime;
}
