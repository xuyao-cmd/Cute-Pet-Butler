package com.pet.controller;

import com.pet.entity.User;
import com.pet.service.PetService;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/user")
public class UserController {

    @Resource
    private PetService petService;

    // 登录
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody User user) {
        Map<String, Object> map = new HashMap<>();
        User u = petService.login(user);
        if (u != null) {
            map.put("code", 200);
            map.put("msg", "登录成功");
            map.put("data", u);
        } else {
            map.put("code", 401);
            map.put("msg", "账号或密码错误");
        }
        return map;
    }

    // 注册
    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody User user) {
        Map<String, Object> map = new HashMap<>();
        int rows = petService.register(user);
        if (rows > 0) {
            map.put("code", 200);
            map.put("msg", "注册成功");
        } else if (rows == -1) {
            map.put("code", 400);
            map.put("msg", "用户名已存在，请更换");
        } else {
            map.put("code", 500);
            map.put("msg", "注册失败，请稍后重试");
        }
        return map;
    }
}
