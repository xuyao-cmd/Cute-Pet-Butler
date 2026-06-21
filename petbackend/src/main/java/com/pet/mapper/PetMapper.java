package com.pet.mapper;

import com.pet.entity.Pet;
import org.apache.ibatis.annotations.Param;
import java.util.List;

public interface PetMapper {
    int addPet(Pet pet);
    int updatePet(Pet pet);
    int deletePet(@Param("id") Integer id);
    List<Pet> getList(@Param("userId") Integer userId);
    Pet getById(@Param("id") Integer id);
}
