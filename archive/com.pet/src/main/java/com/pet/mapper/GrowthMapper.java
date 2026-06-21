package com.pet.mapper;

import com.pet.entity.Growth;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Select;
import java.util.List;

public interface GrowthMapper {
    @Insert("INSERT INTO growth(pet_id,weight,height,record_date) VALUES(#{petId},#{weight},#{height},#{recordDate})")
    int insert(Growth g);

    @Select("SELECT * FROM growth WHERE pet_id=#{petId} ORDER BY id DESC")
    List<Growth> list(Integer petId);
}
