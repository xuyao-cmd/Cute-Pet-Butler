package com.pet.entity;

import java.util.Date;

public class PetInfo {
    private Integer id;
    private String userOpenid;
    private String name;
    private String type;
    private String breed;
    private String color;
    private String gender;
    private Integer sterilize;
    private String birthday;
    private String avatar;
    private Integer parentMaleId;
    private Integer parentFemaleId;
    private Integer status;
    private Date createTime;
    private Date updateTime;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getUserOpenid() { return userOpenid; }
    public void setUserOpenid(String userOpenid) { this.userOpenid = userOpenid; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getBreed() { return breed; }
    public void setBreed(String breed) { this.breed = breed; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public Integer getSterilize() { return sterilize; }
    public void setSterilize(Integer sterilize) { this.sterilize = sterilize; }
    public String getBirthday() { return birthday; }
    public void setBirthday(String birthday) { this.birthday = birthday; }
    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }
    public Integer getParentMaleId() { return parentMaleId; }
    public void setParentMaleId(Integer parentMaleId) { this.parentMaleId = parentMaleId; }
    public Integer getParentFemaleId() { return parentFemaleId; }
    public void setParentFemaleId(Integer parentFemaleId) { this.parentFemaleId = parentFemaleId; }
    public Integer getStatus() { return status; }
    public void setStatus(Integer status) { this.status = status; }
    public Date getCreateTime() { return createTime; }
    public void setCreateTime(Date createTime) { this.createTime = createTime; }
    public Date getUpdateTime() { return updateTime; }
    public void setUpdateTime(Date updateTime) { this.updateTime = updateTime; }
}
