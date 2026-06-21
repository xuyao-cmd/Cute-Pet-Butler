package com.pet.mapper;

import com.pet.entity.FeedPlan;
import org.apache.ibatis.annotations.Param;
import java.util.List;

public interface FeedPlanMapper {
    int add(FeedPlan p);
    int delete(@Param("id") Integer id);
    List<FeedPlan> listByPetId(@Param("petId") Integer petId);
    List<FeedPlan> listByUserId(@Param("userId") Integer userId);
}
