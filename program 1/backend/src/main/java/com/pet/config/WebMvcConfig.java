package com.pet.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 映射到用户主目录下的 pet-uploads/avatars/
        // Windows 下必须用正斜杠 + file:/// 前缀
        String uploadPath = System.getProperty("user.home").replace("\\", "/") + "/pet-uploads/avatars/";
        System.out.println("[WebMvcConfig] 静态资源映射: /uploads/** -> file:///" + uploadPath);
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:///" + uploadPath);
    }
}
