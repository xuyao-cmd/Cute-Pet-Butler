package com.pet.entity;

import java.util.Date;

public class BreedMating {
    private Integer id;
    private String userOpenid;
    private Integer malePetId;
    private Integer femalePetId;
    private String mateDate;
    private String expectDate;
    private String actualDate;
    private Integer totalCount;
    private Integer aliveCount;
    private Integer status;
    private String remark;
    private Date createTime;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getUserOpenid() { return userOpenid; }
    public void setUserOpenid(String userOpenid) { this.userOpenid = userOpenid; }
    public Integer getMalePetId() { return malePetId; }
    public void setMalePetId(Integer malePetId) { this.malePetId = malePetId; }
    public Integer getFemalePetId() { return femalePetId; }
    public void setFemalePetId(Integer femalePetId) { this.femalePetId = femalePetId; }
    public String getMateDate() { return mateDate; }
    public void setMateDate(String mateDate) { this.mateDate = mateDate; }
    public String getExpectDate() { return expectDate; }
    public void setExpectDate(String expectDate) { this.expectDate = expectDate; }
    public String getActualDate() { return actualDate; }
    public void setActualDate(String actualDate) { this.actualDate = actualDate; }
    public Integer getTotalCount() { return totalCount; }
    public void setTotalCount(Integer totalCount) { this.totalCount = totalCount; }
    public Integer getAliveCount() { return aliveCount; }
    public void setAliveCount(Integer aliveCount) { this.aliveCount = aliveCount; }
    public Integer getStatus() { return status; }
    public void setStatus(Integer status) { this.status = status; }
    public String getRemark() { return remark; }
    public void setRemark(String remark) { this.remark = remark; }
    public Date getCreateTime() { return createTime; }
    public void setCreateTime(Date createTime) { this.createTime = createTime; }
}
