package com.pet.mapper;

import com.pet.entity.Remind;
import org.apache.ibatis.annotations.*;
import java.util.List;
import java.util.Map;

public interface RemindMapper {

    @Insert("INSERT INTO pet_remind(user_openid,pet_id,remind_type,title,remind_date,remind_time,status,remark,is_auto) VALUES(#{userOpenid},#{petId},#{remindType},#{title},#{remindDate},#{remindTime},0,#{remark},#{isAuto})")
    int insert(Remind r);

    @Select("SELECT r.*, p.name as petName FROM pet_remind r LEFT JOIN pet_info p ON r.pet_id=p.id WHERE r.user_openid=#{openid} ORDER BY r.status ASC, r.remind_date ASC")
    List<Map<String, Object>> listByUser(String openid);

    @Select("SELECT * FROM pet_remind WHERE pet_id=#{petId} ORDER BY status ASC, remind_date ASC")
    List<Remind> list(Integer petId);

    @Update("UPDATE pet_remind SET status=1 WHERE id=#{id}")
    int done(Integer id);

    @Select("SELECT remind_type as type, COUNT(*) as cnt FROM pet_remind WHERE user_openid=#{openid} AND status=0 GROUP BY remind_type")
    List<Map<String, Object>> countTodo(String openid);

    @Select("SELECT * FROM pet_remind WHERE user_openid=#{openid} AND status=0 AND remind_date <= CURDATE() ORDER BY remind_date ASC")
    List<Remind> overdueList(String openid);
}
