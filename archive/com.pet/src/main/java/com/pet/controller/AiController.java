package com.pet.controller;

import com.pet.common.Result;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.net.*;
import java.util.Base64;

@RestController
@RequestMapping("/ai")
public class AiController {

    // 百度AI密钥 - pet-miniprogram应用
    private static final String API_KEY = "zTL03pO9o7ZJwTQ0avz4B2WW";
    private static final String SECRET_KEY = "xkve4h9qkynl5vSz2oFtXizmHtmwex7T";

    // 获取百度 access_token
    private String getAccessToken() throws Exception {
        String url = "https://aip.baidubce.com/oauth/2.0/token"
                + "?grant_type=client_credentials"
                + "&client_id=" + API_KEY
                + "&client_secret=" + SECRET_KEY;

        String json = httpGet(url);
        int idx = json.indexOf("\"access_token\"");
        if (idx < 0) throw new RuntimeException("获取百度access_token失败: " + json);
        int start = json.indexOf("\"", idx + 15) + 1;
        int end = json.indexOf("\"", start);
        return json.substring(start, end);
    }

    /**
     * AI识别宠物品种
     */
    @PostMapping("/recognize")
    public Result recognizePet(@RequestParam("file") MultipartFile file) {
        try {
            // 1. 图片转 Base64 并 URL 编码
            byte[] bytes = file.getBytes();
            String base64 = Base64.getEncoder().encodeToString(bytes);
            String imgParam = URLEncoder.encode(base64, "UTF-8");

            // 2. 获取百度 access_token
            String token = getAccessToken();

            // 3. 调用百度动物识别API
            String apiUrl = "https://aip.baidubce.com/rest/2.0/image-classify/v1/animal"
                    + "?access_token=" + token;
            String params = "image=" + imgParam;
            String resultJson = httpPost(apiUrl, params);

            // 4. 解析识别结果
            return parseAnimalResult(resultJson);

        } catch (Exception e) {
            e.printStackTrace();
            return Result.fail(500, "识别失败: " + e.getMessage());
        }
    }

    // 解析百度返回的动物识别JSON
    private Result parseAnimalResult(String json) {
        try {
            int resultIdx = json.indexOf("\"result\"");
            if (resultIdx < 0) {
                return Result.fail(400, "未识别出动物");
            }

            int nameIdx = json.indexOf("\"name\"", resultIdx);
            if (nameIdx < 0) {
                return Result.fail(400, "未识别出动物品种");
            }

            // 提取品种名
            int nameStart = json.indexOf("\"", nameIdx + 7) + 1;
            int nameEnd = json.indexOf("\"", nameStart);
            String breed = json.substring(nameStart, nameEnd);

            // 提取置信度
            int scoreIdx = json.indexOf("\"score\"", resultIdx);
            int scoreStart = json.indexOf("\"", scoreIdx + 8) + 1;
            int scoreEnd = json.indexOf("\"", scoreStart);
            double score = Double.parseDouble(json.substring(scoreStart, scoreEnd));
            int confidence = (int) Math.round(score * 100);

            // 提取描述
            String description = "";
            int descIdx = json.indexOf("\"description\"", resultIdx);
            if (descIdx > 0) {
                int descStart = json.indexOf("\"", descIdx + 15) + 1;
                int descEnd = json.indexOf("\"", descStart);
                description = json.substring(descStart, descEnd)
                        .replace("\\n", "\n")
                        .replace("\\\"", "\"");
            }

            // 判断品类
            String type = "";
            if (breed.contains("犬") || breed.contains("狗")) type = "狗";
            else if (breed.contains("猫")) type = "猫";

            // 推断颜色
            String color = inferColor(breed, description);

            // 组装返回数据
            Result result = Result.ok();
            result.put("breed", breed);
            result.put("type", type);
            result.put("color", color);
            result.put("confidence", confidence);
            result.put("description", description);
            return result;

        } catch (Exception e) {
            return Result.fail(400, "解析识别结果失败");
        }
    }

    // 从品种名或描述中推断颜色
    private String inferColor(String breed, String desc) {
        String[][] colorMap = {
            {"金毛", "金色"}, {"金色", "金色"},
            {"黑", "黑色"}, {"墨", "黑色"},
            {"白", "白色"}, {"银", "银白色"},
            {"棕", "棕色"}, {"褐", "棕色"},
            {"灰", "灰色"}, {"蓝", "蓝灰色"},
            {"黄", "黄色"}, {"红", "红棕色"},
            {"花", "花色"},
        };
        for (String[] pair : colorMap) {
            if (breed.contains(pair[0])) return pair[1];
        }
        for (String[] pair : colorMap) {
            if (desc.contains(pair[0])) return pair[1];
        }
        return "未知";
    }

    // HTTP GET 请求
    private String httpGet(String urlStr) throws IOException {
        URL url = new URL(urlStr);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");
        return readResponse(conn);
    }

    // HTTP POST 请求（application/x-www-form-urlencoded）
    private String httpPost(String urlStr, String params) throws IOException {
        URL url = new URL(urlStr);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("POST");
        conn.setDoOutput(true);
        conn.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
        try (OutputStream os = conn.getOutputStream()) {
            os.write(params.getBytes("UTF-8"));
            os.flush();
        }
        return readResponse(conn);
    }

    // 读取HTTP响应
    private String readResponse(HttpURLConnection conn) throws IOException {
        try (BufferedReader br = new BufferedReader(
                new InputStreamReader(conn.getInputStream(), "UTF-8"))) {
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = br.readLine()) != null) {
                sb.append(line);
            }
            return sb.toString();
        }
    }
}
