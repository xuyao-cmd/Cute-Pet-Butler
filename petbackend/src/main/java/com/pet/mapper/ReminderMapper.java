package com.pet.mapper;

import com.pet.entity.Reminder;
import org.apache.ibatis.annotations.Param;
import java.util.List;

public interface ReminderMapper {
    int add(Reminder r);
    int updateStatus(@Param("id") Integer id, @Param("status") String status);
    int delete(@Param("id") Integer id);
    List<Reminder> listByUserId(@Param("userId") Integer userId);
}
