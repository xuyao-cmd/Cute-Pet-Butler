package com.pet.entity;

import java.util.Date;

public class BreedBaby {
    private Integer id;
    private Integer matingId;
    private String userOpenid;
    private String name;
    private String gender;
    private String color;
    private Double weight;
    private String birthDate;
    private Integer sellStatus;
    private String note;
    private Date createTime;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Integer getMatingId() { return matingId; }
    public void setMatingId(Integer matingId) { this.matingId = matingId; }
    public String getUserOpenid() { return userOpenid; }
    public void setUserOpenid(String userOpenid) { this.userOpenid = userOpenid; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public Double getWeight() { return weight; }
    public void setWeight(Double weight) { this.weight = weight; }
    public String getBirthDate() { return birthDate; }
    public void setBirthDate(String birthDate) { this.birthDate = birthDate; }
    public Integer getSellStatus() { return sellStatus; }
    public void setSellStatus(Integer sellStatus) { this.sellStatus = sellStatus; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
    public Date getCreateTime() { return createTime; }
    public void setCreateTime(Date createTime) { this.createTime = createTime; }
}
