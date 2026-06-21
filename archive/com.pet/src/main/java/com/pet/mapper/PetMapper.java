package com.pet.mapper;

import com.pet.entity.Pet;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Select;
import java.util.List;

public interface PetMapper {
    @Insert("INSERT INTO pet(user_openid,name,birthday,type,breed,gender,sterilize,avatar) VALUES(#{userOpenid},#{name},#{birthday},#{type},#{breed},#{gender},#{sterilize},#{avatar})")
    int insert(Pet pet);

    @Select("SELECT * FROM pet WHERE user_openid=#{openid}")
    List<Pet> list(String openid);
}
