package com.pet.mapper;

import com.pet.entity.CostRecord;
import org.apache.ibatis.annotations.Param;
import java.util.List;

public interface CostRecordMapper {
    int add(CostRecord c);
    int delete(@Param("id") Integer id);
    List<CostRecord> listByUserId(@Param("userId") Integer userId);
}
