package com.pet.mapper;

import com.pet.entity.PetHospital;
import org.apache.ibatis.annotations.*;
import java.util.List;

public interface HospitalMapper {

    @Select("SELECT * FROM pet_hospital ORDER BY id")
    List<PetHospital> list();

    @Select("SELECT * FROM pet_hospital WHERE id=#{id}")
    PetHospital getById(Integer id);
}
