package com.pet.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@RestController
@RequestMapping("/user")
public class UserController {

    @Value("${wx.appid:}")
    private String appid;

    @Value("${wx.appsecret:}")
    private String appsecret;

    @Autowired
    private JdbcTemplate jdbc;

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String WX_SESSION_URL =
            "https://api.weixin.qq.com/sns/jscode2session";

    /**
     * 小程序登录
     * 优先调用微信 auth.code2Session 获取真实 openid
     * 如果未配置 appid/appsecret，则降级为 mock 模式
     */
    @GetMapping("/login")
    public Map<String, Object> login(@RequestParam String code) {
        Map<String, Object> result = new HashMap<>();

        // 如果配置了真实的小程序凭证，调用微信接口
        if (appid != null && !appid.isEmpty()
                && appsecret != null && !appsecret.isEmpty()) {
            try {
                String url = WX_SESSION_URL
                        + "?appid=" + appid
                        + "&secret=" + appsecret
                        + "&js_code=" + code
                        + "&grant_type=authorization_code";

                Map<?, ?> wxResp = restTemplate.getForObject(url, Map.class);

                if (wxResp != null) {
                    Object openidObj = wxResp.get("openid");
                    if (openidObj != null) {
                        String openid = (String) openidObj;
                        result.put("openid", openid);
                        System.out.println("[微信登录] 获取真实 openid: " + openid);
                        return result;
                    }

                    Object errcode = wxResp.get("errcode");
                    Object errmsg = wxResp.get("errmsg");
                    System.err.println("[微信登录] 微信接口返回错误: errcode=" + errcode + ", errmsg=" + errmsg);
                }
            } catch (Exception e) {
                System.err.println("[微信登录] 调用微信接口异常: " + e.getMessage());
                e.printStackTrace();
            }
        }

        // 降级：未配置凭证或调用失败时，用 code 前缀生成固定 openid
        String mockOpenid = "user_" + (code.length() > 8 ? code.substring(0, 8) : code);
        result.put("openid", mockOpenid);
        System.out.println("[微信登录] 使用 mock openid: " + mockOpenid + " (未配置 wx.appid/wx.appsecret 或调用失败)");
        return result;
    }

    /**
     * 保存/更新用户信息到数据库（用于持久化登录态，避免二次登录）
     */
    @PostMapping("/save")
    public Map<String, Object> saveUserInfo(@RequestBody Map<String, Object> data) {
        String openid = (String) data.get("openid");
        if (openid == null || openid.isEmpty()) {
            Map<String, Object> errResult = new HashMap<>();
            errResult.put("ok", false);
            errResult.put("msg", "openid 不能为空");
            return errResult;
        }
        String nickName = (String) data.getOrDefault("nickName", "");
        String avatarUrl = (String) data.getOrDefault("avatarUrl", "");

        // 使用 ON DUPLICATE KEY UPDATE 实现 upsert
        jdbc.update(
            "INSERT INTO user_info (openid, nick_name, avatar_url, last_login_time) " +
            "VALUES (?, ?, ?, NOW()) " +
            "ON DUPLICATE KEY UPDATE nick_name=VALUES(nick_name), " +
            "avatar_url=VALUES(avatar_url), last_login_time=NOW()",
            openid, nickName, avatarUrl);
        System.out.println("[用户保存] openid=" + openid + ", nickName=" + nickName);
        return Collections.singletonMap("ok", true);
    }

    /**
     * 获取用户信息（从数据库恢复登录态）
     */
    @GetMapping("/info")
    public Map<String, Object> getUserInfo(@RequestParam String openid) {
        try {
            Map<String, Object> user = jdbc.queryForMap(
                "SELECT openid, nick_name, avatar_url, last_login_time FROM user_info WHERE openid=?",
                openid);
            Map<String, Object> result = new HashMap<>();
            result.put("openid", user.get("openid"));
            result.put("nickName", user.get("nick_name"));
            result.put("avatarUrl", user.get("avatar_url"));
            result.put("lastLoginTime", user.get("last_login_time"));
            return result;
        } catch (Exception e) {
            Map<String, Object> fallback = new HashMap<>();
            fallback.put("openid", openid);
            fallback.put("nickName", "");
            fallback.put("avatarUrl", "");
            return fallback;
        }
    }
}
