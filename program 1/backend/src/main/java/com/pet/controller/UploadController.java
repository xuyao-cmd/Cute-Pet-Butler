package com.pet.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.servlet.http.HttpServletRequest;
import java.io.File;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/upload")
public class UploadController {

    /**
     * 上传目录固定放到用户主目录下，避免 Spring Boot 内嵌 Tomcat 临时目录权限/路径问题
     */
    private static File getUploadDir() throws IOException {
        String home = System.getProperty("user.home");
        File dir = new File(home + File.separator + "pet-uploads" + File.separator + "avatars");
        if (!dir.exists()) {
            boolean ok = dir.mkdirs();
            if (!ok) {
                throw new IOException("无法创建上传目录: " + dir.getAbsolutePath());
            }
        }
        return dir;
    }

    @PostMapping("/avatar")
    public Map<String, Object> uploadAvatar(@RequestParam("file") MultipartFile file,
                                            HttpServletRequest request) {
        Map<String, Object> result = new HashMap<>();
        if (file == null || file.isEmpty()) {
            result.put("ok", false);
            result.put("msg", "文件为空");
            return result;
        }

        try {
            File dir = getUploadDir();

            String originalName = file.getOriginalFilename();
            String ext = "";
            if (originalName != null && originalName.contains(".")) {
                ext = originalName.substring(originalName.lastIndexOf("."));
            }
            String fileName = UUID.randomUUID().toString().replace("-", "") + ext;
            File dest = new File(dir, fileName);
            file.transferTo(dest);

            // 构建访问 URL
            String scheme = request.getScheme();
            String host = request.getServerName();
            int port = request.getServerPort();
            String url = scheme + "://" + host + ":" + port + "/uploads/avatars/" + fileName;

            result.put("ok", true);
            result.put("url", url);
        } catch (IOException e) {
            e.printStackTrace();
            result.put("ok", false);
            result.put("msg", "上传失败：" + e.getMessage());
        }
        return result;
    }
}
