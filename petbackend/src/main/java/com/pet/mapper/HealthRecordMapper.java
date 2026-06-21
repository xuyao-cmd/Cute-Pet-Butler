package com.pet.mapper;

import com.pet.entity.HealthRecord;
import org.apache.ibatis.annotations.Param;
import java.util.List;

public interface HealthRecordMapper {
    int add(HealthRecord r);
    int delete(@Param("id") Integer id);
    List<HealthRecord> listByPetId(@Param("petId") Integer petId);
    List<HealthRecord> listByUserId(@Param("userId") Integer userId);
}
