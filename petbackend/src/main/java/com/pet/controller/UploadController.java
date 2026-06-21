package com.pet.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/upload")
public class UploadController {

    @PostMapping("/img")
    public Map<String, Object> upload(@RequestParam("file") MultipartFile file) {
        Map<String, Object> res = new HashMap<>();

        if (file.isEmpty()) {
            res.put("code", 400);
            res.put("msg", "文件为空");
            return res;
        }

        try {
            // 获取项目根目录
            String uploadDir = System.getProperty("user.dir") + "/uploads/";
            File dir = new File(uploadDir);
            if (!dir.exists()) {
                dir.mkdirs();
            }

            // 生成唯一文件名
            String originalName = file.getOriginalFilename();
            String suffix = originalName != null && originalName.contains(".")
                    ? originalName.substring(originalName.lastIndexOf("."))
                    : "";
            String newFileName = UUID.randomUUID().toString() + suffix;

            // 保存文件
            File dest = new File(uploadDir + newFileName);
            file.transferTo(dest);

            res.put("code", 200);
            res.put("msg", "上传成功");
            res.put("url", "http://localhost:8080/uploads/" + newFileName);
        } catch (IOException e) {
            res.put("code", 500);
            res.put("msg", "上传失败：" + e.getMessage());
        }
        return res;
    }
}
