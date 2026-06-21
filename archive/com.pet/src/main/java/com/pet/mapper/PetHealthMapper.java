package com.pet.mapper;

import com.pet.entity.PetHealth;
import org.apache.ibatis.annotations.*;
import java.util.List;

public interface PetHealthMapper {

    @Insert("INSERT INTO pet_health(pet_id,user_openid,weight,height,record_date,remark) VALUES(#{petId},#{userOpenid},#{weight},#{height},#{recordDate},#{remark})")
    int insert(PetHealth h);

    @Select("SELECT * FROM pet_health WHERE pet_id=#{petId} ORDER BY record_date DESC")
    List<PetHealth> listByPet(Integer petId);

    @Select("SELECT * FROM pet_health WHERE pet_id=#{petId} ORDER BY record_date ASC")
    List<PetHealth> listByPetAsc(Integer petId);
}
