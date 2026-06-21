package com.pet.controller;

import com.pet.common.Result;
import com.pet.entity.User;
import com.pet.mapper.UserMapper;
import org.springframework.web.bind.annotation.*;
import javax.annotation.Resource;

@RestController
@RequestMapping("/user")
public class UserController {
    @Resource
    UserMapper mapper;

    @GetMapping("/login")
    public Result login(String openid, String nickName, String avatarUrl) {
        User user = mapper.getByOpenid(openid);
        if (user == null) {
            User u = new User();
            u.setOpenid(openid);
            u.setNickName(nickName);
            u.setAvatarUrl(avatarUrl);
            mapper.insert(u);
        }
        Result r = Result.ok();
        r.put("openid", openid);
        return r;
    }

    @GetMapping("/info")
    public Result info(String openid) {
        User user = mapper.getByOpenid(openid);
        Result r = Result.ok();
        r.put("user", user);
        return r;
    }
}
