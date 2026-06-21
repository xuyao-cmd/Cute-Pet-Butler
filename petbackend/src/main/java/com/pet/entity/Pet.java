package com.pet.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Pet {
    private Integer id;
    private Integer userId;
    private String name;
    private String breed;
    private String gender;
    private String birth;
    private String weight;
    private String color;
    private String chipNo;
    private String avatar;
    private LocalDateTime createTime;
}
