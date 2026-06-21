package com.pet.mapper;

import com.pet.entity.User;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

public interface UserMapper {

    @Select("select * from `user` where username=#{username} and password=#{password}")
    User login(User user);

    @Select("select * from `user` where username=#{username}")
    User findByUsername(String username);

    @Select("select * from `user` where id=#{id}")
    User findById(@Param("id") Integer id);

    @Insert("insert into `user`(username,password,nickname,phone) values(#{username},#{password},#{nickname},#{phone})")
    int register(User user);
}
