package com.pet.mapper;

import com.pet.entity.User;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Select;

public interface UserMapper {
    @Select("SELECT * FROM sys_user WHERE openid=#{openid}")
    User getByOpenid(String openid);

    @Insert("INSERT INTO sys_user(openid,nick_name,avatar_url) VALUES(#{openid},#{nickName},#{avatarUrl})")
    int insert(User u);
}
