package com.pet.mapper;

import com.pet.entity.PetInfo;
import org.apache.ibatis.annotations.*;
import java.util.List;

public interface PetInfoMapper {

    @Insert("INSERT INTO pet_info(user_openid,name,type,breed,color,gender,sterilize,birthday,avatar) VALUES(#{userOpenid},#{name},#{type},#{breed},#{color},#{gender},#{sterilize},#{birthday},#{avatar})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(PetInfo pet);

    @Select("SELECT * FROM pet_info WHERE user_openid=#{openid} AND status=0 ORDER BY id DESC")
    List<PetInfo> list(String openid);

    @Select("SELECT * FROM pet_info WHERE id=#{id}")
    PetInfo getById(Integer id);

    @Update("UPDATE pet_info SET name=#{name},type=#{type},breed=#{breed},color=#{color},gender=#{gender},sterilize=#{sterilize},birthday=#{birthday},avatar=#{avatar},status=#{status} WHERE id=#{id}")
    int update(PetInfo pet);

    @Select("SELECT * FROM pet_info WHERE user_openid=#{openid} ORDER BY id DESC")
    List<PetInfo> listAll(String openid);
}
