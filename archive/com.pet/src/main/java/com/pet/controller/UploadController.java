package com.pet.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/upload")
public class UploadController {

    private static final String UPLOAD_DIR = "uploads/avatars/";

    @PostMapping("/avatar")
    public Object uploadAvatar(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return Map.of("ok", false, "msg", "文件为空");
        }

        try {
            // 确保目录存在
            File dir = new File(UPLOAD_DIR);
            if (!dir.exists()) {
                dir.mkdirs();
            }

            // 生成唯一文件名
            String originalName = file.getOriginalFilename();
            String ext = "";
            if (originalName != null && originalName.contains(".")) {
                ext = originalName.substring(originalName.lastIndexOf("."));
            }
            String fileName = UUID.randomUUID().toString().replace("-", "") + ext;

            // 保存文件
            File dest = new File(UPLOAD_DIR + fileName);
            file.transferTo(dest);

            // 返回可访问的URL
            String url = "http://localhost:8080/uploads/avatars/" + fileName;
            return Map.of("ok", true, "url", url);
        } catch (IOException e) {
            return Map.of("ok", false, "msg", "上传失败: " + e.getMessage());
        }
    }
}
