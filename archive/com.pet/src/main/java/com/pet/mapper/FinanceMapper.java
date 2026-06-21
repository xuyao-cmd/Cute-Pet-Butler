package com.pet.mapper;

import com.pet.entity.FinanceRecord;
import org.apache.ibatis.annotations.*;
import java.util.List;
import java.util.Map;

public interface FinanceMapper {

    @Insert("INSERT INTO finance_record(user_openid,pet_id,money,record_type,classify,record_date,remark) VALUES(#{userOpenid},#{petId},#{money},#{recordType},#{classify},#{recordDate},#{remark})")
    int insert(FinanceRecord r);

    @Delete("DELETE FROM finance_record WHERE id=#{id}")
    int delete(Integer id);

    @Select("SELECT * FROM finance_record WHERE user_openid=#{openid} ORDER BY record_date DESC, id DESC")
    List<FinanceRecord> list(String openid);

    @Select("SELECT * FROM finance_record WHERE user_openid=#{openid} AND record_type=#{recordType} ORDER BY record_date DESC")
    List<FinanceRecord> listByType(@Param("openid") String openid, @Param("recordType") Integer recordType);

    @Select("SELECT * FROM finance_record WHERE user_openid=#{openid} AND pet_id=#{petId} ORDER BY record_date DESC")
    List<FinanceRecord> listByPet(@Param("openid") String openid, @Param("petId") Integer petId);

    @Select("SELECT IFNULL(SUM(CASE WHEN record_type=1 THEN money ELSE 0 END),0) as income, IFNULL(SUM(CASE WHEN record_type=2 THEN money ELSE 0 END),0) as expense FROM finance_record WHERE user_openid=#{openid} AND DATE_FORMAT(record_date,'%Y-%m')=#{month}")
    Map<String, Object> sumByMonth(@Param("openid") String openid, @Param("month") String month);
}
