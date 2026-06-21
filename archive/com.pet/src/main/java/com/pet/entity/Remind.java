package com.pet.entity;

import java.util.Date;

public class Remind {
    private Integer id;
    private String userOpenid;
    private Integer petId;
    private Integer remindType;
    private String title;
    private String remindDate;
    private String remindTime;
    private Integer status;
    private String remark;
    private Integer isAuto;
    private Date createTime;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getUserOpenid() { return userOpenid; }
    public void setUserOpenid(String userOpenid) { this.userOpenid = userOpenid; }
    public Integer getPetId() { return petId; }
    public void setPetId(Integer petId) { this.petId = petId; }
    public Integer getRemindType() { return remindType; }
    public void setRemindType(Integer remindType) { this.remindType = remindType; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getRemindDate() { return remindDate; }
    public void setRemindDate(String remindDate) { this.remindDate = remindDate; }
    public String getRemindTime() { return remindTime; }
    public void setRemindTime(String remindTime) { this.remindTime = remindTime; }
    public Integer getStatus() { return status; }
    public void setStatus(Integer status) { this.status = status; }
    public String getRemark() { return remark; }
    public void setRemark(String remark) { this.remark = remark; }
    public Integer getIsAuto() { return isAuto; }
    public void setIsAuto(Integer isAuto) { this.isAuto = isAuto; }
    public Date getCreateTime() { return createTime; }
    public void setCreateTime(Date createTime) { this.createTime = createTime; }
}
