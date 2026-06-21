package com.pet.entity;

import java.util.Date;

public class BreedSell {
    private Integer id;
    private Integer babyId;
    private String buyerName;
    private String buyerPhone;
    private Double price;
    private String sellDate;
    private String remark;
    private Date createTime;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Integer getBabyId() { return babyId; }
    public void setBabyId(Integer babyId) { this.babyId = babyId; }
    public String getBuyerName() { return buyerName; }
    public void setBuyerName(String buyerName) { this.buyerName = buyerName; }
    public String getBuyerPhone() { return buyerPhone; }
    public void setBuyerPhone(String buyerPhone) { this.buyerPhone = buyerPhone; }
    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }
    public String getSellDate() { return sellDate; }
    public void setSellDate(String sellDate) { this.sellDate = sellDate; }
    public String getRemark() { return remark; }
    public void setRemark(String remark) { this.remark = remark; }
    public Date getCreateTime() { return createTime; }
    public void setCreateTime(Date createTime) { this.createTime = createTime; }
}
